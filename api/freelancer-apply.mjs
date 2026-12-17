import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isPayloadTooLarge,
  timingSafeEqualStr,
} from './_security.mjs';

const MAX_PAYLOAD_BYTES = 16 * 1024;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanText(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLen);
}

function validateSafeUrl(raw) {
  const trimmed = cleanText(raw, 500);
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function validateFreelancerPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid request body.' };
  }

  const fullName = cleanText(body.fullName, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const specialization = cleanText(body.specialization, 120);
  const experience = cleanText(body.experience, 2000);
  const portfolioUrl = validateSafeUrl(body.portfolioUrl);
  const availability = cleanText(body.availability, 120);
  const motivation = cleanText(body.motivation, 2000);

  if (fullName.length < 2) {
    return { error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (specialization.length < 2) {
    return { error: 'Please share what you specialize in.' };
  }
  if (experience.length < 10) {
    return { error: 'Please tell us briefly about your experience (at least 10 characters).' };
  }
  if (!portfolioUrl) {
    return { error: 'Please provide a valid http:// or https:// portfolio, GitHub, or LinkedIn URL.' };
  }
  if (availability.length < 2) {
    return { error: 'Please select or enter your availability.' };
  }
  if (motivation.length < 10) {
    return { error: 'Please share why you would like to collaborate with DuoKarma (at least 10 characters).' };
  }

  return {
    data: {
      id: crypto.randomUUID(),
      fullName,
      email,
      specialization,
      experience,
      portfolioUrl,
      availability,
      motivation,
      submittedAt: new Date().toISOString(),
    },
  };
}

function verifyAdminAuth(req) {
  const secret = (
    process.env.FREELANCER_ADMIN_SECRET ||
    process.env.CHAT_MONITOR_SECRET ||
    process.env.CRON_SECRET ||
    ''
  ).trim();
  if (!secret) return false;

  const authHeader = req?.headers?.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) return false;

  return timingSafeEqualStr(token, secret);
}

async function storeInUpstash(application) {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return false;

  const base = url.replace(/\/+$/, '');
  const resp = await fetch(`${base}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify([
      ['SET', `dk:freelancer:app:${application.id}`, JSON.stringify(application)],
      ['LPUSH', 'dk:freelancer:index', application.id],
    ]),
  });
  return resp.ok;
}

async function readFromUpstash() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const base = url.replace(/\/+$/, '');
  const idxRes = await fetch(`${base}/lrange/dk:freelancer:index/0/99`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!idxRes.ok) return null;
  const idxJson = await idxRes.json();
  const ids = Array.isArray(idxJson?.result) ? idxJson.result : [];
  if (ids.length === 0) return [];

  const pipeline = ids.map((id) => ['GET', `dk:freelancer:app:${id}`]);
  const itemsRes = await fetch(`${base}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pipeline),
  });
  if (!itemsRes.ok) return null;
  const itemsJson = await itemsRes.json();
  return (Array.isArray(itemsJson) ? itemsJson : [])
    .map((entry) => {
      try {
        return typeof entry?.result === 'string' ? JSON.parse(entry.result) : null;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

async function storeInSupabase(application) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return false;

  const resp = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/freelancer_applications`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      id: application.id,
      full_name: application.fullName,
      email: application.email,
      specialization: application.specialization,
      experience: application.experience,
      portfolio_url: application.portfolioUrl,
      availability: application.availability,
      motivation: application.motivation,
      submitted_at: application.submittedAt,
    }),
  });
  return resp.ok;
}

async function readFromSupabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  const resp = await fetch(
    `${url.replace(/\/+$/, '')}/rest/v1/freelancer_applications?select=*&order=submitted_at.desc&limit=100`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
      },
    }
  );
  if (!resp.ok) return null;
  return await resp.json();
}

async function notifyViaResend(application) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.FREELANCER_NOTIFY_EMAIL?.trim();
  if (!apiKey || !toEmail) return false;

  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'DuoKarma <onboarding@resend.dev>';
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: application.email,
      subject: `Freelancer Application: ${application.fullName} (${application.specialization})`,
      text: [
        `Application ID: ${application.id}`,
        `Full Name: ${application.fullName}`,
        `Email: ${application.email}`,
        `Specialization: ${application.specialization}`,
        `Availability: ${application.availability}`,
        `Portfolio / Links: ${application.portfolioUrl}`,
        '',
        'Experience:',
        application.experience,
        '',
        'Why DuoKarma:',
        application.motivation,
      ].join('\n'),
    }),
  });
  return resp.ok;
}

const LOCAL_DEV_STORE = path.join(process.cwd(), '.data', 'freelancer-applications.json');

async function storeInLocalDevFile(application) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) return false;

  await fs.mkdir(path.dirname(LOCAL_DEV_STORE), { recursive: true });
  let existing = [];
  try {
    const raw = await fs.readFile(LOCAL_DEV_STORE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) existing = parsed;
  } catch {
    existing = [];
  }
  existing.unshift(application);
  await fs.writeFile(LOCAL_DEV_STORE, JSON.stringify(existing.slice(0, 200), null, 2), 'utf8');
  return true;
}

async function readFromLocalDevFile() {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) return null;
  try {
    const raw = await fs.readFile(LOCAL_DEV_STORE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const corsOk = applyCors(req, res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(corsOk ? 200 : 403).end();
  }
  if (!corsOk) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  // Admin-only review endpoint (requires bearer token)
  if (req.method === 'GET') {
    if (!verifyAdminAuth(req)) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const apps =
      (await readFromSupabase()) ??
      (await readFromUpstash()) ??
      (await readFromLocalDevFile());
    if (apps === null) {
      return res.status(503).json({ error: 'Application storage is not configured.' });
    }
    return res.status(200).json({ applications: apps });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (isPayloadTooLarge(req, MAX_PAYLOAD_BYTES)) {
    return res.status(413).json({ error: 'Request payload is too large.' });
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
      error: 'Too many applications submitted from this connection. Please try again shortly.',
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

  const validated = validateFreelancerPayload(body);
  if (validated.error || !validated.data) {
    return res.status(400).json({ error: validated.error || 'Invalid application data.' });
  }

  const application = validated.data;

  try {
    const [savedSupabase, savedUpstash, sentEmail, savedLocal] = await Promise.all([
      storeInSupabase(application),
      storeInUpstash(application),
      notifyViaResend(application),
      storeInLocalDevFile(application),
    ]);

    if (!savedSupabase && !savedUpstash && !sentEmail && !savedLocal) {
      return res.status(503).json({
        error:
          'Application intake storage is not configured on the server yet. Please reach out directly via duokarma54@gmail.com.',
      });
    }

    return res.status(201).json({
      success: true,
      applicationId: application.id,
      submittedAt: application.submittedAt,
    });
  } catch (err) {
    console.error('[FREELANCER_APPLY] Storage error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({
      error: 'Unable to save your application right now. Please try again or email duokarma54@gmail.com.',
    });
  }
}
