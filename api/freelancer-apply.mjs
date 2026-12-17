import crypto from 'node:crypto';
import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isPayloadTooLarge,
} from './_security.mjs';
import {
  findApplicationByIdempotencyKey,
  getActiveStoreKind,
  saveNewApplication,
} from './_freelancer-store.mjs';
import { deliverFreelancerWhatsApp } from './_whatsapp.mjs';

const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024;
const MAX_CV_BYTES = 5 * 1024 * 1024;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const ALLOWED_INTERESTS = new Set([
  'Frontend Development',
  'Backend Development',
  'Full-Stack Development',
  'Mobile App Development',
  'UI/UX Design',
  'Graphic Design',
  'Brand Identity',
  'AI & Machine Learning',
  'Automation & Integrations',
  'Quality Assurance & Testing',
  'SEO & Digital Marketing',
  'Content & Copywriting',
  'Video Editing & Motion Graphics',
  'Other',
]);

export const ALLOWED_EXPERIENCE_LEVELS = new Set([
  'Fresher',
  '1–2 years',
  '3–5 years',
  '5+ years',
]);

export const ALLOWED_ENGAGEMENTS = new Set([
  'Project-based',
  'Part-time freelance',
  'Ongoing contract',
  'Flexible',
]);

function cleanText(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLen);
}

function validateOptionalUrl(raw) {
  const trimmed = cleanText(raw, 500);
  if (!trimmed) return { value: null };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return { value: parsed.toString() };
    }
    return { error: 'URL must use http:// or https://.' };
  } catch {
    return { error: 'Invalid URL format.' };
  }
}

export function validatePdfFile(cv) {
  if (!cv) return { value: null };
  if (typeof cv !== 'object' || Array.isArray(cv)) {
    return { error: 'Invalid CV payload.' };
  }

  const filename = cleanText(cv.filename, 180).replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
  const contentType = cleanText(cv.contentType, 80).toLowerCase();
  const base64Data = typeof cv.base64Data === 'string' ? cv.base64Data.replace(/\s+/g, '') : '';

  if (!filename || !filename.toLowerCase().endsWith('.pdf')) {
    return { error: 'CV must be a .pdf file.' };
  }
  if (contentType !== 'application/pdf') {
    return { error: 'CV content type must be application/pdf.' };
  }
  if (!base64Data) {
    return { error: 'CV file content is empty.' };
  }

  const buffer = Buffer.from(base64Data, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_CV_BYTES) {
    return { error: 'CV file must be between 1 byte and 5 MB.' };
  }

  if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    return { error: 'Uploaded file does not have a valid PDF signature.' };
  }

  return {
    value: { filename, sizeBytes: buffer.length, buffer },
  };
}

export function validateFreelancerApplication(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid request body.' };
  }

  const firstName = cleanText(body.firstName, 80);
  const lastName = cleanText(body.lastName, 80);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 30) || null;
  const location = cleanText(body.location, 120);
  const linkedinRes = validateOptionalUrl(body.linkedinUrl);

  if (firstName.length < 1) return { error: 'First name is required.' };
  if (lastName.length < 1) return { error: 'Last name is required.' };
  if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid professional email address.' };
  if (location.length < 2) return { error: 'Country / Location is required.' };
  if (linkedinRes.error) return { error: `LinkedIn URL: ${linkedinRes.error}` };

  const rawInterests = Array.isArray(body.interests) ? body.interests : [];
  const interests = Array.from(
    new Set(
      rawInterests
        .filter((i) => typeof i === 'string' && ALLOWED_INTERESTS.has(i.trim()))
        .map((i) => i.trim())
    )
  );
  if (interests.length === 0) {
    return { error: 'Please select at least one area of interest.' };
  }
  const otherSpecialization = cleanText(body.otherSpecialization, 160) || null;
  if (interests.includes('Other') && (!otherSpecialization || otherSpecialization.length < 2)) {
    return { error: 'Please specify your specialization for "Other".' };
  }

  const experienceLevel = cleanText(body.experienceLevel, 40);
  if (!ALLOWED_EXPERIENCE_LEVELS.has(experienceLevel)) {
    return { error: 'Please select a valid professional experience level.' };
  }
  const primarySkills = cleanText(body.primarySkills, 400);
  if (primarySkills.length < 2) {
    return { error: 'Primary skills are required.' };
  }
  const introduction = cleanText(body.introduction, 2500);
  if (introduction.length < 15) {
    return { error: 'Please provide a brief professional introduction (at least 15 characters).' };
  }
  const portfolioRes = validateOptionalUrl(body.portfolioUrl);
  if (portfolioRes.error) return { error: `Portfolio URL: ${portfolioRes.error}` };
  const githubRes = validateOptionalUrl(body.githubUrl);
  if (githubRes.error) return { error: `GitHub URL: ${githubRes.error}` };

  const preferredEngagement = cleanText(body.preferredEngagement, 60);
  if (!ALLOWED_ENGAGEMENTS.has(preferredEngagement)) {
    return { error: 'Please select a valid preferred engagement.' };
  }

  if (body.consentAccepted !== true) {
    return { error: 'You must confirm accuracy and consent to be contacted before submitting.' };
  }
  const cvRes = validatePdfFile(body.cv);
  if (cvRes.error) return { error: cvRes.error };

  const id = crypto.randomUUID();
  const cvKey = cvRes.value ? `${id}/${Date.now()}_${cvRes.value.filename}` : null;
  const idempotencyKey = cleanText(body.idempotencyKey, 128) || null;

  return {
    data: {
      id,
      firstName,
      lastName,
      email,
      phone,
      location,
      linkedinUrl: linkedinRes.value,
      interests,
      otherSpecialization,
      experienceLevel,
      primarySkills,
      introduction,
      portfolioUrl: portfolioRes.value,
      githubUrl: githubRes.value,
      preferredEngagement,
      cvKey,
      cvFilename: cvRes.value?.filename ?? null,
      cvSizeBytes: cvRes.value?.sizeBytes ?? null,
      consentAccepted: true,
      status: 'New',
      internalNotes: '',
      whatsappStatus: 'pending',
      whatsappMessageId: null,
      whatsappError: null,
      whatsappNotifiedAt: null,
      whatsappAttempts: 0,
      whatsappNextRetryAt: null,
      whatsappLockUntil: null,
      whatsappLockOwner: null,
      idempotencyKey,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    cvBuffer: cvRes.value?.buffer ?? null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const corsOk = applyCors(req, res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(corsOk ? 200 : 403).end();
  }
  if (!corsOk) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  if (isPayloadTooLarge(req, MAX_PAYLOAD_BYTES)) {
    return res.status(413).json({ error: 'Request payload exceeds maximum allowed size.' });
  }

  const clientIp = getClientIp(req);
  const rate = await checkDistributedRateLimit(
    `freelancer-apply:${clientIp}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      error: 'Too many applications submitted recently. Please wait a few minutes and try again.',
    });
  }

  if (!getActiveStoreKind()) {
    return res.status(503).json({
      error: 'Application storage is not configured on the server yet. Please try again later.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const validated = validateFreelancerApplication(body);
  if (validated.error || !validated.data) {
    return res.status(400).json({ error: validated.error || 'Invalid application data.' });
  }

  const { data: application, cvBuffer } = validated;

  try {
    // Persistent cross-instance idempotency check
    if (application.idempotencyKey) {
      const existing = await findApplicationByIdempotencyKey(application.idempotencyKey);
      if (existing) {
        if (existing.whatsappStatus === 'pending' || existing.whatsappStatus === 'failed') {
          await deliverFreelancerWhatsApp(existing.id);
        }
        return res.status(200).json({
          success: true,
          applicationId: existing.id,
          submittedAt: existing.submittedAt,
          deduplicated: true,
        });
      }
    }

    const savedStore = await saveNewApplication(application, cvBuffer);
    if (!savedStore) {
      return res.status(503).json({
        error: 'Application storage is not configured on the server yet. Please try again later.',
      });
    }

    // Atomic locked WhatsApp template delivery (non-blocking for applicant confirmation)
    await deliverFreelancerWhatsApp(application.id);

    return res.status(201).json({
      success: true,
      applicationId: application.id,
      submittedAt: application.submittedAt,
    });
  } catch (err) {
    console.error('[FREELANCER_APPLY] Error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({
      error: 'Unable to save your application right now. Please try again shortly.',
    });
  }
}
