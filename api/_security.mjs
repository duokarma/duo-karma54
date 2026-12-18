import crypto from 'node:crypto';

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://duokarma.in',
  'https://www.duokarma.in',
  'https://duokarma.com',
  'https://www.duokarma.com',
  'https://duo-karma54.vercel.app',
  'https://duo-karma54-livid.vercel.app',
  'https://duokarma.vercel.app',
]);

function getAllowedOrigins() {
  const allowed = new Set(DEFAULT_ALLOWED_ORIGINS);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowed.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.VERCEL_URL) {
    allowed.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_BRANCH_URL) {
    allowed.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  }
  if (process.env.ALLOWED_ORIGINS) {
    for (const origin of process.env.ALLOWED_ORIGINS.split(',')) {
      const trimmed = origin.trim().replace(/\/+$/, '');
      if (trimmed) allowed.add(trimmed);
    }
  }
  return allowed;
}

export function isOriginAllowed(origin) {
  if (!origin) return false;
  const normalized = origin.replace(/\/+$/, '');
  const isProd = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';
  if (!isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) {
    return true;
  }
  return getAllowedOrigins().has(normalized);
}

/**
 * Sets strict CORS headers only for allowlisted origins.
 * Never falls back to wildcard '*' or arbitrary origin reflection.
 */
export function applyCors(req, res, methods) {
  const origin = typeof req?.headers?.origin === 'string' ? req.headers.origin : undefined;
  res.setHeader('Vary', 'Origin');

  if (origin) {
    if (!isOriginAllowed(origin)) {
      return false;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return true;
}

export function timingSafeEqualStr(a, b) {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function getClientIp(req) {
  const vercelFwd = req?.headers?.['x-vercel-forwarded-for'];
  if (typeof vercelFwd === 'string' && vercelFwd.trim()) {
    return vercelFwd.split(',')[0].trim();
  }
  const realIp = req?.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const fwd = req?.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    const parts = fwd.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return req?.socket?.remoteAddress || 'unknown';
}

const rateBuckets = new Map();

export function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = rateBuckets.get(key) ?? [];
  const recent = existing.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateBuckets.set(key, recent);

  if (rateBuckets.size > 2000) {
    for (const [bucketKey, timestamps] of rateBuckets.entries()) {
      if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= cutoff) {
        rateBuckets.delete(bucketKey);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimitsForTest() {
  rateBuckets.clear();
}

export async function checkDistributedRateLimit(key, maxRequests, windowMs) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!redisUrl || !redisToken) {
    return checkRateLimit(key, maxRequests, windowMs);
  }

  try {
    const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
    const bucketKey = `dk_rl:${key}`;
    const resp = await fetch(`${redisUrl.replace(/\/+$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', bucketKey],
        ['EXPIRE', bucketKey, windowSec, 'NX'],
        ['TTL', bucketKey],
      ]),
    });
    if (!resp.ok) {
      return checkRateLimit(key, maxRequests, windowMs);
    }
    const results = await resp.json();
    const count = Number(results?.[0]?.result ?? 0);
    const ttl = Math.max(1, Number(results?.[2]?.result ?? windowSec));
    if (count > maxRequests) {
      return { allowed: false, retryAfterSec: ttl };
    }
    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return checkRateLimit(key, maxRequests, windowMs);
  }
}

export function verifyMonitorAuth(req) {
  const configuredSecret = (
    process.env.CHAT_MONITOR_SECRET ||
    process.env.CRON_SECRET ||
    ''
  ).trim();
  if (!configuredSecret) {
    return false;
  }

  const authHeader = req?.headers?.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) {
    return false;
  }

  return timingSafeEqualStr(token, configuredSecret);
}

export function isPayloadTooLarge(req, maxBytes) {
  const contentLength = Number(req?.headers?.['content-length']);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return true;
  }
  if (req?.body !== undefined && req?.body !== null) {
    try {
      const approxBytes = Buffer.byteLength(
        typeof req.body === 'string' ? req.body : JSON.stringify(req.body),
        'utf8'
      );
      if (approxBytes > maxBytes) return true;
    } catch {
      return true;
    }
  }
  return false;
}
