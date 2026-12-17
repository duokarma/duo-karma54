import {
  checkDistributedRateLimit,
  getClientIp,
  timingSafeEqualStr,
} from './_security.mjs';
import { listDueWhatsAppRetries } from './_freelancer-store.mjs';
import { deliverFreelancerWhatsApp } from './_whatsapp.mjs';

function verifyCronAuth(req) {
  const secret = (process.env.CRON_SECRET || '').trim();
  if (!secret) return false;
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
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const rate = await checkDistributedRateLimit(`freelancer-cron:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  if (!verifyCronAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized cron request.' });
  }

  try {
    const due = await listDueWhatsAppRetries(5, 20);
    const results = [];

    for (const app of due) {
      const outcome = await deliverFreelancerWhatsApp(app.id);
      results.push({ id: app.id, status: outcome.status });
    }

    return res.status(200).json({
      success: true,
      processed: results.length,
      results,
    });
  } catch (err) {
    console.error('[FREELANCER_CRON] Error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({ error: 'Failed to process WhatsApp retry queue.' });
  }
}
