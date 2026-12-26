import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isPayloadTooLarge,
  timingSafeEqualStr,
} from './_security.mjs';
import {
  getApplicationById,
  listApplications,
  retrievePrivateCv,
  updateApplicationReview,
} from './_freelancer-store.mjs';
import { deliverFreelancerWhatsApp } from './_whatsapp.mjs';

const ALLOWED_STATUSES = new Set([
  'New',
  'Reviewing',
  'Shortlisted',
  'Rejected',
  'Accepted',
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_ADMIN_BODY_BYTES = 16 * 1024;
const AUTH_FAIL_LIMIT = 10;
const AUTH_FAIL_WINDOW_MS = 10 * 60_000;

function verifyAdminAuth(req) {
  // Strictly require the dedicated FREELANCER_ADMIN_SECRET (never fall back to cron/monitor secrets)
  const secret = (process.env.FREELANCER_ADMIN_SECRET || '').trim();
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  if (!secret || (isProd && secret.length < 16)) return false;

  const authHeader = req?.headers?.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) return false;
  return timingSafeEqualStr(token, secret);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const corsOk = applyCors(req, res, 'GET, POST, PATCH, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(corsOk ? 200 : 403).end();
  }
  if (!corsOk) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  const clientIp = getClientIp(req);
  const rate = await checkDistributedRateLimit(`freelancer-admin:${clientIp}`, 60, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  if (!verifyAdminAuth(req)) {
    const authFailRate = await checkDistributedRateLimit(
      `freelancer-admin-authfail:${clientIp}`,
      AUTH_FAIL_LIMIT,
      AUTH_FAIL_WINDOW_MS
    );
    if (!authFailRate.allowed) {
      res.setHeader('Retry-After', String(authFailRate.retryAfterSec));
      return res.status(429).json({ error: 'Too many failed authentication attempts. Try again later.' });
    }
    return res.status(401).json({ error: 'Administrator authentication required.' });
  }

  if (req.method === 'GET') {
    const action = typeof req.query?.action === 'string' ? req.query.action : '';
    const id = typeof req.query?.id === 'string' ? req.query.id : '';

    if (action === 'download-cv') {
      if (!UUID_RE.test(id)) {
        return res.status(400).json({ error: 'Valid application ID is required.' });
      }
      const app = await getApplicationById(id);
      if (!app || !app.cvKey) {
        return res.status(404).json({ error: 'CV file not found.' });
      }
      const buffer = await retrievePrivateCv(app);
      if (!buffer) {
        return res.status(404).json({ error: 'CV file not found.' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', 'sandbox');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${(app.cvFilename || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_')}"`
      );
      return res.status(200).send(buffer);
    }

    const apps = await listApplications();
    if (apps === null) {
      return res.status(503).json({ error: 'Application storage is not configured.' });
    }

    const specFilter = typeof req.query?.specialization === 'string'
      ? req.query.specialization.trim().toLowerCase()
      : '';
    const statusFilter = typeof req.query?.status === 'string' ? req.query.status.trim() : '';

    const filtered = apps.filter((app) => {
      if (statusFilter && statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (specFilter && specFilter !== 'all') {
        const hay = [...(app.interests || []), app.otherSpecialization || '', app.primarySkills || '']
          .join(' ')
          .toLowerCase();
        if (!hay.includes(specFilter)) return false;
      }
      return true;
    });

    return res.status(200).json({ applications: filtered });
  }

  if (req.method === 'POST') {
    if (isPayloadTooLarge(req, MAX_ADMIN_BODY_BYTES)) {
      return res.status(413).json({ error: 'Request payload is too large.' });
    }
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body.' });
      }
    }

    if (body?.action !== 'retry-whatsapp') {
      return res.status(400).json({ error: 'Invalid action.' });
    }
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!UUID_RE.test(id)) {
      return res.status(400).json({ error: 'Valid application ID is required.' });
    }

    const existing = await getApplicationById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Application not found.' });
    }
    if (existing.whatsappStatus === 'sent') {
      return res.status(409).json({
        error: 'WhatsApp notification has already been sent for this application.',
        application: existing,
      });
    }

    const outcome = await deliverFreelancerWhatsApp(id);
    if (outcome.status === 'skipped_locked_or_sent') {
      const latest = await getApplicationById(id);
      return res.status(409).json({
        error: 'Notification is already being sent or was just delivered.',
        application: latest,
      });
    }

    return res.status(outcome.status === 'sent' ? 200 : 502).json({
      success: outcome.status === 'sent',
      status: outcome.status,
      error: outcome.error || null,
      application: outcome.application,
    });
  }

  if (req.method === 'PATCH') {
    if (isPayloadTooLarge(req, MAX_ADMIN_BODY_BYTES)) {
      return res.status(413).json({ error: 'Request payload is too large.' });
    }
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body.' });
      }
    }

    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    if (!UUID_RE.test(id)) {
      return res.status(400).json({ error: 'Valid application ID is required.' });
    }

    const updates = {};
    if (body?.status !== undefined) {
      if (typeof body.status !== 'string' || !ALLOWED_STATUSES.has(body.status)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }
      updates.status = body.status;
    }
    if (body?.internalNotes !== undefined) {
      if (typeof body.internalNotes !== 'string') {
        return res.status(400).json({ error: 'internalNotes must be a string.' });
      }
      updates.internalNotes = body.internalNotes.slice(0, 3000);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid update fields provided.' });
    }

    const updated = await updateApplicationReview(id, updates);
    if (!updated) {
      return res.status(404).json({ error: 'Application not found.' });
    }
    return res.status(200).json({ success: true, application: updated });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
