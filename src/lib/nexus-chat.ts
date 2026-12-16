import type { NexusMessage } from '@/components/nexus/types';

const FRIENDLY_UNAVAILABLE_MESSAGE =
  'Sorry, our AI assistant is temporarily unavailable. Please try again shortly.';

const CLIENT_REQUEST_TIMEOUT_MS = 45_000;

/**
 * Sends a visitor conversation turn to the server-side /api/chat endpoint.
 * Never touches provider credentials or exposes raw upstream errors.
 */
export async function sendNexusMessage(
  _latestMessage: string,
  history: NexusMessage[]
): Promise<string> {
  const payloadMessages = history
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role,
      content: m.content,
    }));

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: payloadMessages }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      text?: string;
      error?: string;
    } | null;

    if (response.ok && data?.text && typeof data.text === 'string') {
      return data.text;
    }

    return data?.error && response.status === 429
      ? data.error
      : FRIENDLY_UNAVAILABLE_MESSAGE;
  } catch {
    return FRIENDLY_UNAVAILABLE_MESSAGE;
  } finally {
    window.clearTimeout(timer);
  }
}
