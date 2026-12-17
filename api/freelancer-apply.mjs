import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isPayloadTooLarge,
} from './_security.mjs';

const MAX_PAYLOAD_BYTES = 8 * 1024 * 1024; // 8MB JSON cap (supports 5MB PDF base64)
const MAX_CV_BYTES = 5 * 1024 * 1024; // 5MB PDF limit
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

// Short-lived in-memory idempotency cache to prevent duplicate click submissions
const recentSubmissions = new Map();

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

  // Verify actual PDF magic bytes (%PDF-)
  if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    return { error: 'Uploaded file does not have a valid PDF signature.' };
  }

  return {
    value: {
      filename,
      sizeBytes: buffer.length,
      buffer,
    },
  };
}

export function validateFreelancerApplication(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid request body.' };
  }

  // Step 1 — Personal Information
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

  // Step 2 — Area of Interest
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

  // Step 3 — Professional Background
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

  // Step 4 — CV & Consent
  if (body.consentAccepted !== true) {
    return { error: 'You must confirm accuracy and consent to be contacted before submitting.' };
  }
  const cvRes = validatePdfFile(body.cv);
  if (cvRes.error) return { error: cvRes.error };

  const id = crypto.randomUUID();
  const cvKey = cvRes.value ? `${id}/${Date.now()}_${cvRes.value.filename}` : null;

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
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    cvBuffer: cvRes.value?.buffer ?? null,
  };
}

async function storeInSupabase(application, cvBuffer) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return false;
  const base = url.replace(/\/+$/, '');

  if (cvBuffer && application.cvKey) {
    const uploadRes = await fetch(`${base}/storage/v1/object/freelancer-cvs/${application.cvKey}`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/pdf',
        'x-upsert': 'false',
      },
      body: cvBuffer,
    });
    if (!uploadRes.ok) {
      throw new Error('Failed to store CV in private storage.');
    }
  }

  const dbRes = await fetch(`${base}/rest/v1/freelancer_applications`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      id: application.id,
      first_name: application.firstName,
      last_name: application.lastName,
      email: application.email,
      phone: application.phone,
      location: application.location,
      linkedin_url: application.linkedinUrl,
      interests: application.interests,
      other_specialization: application.otherSpecialization,
      experience_level: application.experienceLevel,
      primary_skills: application.primarySkills,
      introduction: application.introduction,
      portfolio_url: application.portfolioUrl,
      github_url: application.githubUrl,
      preferred_engagement: application.preferredEngagement,
      cv_key: application.cvKey,
      cv_filename: application.cvFilename,
      cv_size_bytes: application.cvSizeBytes,
      consent_accepted: application.consentAccepted,
      status: application.status,
      internal_notes: application.internalNotes,
      submitted_at: application.submittedAt,
      updated_at: application.updatedAt,
    }),
  });

  if (!dbRes.ok) {
    throw new Error('Failed to save application record.');
  }
  return true;
}

async function storeInUpstash(application, cvBuffer) {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return false;

  const base = url.replace(/\/+$/, '');
  const cmds = [
    ['SET', `dk:freelancer:app:${application.id}`, JSON.stringify(application)],
    ['LPUSH', 'dk:freelancer:index', application.id],
  ];
  if (cvBuffer && application.cvKey) {
    cmds.push(['SET', `dk:freelancer:cv:${application.id}`, cvBuffer.toString('base64')]);
  }

  const resp = await fetch(`${base}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cmds),
  });
  return resp.ok;
}

const LOCAL_DEV_DIR = path.join(process.cwd(), '.data');
const LOCAL_DEV_STORE = path.join(LOCAL_DEV_DIR, 'freelancer-applications.json');
const LOCAL_DEV_CVS = path.join(LOCAL_DEV_DIR, 'cvs');

async function storeInLocalDevFile(application, cvBuffer) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) return false;

  await fs.mkdir(LOCAL_DEV_CVS, { recursive: true });
  if (cvBuffer && application.cvKey) {
    const safeFile = path.join(LOCAL_DEV_CVS, `${application.id}.pdf`);
    await fs.writeFile(safeFile, cvBuffer);
  }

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

  // Duplicate submission protection (same email + idempotency key or rapid double-click)
  const dedupRaw = typeof body.idempotencyKey === 'string' && body.idempotencyKey.trim()
    ? body.idempotencyKey.trim()
    : `${application.email}:${application.primarySkills}`;
  const dedupKey = crypto.createHash('sha256').update(dedupRaw).digest('hex');
  const existingEntry = recentSubmissions.get(dedupKey);
  if (existingEntry && Date.now() - existingEntry.ts < 60_000) {
    return res.status(200).json({
      success: true,
      applicationId: existingEntry.id,
      submittedAt: existingEntry.submittedAt,
      deduplicated: true,
    });
  }

  try {
    const savedSupabase = await storeInSupabase(application, cvBuffer);
    const savedUpstash = savedSupabase ? false : await storeInUpstash(application, cvBuffer);
    const savedLocal = savedSupabase || savedUpstash ? false : await storeInLocalDevFile(application, cvBuffer);

    if (!savedSupabase && !savedUpstash && !savedLocal) {
      return res.status(503).json({
        error: 'Application storage is not configured on the server yet. Please try again later.',
      });
    }

    recentSubmissions.set(dedupKey, {
      id: application.id,
      submittedAt: application.submittedAt,
      ts: Date.now(),
    });
    if (recentSubmissions.size > 500) {
      const cutoff = Date.now() - 60_000;
      for (const [k, v] of recentSubmissions.entries()) {
        if (v.ts < cutoff) recentSubmissions.delete(k);
      }
    }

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
