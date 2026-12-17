import fs from 'node:fs/promises';
import path from 'node:path';
import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  timingSafeEqualStr,
} from './_security.mjs';

const ALLOWED_STATUSES = new Set([
  'New',
  'Reviewing',
  'Shortlisted',
  'Rejected',
  'Accepted',
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

function mapSupabaseRow(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    location: row.location,
    linkedinUrl: row.linkedin_url,
    interests: Array.isArray(row.interests) ? row.interests : [],
    otherSpecialization: row.other_specialization,
    experienceLevel: row.experience_level,
    primarySkills: row.primary_skills,
    introduction: row.introduction,
    portfolioUrl: row.portfolio_url,
    githubUrl: row.github_url,
    preferredEngagement: row.preferred_engagement,
    cvKey: row.cv_key,
    cvFilename: row.cv_filename,
    cvSizeBytes: row.cv_size_bytes,
    status: row.status,
    internalNotes: row.internal_notes ?? '',
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

async function listFromSupabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  const resp = await fetch(
    `${url.replace(/\/+$/, '')}/rest/v1/freelancer_applications?select=*&order=submitted_at.desc&limit=200`,
    {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    }
  );
  if (!resp.ok) return null;
  const rows = await resp.json();
  return Array.isArray(rows) ? rows.map(mapSupabaseRow) : [];
}

async function updateInSupabase(id, updates) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  const resp = await fetch(
    `${url.replace(/\/+$/, '')}/rest/v1/freelancer_applications?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        ...(updates.status ? { status: updates.status } : {}),
        ...(typeof updates.internalNotes === 'string' ? { internal_notes: updates.internalNotes } : {}),
        updated_at: new Date().toISOString(),
      }),
    }
  );
  if (!resp.ok) return false;
  const rows = await resp.json();
  return Array.isArray(rows) && rows[0] ? mapSupabaseRow(rows[0]) : null;
}

async function getCvFromSupabase(id) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  const base = url.replace(/\/+$/, '');

  const rowRes = await fetch(
    `${base}/rest/v1/freelancer_applications?id=eq.${encodeURIComponent(id)}&select=cv_key,cv_filename`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } }
  );
  if (!rowRes.ok) return null;
  const rows = await rowRes.json();
  const cvKey = rows?.[0]?.cv_key;
  const filename = rows?.[0]?.cv_filename || 'resume.pdf';
  if (!cvKey) return null;

  const fileRes = await fetch(`${base}/storage/v1/object/freelancer-cvs/${cvKey}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!fileRes.ok) return null;
  const buffer = Buffer.from(await fileRes.arrayBuffer());
  return { buffer, filename };
}

async function listFromUpstash() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const base = url.replace(/\/+$/, '');
  const idxRes = await fetch(`${base}/lrange/dk:freelancer:index/0/199`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!idxRes.ok) return null;
  const idxJson = await idxRes.json();
  const ids = Array.isArray(idxJson?.result) ? idxJson.result : [];
  if (ids.length === 0) return [];

  const itemsRes = await fetch(`${base}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(ids.map((id) => ['GET', `dk:freelancer:app:${id}`])),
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

async function updateInUpstash(id, updates) {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const base = url.replace(/\/+$/, '');
  const getRes = await fetch(`${base}/get/${encodeURIComponent(`dk:freelancer:app:${id}`)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!getRes.ok) return null;
  const getJson = await getRes.json();
  if (typeof getJson?.result !== 'string') return null;

  const current = JSON.parse(getJson.result);
  const next = {
    ...current,
    ...(updates.status ? { status: updates.status } : {}),
    ...(typeof updates.internalNotes === 'string' ? { internalNotes: updates.internalNotes } : {}),
    updatedAt: new Date().toISOString(),
  };
  await fetch(`${base}/set/${encodeURIComponent(`dk:freelancer:app:${id}`)}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(next),
  });
  return next;
}

async function getCvFromUpstash(id) {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const base = url.replace(/\/+$/, '');
  const [appRes, cvRes] = await Promise.all([
    fetch(`${base}/get/${encodeURIComponent(`dk:freelancer:app:${id}`)}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    fetch(`${base}/get/${encodeURIComponent(`dk:freelancer:cv:${id}`)}`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
  ]);
  if (!appRes.ok || !cvRes.ok) return null;
  const appJson = await appRes.json();
  const cvJson = await cvRes.json();
  if (typeof cvJson?.result !== 'string') return null;
  let filename = 'resume.pdf';
  try {
    const parsed = JSON.parse(appJson?.result || '{}');
    if (parsed.cvFilename) filename = parsed.cvFilename;
  } catch {
    // ignore
  }
  return { buffer: Buffer.from(cvJson.result, 'base64'), filename };
}

const LOCAL_DEV_DIR = path.join(process.cwd(), '.data');
const LOCAL_DEV_STORE = path.join(LOCAL_DEV_DIR, 'freelancer-applications.json');
const LOCAL_DEV_CVS = path.join(LOCAL_DEV_DIR, 'cvs');

async function listFromLocalDev() {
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

async function updateInLocalDev(id, updates) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) return null;
  const list = await listFromLocalDev();
  if (!list) return null;
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  const updated = {
    ...list[idx],
    ...(updates.status ? { status: updates.status } : {}),
    ...(typeof updates.internalNotes === 'string' ? { internalNotes: updates.internalNotes } : {}),
    updatedAt: new Date().toISOString(),
  };
  list[idx] = updated;
  await fs.writeFile(LOCAL_DEV_STORE, JSON.stringify(list, null, 2), 'utf8');
  return updated;
}

async function getCvFromLocalDev(id) {
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) return null;
  const list = await listFromLocalDev();
  const match = list?.find((a) => a.id === id);
  if (!match?.cvFilename) return null;
  const buffer = await fs.readFile(path.join(LOCAL_DEV_CVS, `${id}.pdf`));
  return { buffer, filename: match.cvFilename };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const corsOk = applyCors(req, res, 'GET, PATCH, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(corsOk ? 200 : 403).end();
  }
  if (!corsOk) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }

  const rate = await checkDistributedRateLimit(`freelancer-admin:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  if (!verifyAdminAuth(req)) {
    return res.status(401).json({ error: 'Administrator authentication required.' });
  }

  if (req.method === 'GET') {
    const action = typeof req.query?.action === 'string' ? req.query.action : '';
    const id = typeof req.query?.id === 'string' ? req.query.id : '';

    if (action === 'download-cv') {
      if (!UUID_RE.test(id)) {
        return res.status(400).json({ error: 'Valid application ID is required.' });
      }
      const file =
        (await getCvFromSupabase(id)) ??
        (await getCvFromUpstash(id)) ??
        (await getCvFromLocalDev(id));
      if (!file) {
        return res.status(404).json({ error: 'CV file not found.' });
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${file.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}"`
      );
      return res.status(200).send(file.buffer);
    }

    const apps =
      (await listFromSupabase()) ??
      (await listFromUpstash()) ??
      (await listFromLocalDev());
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

  if (req.method === 'PATCH') {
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

    const updated =
      (await updateInSupabase(id, updates)) ??
      (await updateInUpstash(id, updates)) ??
      (await updateInLocalDev(id, updates));

    if (!updated) {
      return res.status(404).json({ error: 'Application not found.' });
    }
    return res.status(200).json({ success: true, application: updated });
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
