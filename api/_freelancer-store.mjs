import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const LOCAL_DEV_DIR = path.join(process.cwd(), '.data');
const LOCAL_DEV_STORE = path.join(LOCAL_DEV_DIR, 'freelancer-applications.json');
const LOCAL_DEV_CVS = path.join(LOCAL_DEV_DIR, 'cvs');

// Process-local mutex for local dev file mutations only
let localFileMutex = Promise.resolve();
function withLocalMutex(fn) {
  const next = localFileMutex.then(fn, fn);
  localFileMutex = next.catch(() => {});
  return next;
}

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { base: url.replace(/\/+$/, ''), key };
}

export function getUpstashConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { base: url.replace(/\/+$/, ''), token };
}

export function isLocalDevAllowed() {
  return process.env.VERCEL !== '1' && process.env.NODE_ENV !== 'production';
}

export function getActiveStoreKind() {
  if (getSupabaseConfig()) return 'supabase';
  if (getUpstashConfig()) return 'upstash';
  if (isLocalDevAllowed()) return 'local';
  return null;
}

export function mapSupabaseRow(row) {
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
    whatsappStatus: row.whatsapp_status ?? 'pending',
    whatsappMessageId: row.whatsapp_message_id ?? null,
    whatsappError: row.whatsapp_error ?? null,
    whatsappNotifiedAt: row.whatsapp_notified_at ?? null,
    whatsappAttempts: Number(row.whatsapp_attempts ?? 0),
    whatsappNextRetryAt: row.whatsapp_next_retry_at ?? null,
    whatsappLockUntil: row.whatsapp_lock_until ?? null,
    whatsappLockOwner: row.whatsapp_lock_owner ?? null,
    idempotencyKey: row.idempotency_key ?? null,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  };
}

export async function findApplicationByIdempotencyKey(idempotencyKey) {
  if (!idempotencyKey) return null;
  const supa = getSupabaseConfig();
  if (supa) {
    const resp = await fetch(
      `${supa.base}/rest/v1/freelancer_applications?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`,
      { headers: { apikey: supa.key, Authorization: `Bearer ${supa.key}` } }
    );
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) && rows[0] ? mapSupabaseRow(rows[0]) : null;
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const hash = crypto.createHash('sha256').update(idempotencyKey).digest('hex');
    const idRes = await fetch(`${upstash.base}/get/${encodeURIComponent(`dk:freelancer:idem:${hash}`)}`, {
      headers: { Authorization: `Bearer ${upstash.token}` },
    });
    if (!idRes.ok) return null;
    const idJson = await idRes.json();
    if (typeof idJson?.result !== 'string') return null;
    return await getApplicationById(idJson.result);
  }

  if (isLocalDevAllowed()) {
    const list = await readLocalList();
    return list.find((a) => a.idempotencyKey === idempotencyKey) || null;
  }
  return null;
}

const SAFE_CV_KEY_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9]+_[a-zA-Z0-9._-]+\.pdf$/i;

function isSafeCvKey(cvKey) {
  return typeof cvKey === 'string' && !cvKey.includes('..') && SAFE_CV_KEY_RE.test(cvKey);
}

export async function saveNewApplication(application, cvBuffer) {
  const supa = getSupabaseConfig();
  if (supa) {
    if (cvBuffer && application.cvKey) {
      if (!isSafeCvKey(application.cvKey)) {
        throw new Error('Invalid CV storage key format.');
      }
      const uploadRes = await fetch(`${supa.base}/storage/v1/object/freelancer-cvs/${application.cvKey}`, {
        method: 'POST',
        headers: {
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
          'Content-Type': 'application/pdf',
          'x-upsert': 'false',
        },
        body: cvBuffer,
      });
      if (!uploadRes.ok) {
        const detail = await uploadRes.text().catch(() => '');
        throw new Error(`Supabase storage upload failed (${uploadRes.status}): ${detail.slice(0, 200)}`);
      }
    }

    const dbRes = await fetch(`${supa.base}/rest/v1/freelancer_applications`, {
      method: 'POST',
      headers: {
        apikey: supa.key,
        Authorization: `Bearer ${supa.key}`,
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
        whatsapp_status: application.whatsappStatus,
        whatsapp_attempts: application.whatsappAttempts,
        idempotency_key: application.idempotencyKey,
        submitted_at: application.submittedAt,
        updated_at: application.updatedAt,
      }),
    });

    if (!dbRes.ok) {
      const detail = await dbRes.text().catch(() => '');
      throw new Error(`Supabase insert failed (${dbRes.status}): ${detail.slice(0, 200)}`);
    }
    return 'supabase';
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const cmds = [
      ['SET', `dk:freelancer:app:${application.id}`, JSON.stringify(application)],
      ['LPUSH', 'dk:freelancer:index', application.id],
    ];
    if (cvBuffer && application.cvKey) {
      cmds.push(['SET', `dk:freelancer:cv:${application.id}`, cvBuffer.toString('base64')]);
    }
    if (application.idempotencyKey) {
      const hash = crypto.createHash('sha256').update(application.idempotencyKey).digest('hex');
      cmds.push(['SET', `dk:freelancer:idem:${hash}`, application.id, 'EX', '86400']);
    }
    const resp = await fetch(`${upstash.base}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstash.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmds),
    });
    if (!resp.ok) {
      throw new Error(`Upstash storage failed (${resp.status})`);
    }
    return 'upstash';
  }

  if (isLocalDevAllowed()) {
    await withLocalMutex(async () => {
      await fs.mkdir(LOCAL_DEV_CVS, { recursive: true });
      if (cvBuffer && application.cvKey) {
        await fs.writeFile(path.join(LOCAL_DEV_CVS, `${application.id}.pdf`), cvBuffer);
      }
      const existing = await readLocalList();
      existing.unshift(application);
      await fs.writeFile(LOCAL_DEV_STORE, JSON.stringify(existing.slice(0, 200), null, 2), 'utf8');
    });
    return 'local';
  }

  return null;
}

export async function getApplicationById(id) {
  const supa = getSupabaseConfig();
  if (supa) {
    const resp = await fetch(
      `${supa.base}/rest/v1/freelancer_applications?id=eq.${encodeURIComponent(id)}&limit=1`,
      { headers: { apikey: supa.key, Authorization: `Bearer ${supa.key}` } }
    );
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) && rows[0] ? mapSupabaseRow(rows[0]) : null;
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const resp = await fetch(`${upstash.base}/get/${encodeURIComponent(`dk:freelancer:app:${id}`)}`, {
      headers: { Authorization: `Bearer ${upstash.token}` },
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    return typeof json?.result === 'string' ? JSON.parse(json.result) : null;
  }

  if (isLocalDevAllowed()) {
    const list = await readLocalList();
    return list.find((a) => a.id === id) || null;
  }
  return null;
}

export async function listApplications() {
  const supa = getSupabaseConfig();
  if (supa) {
    const resp = await fetch(
      `${supa.base}/rest/v1/freelancer_applications?select=*&order=submitted_at.desc&limit=200`,
      { headers: { apikey: supa.key, Authorization: `Bearer ${supa.key}` } }
    );
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) ? rows.map(mapSupabaseRow) : [];
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const idxRes = await fetch(`${upstash.base}/lrange/dk:freelancer:index/0/199`, {
      headers: { Authorization: `Bearer ${upstash.token}` },
    });
    if (!idxRes.ok) return null;
    const idxJson = await idxRes.json();
    const ids = Array.isArray(idxJson?.result) ? idxJson.result : [];
    if (ids.length === 0) return [];
    const itemsRes = await fetch(`${upstash.base}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstash.token}`, 'Content-Type': 'application/json' },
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

  if (isLocalDevAllowed()) {
    return await readLocalList();
  }
  return null;
}

export async function updateApplicationReview(id, updates) {
  const supa = getSupabaseConfig();
  if (supa) {
    const resp = await fetch(
      `${supa.base}/rest/v1/freelancer_applications?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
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
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) && rows[0] ? mapSupabaseRow(rows[0]) : null;
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const current = await getApplicationById(id);
    if (!current) return null;
    const next = {
      ...current,
      ...(updates.status ? { status: updates.status } : {}),
      ...(typeof updates.internalNotes === 'string' ? { internalNotes: updates.internalNotes } : {}),
      updatedAt: new Date().toISOString(),
    };
    await fetch(`${upstash.base}/set/${encodeURIComponent(`dk:freelancer:app:${id}`)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstash.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
    return next;
  }

  if (isLocalDevAllowed()) {
    return await withLocalMutex(async () => {
      const list = await readLocalList();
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
    });
  }
  return null;
}

export async function retrievePrivateCv(application) {
  if (!application?.cvKey) return null;

  const supa = getSupabaseConfig();
  if (supa) {
    if (!isSafeCvKey(application.cvKey)) return null;
    const resp = await fetch(`${supa.base}/storage/v1/object/freelancer-cvs/${application.cvKey}`, {
      headers: { apikey: supa.key, Authorization: `Bearer ${supa.key}` },
    });
    if (!resp.ok) return null;
    return Buffer.from(await resp.arrayBuffer());
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const resp = await fetch(`${upstash.base}/get/${encodeURIComponent(`dk:freelancer:cv:${application.id}`)}`, {
      headers: { Authorization: `Bearer ${upstash.token}` },
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    return typeof json?.result === 'string' ? Buffer.from(json.result, 'base64') : null;
  }

  if (isLocalDevAllowed()) {
    try {
      return await fs.readFile(path.join(LOCAL_DEV_CVS, `${application.id}.pdf`));
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Atomically acquires an exclusive WhatsApp notification lock for `applicationId`.
 * Prevents concurrent serverless instances or simultaneous cron/manual retries from
 * sending duplicate WhatsApp messages, while allowing expired locks to recover.
 */
export async function acquireWhatsAppLock(applicationId, lockOwner, ttlMs = 120_000) {
  const now = new Date();
  const nowIso = now.toISOString();
  const lockUntilIso = new Date(now.getTime() + ttlMs).toISOString();

  const supa = getSupabaseConfig();
  if (supa) {
    const url =
      `${supa.base}/rest/v1/freelancer_applications` +
      `?id=eq.${encodeURIComponent(applicationId)}` +
      `&whatsapp_status=neq.sent` +
      `&or=(whatsapp_lock_until.is.null,whatsapp_lock_until.lt.${encodeURIComponent(nowIso)})`;

    const resp = await fetch(url, {
      method: 'PATCH',
      headers: {
        apikey: supa.key,
        Authorization: `Bearer ${supa.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        whatsapp_status: 'sending',
        whatsapp_lock_owner: lockOwner,
        whatsapp_lock_until: lockUntilIso,
        updated_at: nowIso,
      }),
    });
    if (!resp.ok) return { acquired: false };
    const rows = await resp.json();
    if (Array.isArray(rows) && rows[0]) {
      return { acquired: true, application: mapSupabaseRow(rows[0]) };
    }
    return { acquired: false };
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const ttlSec = Math.max(10, Math.ceil(ttlMs / 1000));
    const lockKey = `dk:freelancer:wa_lock:${applicationId}`;
    const setRes = await fetch(
      `${upstash.base}/set/${encodeURIComponent(lockKey)}/${encodeURIComponent(lockOwner)}?NX=true&EX=${ttlSec}`,
      { headers: { Authorization: `Bearer ${upstash.token}` } }
    );
    if (!setRes.ok) return { acquired: false };
    const setJson = await setRes.json();
    if (setJson?.result !== 'OK') return { acquired: false };

    // Read authoritative record AFTER acquiring the distributed lock to prevent stale-read races
    const app = await getApplicationById(applicationId);
    if (!app || app.whatsappStatus === 'sent') {
      await fetch(`${upstash.base}/del/${encodeURIComponent(lockKey)}`, {
        headers: { Authorization: `Bearer ${upstash.token}` },
      }).catch(() => {});
      return { acquired: false };
    }

    const lockedApp = {
      ...app,
      whatsappStatus: 'sending',
      whatsappLockOwner: lockOwner,
      whatsappLockUntil: lockUntilIso,
      updatedAt: nowIso,
    };
    await fetch(`${upstash.base}/set/${encodeURIComponent(`dk:freelancer:app:${applicationId}`)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstash.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(lockedApp),
    });
    return { acquired: true, application: lockedApp };
  }

  if (isLocalDevAllowed()) {
    return await withLocalMutex(async () => {
      const list = await readLocalList();
      const idx = list.findIndex((a) => a.id === applicationId);
      if (idx === -1) return { acquired: false };
      const current = list[idx];
      if (current.whatsappStatus === 'sent') return { acquired: false };
      if (current.whatsappLockUntil && new Date(current.whatsappLockUntil).getTime() > now.getTime()) {
        return { acquired: false };
      }
      const lockedApp = {
        ...current,
        whatsappStatus: 'sending',
        whatsappLockOwner: lockOwner,
        whatsappLockUntil: lockUntilIso,
        updatedAt: nowIso,
      };
      list[idx] = lockedApp;
      await fs.writeFile(LOCAL_DEV_STORE, JSON.stringify(list, null, 2), 'utf8');
      return { acquired: true, application: lockedApp };
    });
  }

  return { acquired: false };
}

export async function finalizeWhatsAppStatus(applicationId, lockOwner, patch) {
  const nowIso = new Date().toISOString();

  const supa = getSupabaseConfig();
  if (supa) {
    const resp = await fetch(
      `${supa.base}/rest/v1/freelancer_applications?id=eq.${encodeURIComponent(applicationId)}&whatsapp_lock_owner=eq.${encodeURIComponent(lockOwner)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: supa.key,
          Authorization: `Bearer ${supa.key}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          whatsapp_status: patch.whatsappStatus,
          whatsapp_message_id: patch.whatsappMessageId ?? null,
          whatsapp_error: patch.whatsappError ?? null,
          whatsapp_notified_at: patch.whatsappNotifiedAt ?? null,
          whatsapp_attempts: patch.whatsappAttempts,
          whatsapp_next_retry_at: patch.whatsappNextRetryAt ?? null,
          whatsapp_lock_until: null,
          whatsapp_lock_owner: null,
          updated_at: nowIso,
        }),
      }
    );
    if (!resp.ok) return null;
    const rows = await resp.json();
    return Array.isArray(rows) && rows[0] ? mapSupabaseRow(rows[0]) : null;
  }

  const upstash = getUpstashConfig();
  if (upstash) {
    const current = await getApplicationById(applicationId);
    if (!current || current.whatsappLockOwner !== lockOwner) return null;
    const updated = {
      ...current,
      ...patch,
      whatsappLockUntil: null,
      whatsappLockOwner: null,
      updatedAt: nowIso,
    };
    await fetch(`${upstash.base}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${upstash.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['SET', `dk:freelancer:app:${applicationId}`, JSON.stringify(updated)],
        ['DEL', `dk:freelancer:wa_lock:${applicationId}`],
      ]),
    });
    return updated;
  }

  if (isLocalDevAllowed()) {
    return await withLocalMutex(async () => {
      const list = await readLocalList();
      const idx = list.findIndex((a) => a.id === applicationId);
      if (idx === -1 || list[idx].whatsappLockOwner !== lockOwner) return null;
      const updated = {
        ...list[idx],
        ...patch,
        whatsappLockUntil: null,
        whatsappLockOwner: null,
        updatedAt: nowIso,
      };
      list[idx] = updated;
      await fs.writeFile(LOCAL_DEV_STORE, JSON.stringify(list, null, 2), 'utf8');
      return updated;
    });
  }
  return null;
}

export async function listDueWhatsAppRetries(maxAttempts = 5, limit = 20) {
  const nowIso = new Date().toISOString();
  const supa = getSupabaseConfig();
  if (supa) {
    // Recover both pending/failed retries AND crashed 'sending' rows whose lock has expired
    const url =
      `${supa.base}/rest/v1/freelancer_applications` +
      `?whatsapp_attempts=lt.${maxAttempts}` +
      `&or=(` +
      `and(whatsapp_status.in.(pending,failed),or(whatsapp_next_retry_at.is.null,whatsapp_next_retry_at.lte.${encodeURIComponent(nowIso)}),or(whatsapp_lock_until.is.null,whatsapp_lock_until.lt.${encodeURIComponent(nowIso)})),` +
      `and(whatsapp_status.eq.sending,whatsapp_lock_until.lt.${encodeURIComponent(nowIso)})` +
      `)` +
      `&order=submitted_at.asc&limit=${limit}`;

    const resp = await fetch(url, {
      headers: { apikey: supa.key, Authorization: `Bearer ${supa.key}` },
    });
    if (!resp.ok) return [];
    const rows = await resp.json();
    return Array.isArray(rows) ? rows.map(mapSupabaseRow) : [];
  }

  const all = await listApplications();
  if (!Array.isArray(all)) return [];
  const nowMs = Date.now();
  return all
    .filter((app) => {
      if ((app.whatsappAttempts ?? 0) >= maxAttempts) return false;
      const lockExpired = !app.whatsappLockUntil || new Date(app.whatsappLockUntil).getTime() < nowMs;
      if (!lockExpired) return false;
      if (app.whatsappStatus === 'sending') return true;
      if (app.whatsappStatus !== 'pending' && app.whatsappStatus !== 'failed') return false;
      if (app.whatsappNextRetryAt && new Date(app.whatsappNextRetryAt).getTime() > nowMs) return false;
      return true;
    })
    .slice(0, limit);
}

async function readLocalList() {
  try {
    const raw = await fs.readFile(LOCAL_DEV_STORE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
