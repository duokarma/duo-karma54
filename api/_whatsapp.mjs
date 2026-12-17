import crypto from 'node:crypto';
import {
  acquireWhatsAppLock,
  finalizeWhatsAppStatus,
  retrievePrivateCv,
} from './_freelancer-store.mjs';

const WHATSAPP_API_VERSION = 'v21.0';
const MAX_CV_BYTES = 5 * 1024 * 1024;
const MAX_AUTO_ATTEMPTS = 5;

const PERMANENT_META_CODES = new Set([
  100,    // Invalid parameter
  190,    // Access token expired/invalid
  131009, // Parameter value not valid
  131026, // Message undeliverable / recipient not on WhatsApp
  132000, // Template param count mismatch
  132001, // Template does not exist
  132005, // Template hydrated text too long
  132007, // Template format character policy violated
  132012, // Template parameter format mismatch
  132015, // Template paused
  132016, // Template disabled
]);

export function formatInterestsSummary(application) {
  const interests = Array.isArray(application.interests) ? application.interests.slice() : [];
  if (interests.includes('Other') && application.otherSpecialization) {
    const idx = interests.indexOf('Other');
    interests[idx] = `Other (${application.otherSpecialization})`;
  }
  return (interests.length > 0 ? interests.join(', ') : application.primarySkills || 'N/A').slice(0, 250);
}

export function buildWhatsAppTemplatePayload({ application, adminNumber, mediaId }) {
  const templateWithCv = (process.env.WHATSAPP_TEMPLATE_WITH_CV || 'freelancer_application_cv').trim();
  const templateNoCv = (process.env.WHATSAPP_TEMPLATE_NO_CV || 'freelancer_application_text').trim();
  const languageCode = (process.env.WHATSAPP_TEMPLATE_LANG || 'en').trim();

  const bodyParameters = [
    { type: 'text', text: `${application.firstName} ${application.lastName}`.slice(0, 120) },
    { type: 'text', text: String(application.email || '').slice(0, 160) },
    { type: 'text', text: String(application.location || '').slice(0, 120) },
    { type: 'text', text: formatInterestsSummary(application) },
    { type: 'text', text: String(application.experienceLevel || '').slice(0, 60) },
    { type: 'text', text: String(application.preferredEngagement || '').slice(0, 80) },
    { type: 'text', text: String(application.id || '').slice(0, 80) },
  ];

  const components = [];
  if (mediaId) {
    components.push({
      type: 'header',
      parameters: [
        {
          type: 'document',
          document: {
            id: mediaId,
            filename: application.cvFilename || 'resume.pdf',
          },
        },
      ],
    });
  }
  components.push({
    type: 'body',
    parameters: bodyParameters,
  });

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: adminNumber,
    type: 'template',
    template: {
      name: mediaId ? templateWithCv : templateNoCv,
      language: { code: languageCode },
      components,
    },
  };
}

function isValidPdfBuffer(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length > 5 &&
    buffer.length <= MAX_CV_BYTES &&
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  );
}

export function classifyMetaFailure(status, errJson) {
  const code = Number(errJson?.error?.code ?? 0);
  const message = String(errJson?.error?.message || `HTTP ${status}`);
  const isPermanent =
    status === 401 ||
    status === 403 ||
    PERMANENT_META_CODES.has(code) ||
    (status >= 400 && status < 500 && status !== 429 && code === 0);

  return {
    isPermanent,
    code: code || status,
    error: `Meta API (${code || status}): ${message}`.slice(0, 450),
  };
}

async function uploadPdfMedia({ accessToken, phoneNumberId, pdfBuffer, filename }) {
  const form = new FormData();
  form.append('messaging_product', 'whatsapp');
  form.append('type', 'application/pdf');
  form.append('file', new Blob([pdfBuffer], { type: 'application/pdf' }), filename || 'resume.pdf');

  const resp = await fetch(
    `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${encodeURIComponent(phoneNumberId)}/media`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    }
  );

  const json = await resp.json().catch(() => ({}));
  if (!resp.ok || !json?.id) {
    const classified = classifyMetaFailure(resp.status, json);
    const err = new Error(classified.error);
    err.isPermanent = classified.isPermanent;
    throw err;
  }
  return String(json.id);
}

function computeNextRetryIso(attempts) {
  const delayMinutes = Math.min(60, Math.pow(2, Math.max(1, attempts)));
  return new Date(Date.now() + delayMinutes * 60_000).toISOString();
}

/**
 * Atomically locks `applicationId`, sends the Meta-approved WhatsApp template
 * (with private PDF document header if a CV was uploaded), and persists the
 * exact delivery outcome or next durable retry timestamp.
 */
export async function deliverFreelancerWhatsApp(applicationId) {
  const lockOwner = crypto.randomUUID();
  const lock = await acquireWhatsAppLock(applicationId, lockOwner, 120_000);
  if (!lock.acquired || !lock.application) {
    return { status: 'skipped_locked_or_sent' };
  }

  const application = lock.application;
  const nextAttempts = Number(application.whatsappAttempts ?? 0) + 1;

  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const adminNumber = (process.env.WHATSAPP_ADMIN_NUMBER || '').trim().replace(/[^\d]/g, '');

  if (!accessToken || !phoneNumberId || !adminNumber) {
    const updated = await finalizeWhatsAppStatus(applicationId, lockOwner, {
      whatsappStatus: 'unconfigured',
      whatsappError: 'WhatsApp Cloud API credentials are not configured.',
      whatsappAttempts: nextAttempts,
      whatsappNextRetryAt: null,
    });
    return { status: 'unconfigured', application: updated };
  }

  try {
    let mediaId = null;
    if (application.cvKey) {
      const pdfBuffer = await retrievePrivateCv(application);
      if (!pdfBuffer || !isValidPdfBuffer(pdfBuffer)) {
        const err = new Error('Private CV missing or failed PDF signature / 5 MB validation.');
        err.isPermanent = true;
        throw err;
      }
      mediaId = await uploadPdfMedia({
        accessToken,
        phoneNumberId,
        pdfBuffer,
        filename: application.cvFilename || 'resume.pdf',
      });
    }

    const templatePayload = buildWhatsAppTemplatePayload({
      application,
      adminNumber,
      mediaId,
    });

    const msgResp = await fetch(
      `https://graph.facebook.com/${WHATSAPP_API_VERSION}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templatePayload),
      }
    );

    const msgJson = await msgResp.json().catch(() => ({}));
    if (!msgResp.ok) {
      const classified = classifyMetaFailure(msgResp.status, msgJson);
      const err = new Error(classified.error);
      err.isPermanent = classified.isPermanent;
      throw err;
    }

    const messageId = msgJson?.messages?.[0]?.id ? String(msgJson.messages[0].id) : null;
    if (!messageId) {
      throw new Error('Meta API did not confirm message acceptance.');
    }

    const notifiedAt = new Date().toISOString();
    const updated = await finalizeWhatsAppStatus(applicationId, lockOwner, {
      whatsappStatus: 'sent',
      whatsappMessageId: messageId,
      whatsappError: null,
      whatsappNotifiedAt: notifiedAt,
      whatsappAttempts: nextAttempts,
      whatsappNextRetryAt: null,
    });

    return { status: 'sent', messageId, application: updated };
  } catch (err) {
    const isPermanent = Boolean(err?.isPermanent) || nextAttempts >= MAX_AUTO_ATTEMPTS;
    const errorMsg = (err instanceof Error ? err.message : 'WhatsApp delivery error').slice(0, 450);
    const nextStatus = isPermanent ? 'permanent_failed' : 'failed';
    const nextRetryAt = isPermanent ? null : computeNextRetryIso(nextAttempts);

    console.error(`[WHATSAPP_NOTIFY] ${nextStatus} (attempt ${nextAttempts}):`, errorMsg);

    const updated = await finalizeWhatsAppStatus(applicationId, lockOwner, {
      whatsappStatus: nextStatus,
      whatsappError: errorMsg,
      whatsappAttempts: nextAttempts,
      whatsappNextRetryAt: nextRetryAt,
    });

    return { status: nextStatus, error: errorMsg, application: updated };
  }
}
