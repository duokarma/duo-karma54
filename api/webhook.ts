import { createClient } from '@supabase/supabase-js';
import { JOB_REGISTRY } from './automations/registry';
import { runJob } from './automations/engine';
import { checkDistributedRateLimit, getClientIp, isPayloadTooLarge, timingSafeEqualStr } from './_security';

const ALLOWED_EVENT_TYPES = new Set(['INSERT', 'UPDATE', 'DELETE']);
const ALLOWED_TABLES = new Set([
  'clients',
  'leads',
  'projects',
  'tasks',
  'expenses',
  'invoices',
  'documents',
  'website_inquiries',
]);

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const rate = await checkDistributedRateLimit(`webhook:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({ error: 'Too many requests.' });
  }

  // Fail-closed authorization: WEBHOOK_SECRET must be configured and match in constant time
  const webhookSecret = process.env.WEBHOOK_SECRET?.trim();
  const authHeader = typeof req.headers?.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (!webhookSecret || !authHeader || !timingSafeEqualStr(authHeader, `Bearer ${webhookSecret}`)) {
    return res.status(401).json({ error: 'Unauthorized webhook request.' });
  }

  if (isPayloadTooLarge(req, 256 * 1024)) {
    return res.status(413).json({ error: 'Payload too large.' });
  }

  const payload = req.body;
  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.type !== 'string' ||
    typeof payload.table !== 'string' ||
    !ALLOWED_EVENT_TYPES.has(payload.type) ||
    !ALLOWED_TABLES.has(payload.table)
  ) {
    return res.status(400).json({ error: 'Invalid webhook payload structure.' });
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

    const actionMap: Record<string, string> = {
      INSERT: 'created',
      UPDATE: 'updated',
      DELETE: 'deleted',
    };
    const eventAction = actionMap[payload.type];
    const entity = payload.table.endsWith('s') ? payload.table.slice(0, -1) : payload.table;
    const eventName = `${entity}.${eventAction}`;

    const eventJobs = JOB_REGISTRY.filter(
      (job) => job.trigger.type === 'event' && job.trigger.value === eventName
    );

    const results = [];
    for (const job of eventJobs) {
      const executed = await runJob(job, supabase, payload);
      results.push({ job: job.id, executed });
    }

    return res.status(200).json({ success: true, event: eventName, results });
  } catch (err) {
    console.error('[WEBHOOK] Execution error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(500).json({ error: 'Failed to process webhook event.' });
  }
}
