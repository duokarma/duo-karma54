import {
  applyCors,
  checkDistributedRateLimit,
  getClientIp,
  isPayloadTooLarge,
  verifyMonitorAuth,
} from './_security.mjs';
import { chatHealthMonitor } from './_chat/health.mjs';
import {
  FRIENDLY_UNAVAILABLE_MESSAGE,
  normalizeConversationMessages,
} from './_chat/knowledge.mjs';
import { orchestrateChat } from './_chat/orchestrator.mjs';
import { loadProviderConfigs } from './_chat/providers.mjs';

const MAX_CHAT_PAYLOAD_BYTES = 32 * 1024;
const CHAT_RATE_LIMIT_MAX = 20;
const CHAT_RATE_LIMIT_WINDOW_MS = 60_000;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!applyCors(req, res, 'GET, POST, OPTIONS')) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Internal provider monitoring endpoint (bearer-authenticated only)
  if (req.method === 'GET') {
    if (!verifyMonitorAuth(req)) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    chatHealthMonitor.syncConfigured(loadProviderConfigs());
    return res.status(200).json(chatHealthMonitor.getSnapshot());
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (isPayloadTooLarge(req, MAX_CHAT_PAYLOAD_BYTES)) {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }

  const clientIp = getClientIp(req);
  const rate = await checkDistributedRateLimit(
    `chat:${clientIp}`,
    CHAT_RATE_LIMIT_MAX,
    CHAT_RATE_LIMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      error: FRIENDLY_UNAVAILABLE_MESSAGE,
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

  const messages = normalizeConversationMessages(body?.messages);
  const hasUserMessage = messages.some((m) => m.role === 'user');
  if (!hasUserMessage) {
    return res.status(400).json({ error: 'Please enter a valid message.' });
  }

  const result = await orchestrateChat(messages);
  if (result.ok && result.text) {
    return res.status(200).json({ text: result.text });
  }

  return res.status(503).json({
    error: FRIENDLY_UNAVAILABLE_MESSAGE,
  });
}
