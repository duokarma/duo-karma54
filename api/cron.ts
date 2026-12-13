import { createClient } from '@supabase/supabase-js';
import { JOB_REGISTRY } from './automations/registry';
import { runJob } from './automations/engine';
import { checkDistributedRateLimit, getClientIp, timingSafeEqualStr } from './_security';

const ALLOWED_INTERVALS = new Set(['hourly', 'daily', 'weekly']);

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const rate = await checkDistributedRateLimit(`cron:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  // Fail-closed authorization: CRON_SECRET must be configured and match in constant time
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = typeof req.headers?.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (!cronSecret || !authHeader || !timingSafeEqualStr(authHeader, `Bearer ${cronSecret}`)) {
    return res.status(401).json({ error: 'Unauthorized cron request.' });
  }

  const rawInterval = typeof req.query?.interval === 'string' ? req.query.interval : 'daily';
  if (!ALLOWED_INTERVALS.has(rawInterval)) {
    return res.status(400).json({ error: 'Invalid schedule interval.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({ error: 'Service configuration incomplete.' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const scheduledJobs = JOB_REGISTRY.filter(
      (job) => job.trigger.type === 'schedule' && job.trigger.value === rawInterval
    );

    const results = [];
    for (const job of scheduledJobs) {
      const executed = await runJob(job, supabase);
      results.push({ job: job.id, executed });
    }

    return res.status(200).json({ success: true, interval: rawInterval, results });
  } catch (err) {
    console.error('[CRON] Execution error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({ error: 'Failed to execute scheduled jobs.' });
  }
}
