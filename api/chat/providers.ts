import type {
  AllProviderConfigs,
  ChatMessageInput,
  FetchLike,
  ProviderAttemptResult,
  ProviderConfig,
  ProviderErrorCategory,
  ProviderId,
} from './types';

export const DEFAULT_TIMEOUT_MS = 20_000;

export const DEFAULT_MODELS: Record<ProviderId, string> = {
  gemini: 'gemini-3.5-flash-lite',
  groq: 'openai/gpt-oss-120b',
  openrouter: 'nvidia/nemotron-3.5-lightning:free',
};

const OPENAI_COMPATIBLE_ENDPOINTS: Record<'groq' | 'openrouter', string> = {
  groq: 'https://api.groq.com/openai/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
};

/**
 * Loads provider credentials and configurable model identifiers strictly from server environment.
 */
export function loadProviderConfigs(
  env: Record<string, string | undefined> = process.env
): AllProviderConfigs {
  return {
    gemini: {
      id: 'gemini',
      apiKey: (env.GEMINI_API_KEY ?? '').trim(),
      model: (env.GEMINI_MODEL ?? DEFAULT_MODELS.gemini).trim(),
    },
    groq: {
      id: 'groq',
      apiKey: (env.GROQ_API_KEY ?? '').trim(),
      model: (env.GROQ_MODEL ?? DEFAULT_MODELS.groq).trim(),
    },
    openrouter: {
      id: 'openrouter',
      apiKey: (env.OPENROUTER_API_KEY ?? '').trim(),
      model: (env.OPENROUTER_MODEL ?? DEFAULT_MODELS.openrouter).trim(),
      siteUrl: (env.OPENROUTER_SITE_URL ?? 'https://duo-karma54.vercel.app').trim(),
      appName: (env.OPENROUTER_APP_NAME ?? 'DuoKarma AI Assistant').trim(),
    },
  };
}

export function classifyHttpFailure(
  status: number,
  bodyText = ''
): { category: ProviderErrorCategory; retryableSameProvider: boolean } {
  const lower = bodyText.toLowerCase();
  if (status === 429 || lower.includes('rate_limit') || lower.includes('quota')) {
    return { category: 'rate_limit', retryableSameProvider: false };
  }
  if (status === 401 || status === 403 || lower.includes('invalid api key') || lower.includes('unauthorized')) {
    return { category: 'auth', retryableSameProvider: false };
  }
  if (status === 408 || status === 504) {
    return { category: 'timeout', retryableSameProvider: true };
  }
  if (status === 404 || lower.includes('model') && (lower.includes('not found') || lower.includes('unavailable') || lower.includes('no longer available'))) {
    return { category: 'model_unavailable', retryableSameProvider: false };
  }
  if (status >= 500 && status <= 599) {
    return { category: 'server_error', retryableSameProvider: true };
  }
  if (status >= 400 && status < 500) {
    return { category: 'bad_request', retryableSameProvider: false };
  }
  return { category: 'server_error', retryableSameProvider: true };
}

export function classifyThrownError(err: unknown): {
  category: ProviderErrorCategory;
  retryableSameProvider: boolean;
} {
  const name = (err as { name?: string })?.name ?? '';
  const message = ((err as { message?: string })?.message ?? String(err)).toLowerCase();
  if (name === 'AbortError' || message.includes('timeout') || message.includes('aborted')) {
    return { category: 'timeout', retryableSameProvider: true };
  }
  return { category: 'network', retryableSameProvider: true };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  fetchFn: FetchLike
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanAssistantText(raw: string): string {
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

async function callGeminiProvider(
  config: ProviderConfig,
  messages: ChatMessageInput[],
  systemPrompt: string,
  timeoutMs: number,
  fetchFn: FetchLike
): Promise<ProviderAttemptResult> {
  const start = Date.now();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  try {
    const resp = await fetchWithTimeout(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': config.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 900,
          },
        }),
      },
      timeoutMs,
      fetchFn
    );

    const latencyMs = Date.now() - start;
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      const classified = classifyHttpFailure(resp.status, errText);
      return {
        ok: false,
        provider: 'gemini',
        statusCode: resp.status,
        errorCategory: classified.category,
        retryableSameProvider: classified.retryableSameProvider,
        latencyMs,
      };
    }

    const data = (await resp.json().catch(() => null)) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } | null;

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const combined = parts.map((p) => p.text ?? '').join('').trim();
    const text = cleanAssistantText(combined);

    if (!text) {
      return {
        ok: false,
        provider: 'gemini',
        statusCode: resp.status,
        errorCategory: 'empty_response',
        retryableSameProvider: true,
        latencyMs,
      };
    }

    return { ok: true, provider: 'gemini', text, latencyMs };
  } catch (err) {
    const classified = classifyThrownError(err);
    return {
      ok: false,
      provider: 'gemini',
      errorCategory: classified.category,
      retryableSameProvider: classified.retryableSameProvider,
      latencyMs: Date.now() - start,
    };
  }
}

async function callOpenAICompatibleProvider(
  provider: 'groq' | 'openrouter',
  config: ProviderConfig,
  messages: ChatMessageInput[],
  systemPrompt: string,
  timeoutMs: number,
  fetchFn: FetchLike
): Promise<ProviderAttemptResult> {
  const start = Date.now();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  };

  if (provider === 'openrouter') {
    if (config.siteUrl) headers['HTTP-Referer'] = config.siteUrl;
    if (config.appName) headers['X-Title'] = config.appName;
  }

  try {
    const resp = await fetchWithTimeout(
      OPENAI_COMPATIBLE_ENDPOINTS[provider],
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.7,
          max_tokens: 1200,
        }),
      },
      timeoutMs,
      fetchFn
    );

    const latencyMs = Date.now() - start;
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      const classified = classifyHttpFailure(resp.status, errText);
      return {
        ok: false,
        provider,
        statusCode: resp.status,
        errorCategory: classified.category,
        retryableSameProvider: classified.retryableSameProvider,
        latencyMs,
      };
    }

    const data = (await resp.json().catch(() => null)) as {
      choices?: Array<{ message?: { content?: string } }>;
    } | null;

    const rawText = data?.choices?.[0]?.message?.content ?? '';
    const text = cleanAssistantText(rawText);

    if (!text) {
      return {
        ok: false,
        provider,
        statusCode: resp.status,
        errorCategory: 'empty_response',
        retryableSameProvider: true,
        latencyMs,
      };
    }

    return { ok: true, provider, text, latencyMs };
  } catch (err) {
    const classified = classifyThrownError(err);
    return {
      ok: false,
      provider,
      errorCategory: classified.category,
      retryableSameProvider: classified.retryableSameProvider,
      latencyMs: Date.now() - start,
    };
  }
}

/**
 * Uniform dispatcher across all configured AI provider adapters.
 */
export async function invokeProvider(
  provider: ProviderId,
  config: ProviderConfig,
  messages: ChatMessageInput[],
  systemPrompt: string,
  options: { timeoutMs?: number; fetchFn?: FetchLike } = {}
): Promise<ProviderAttemptResult> {
  if (!config.apiKey || !config.model) {
    return {
      ok: false,
      provider,
      errorCategory: 'config',
      retryableSameProvider: false,
      latencyMs: 0,
    };
  }

  const timeoutMs =
    options.timeoutMs ??
    (Number(process.env.AI_PROVIDER_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS);
  const fetchFn = options.fetchFn ?? fetch;

  if (provider === 'gemini') {
    return callGeminiProvider(config, messages, systemPrompt, timeoutMs, fetchFn);
  }
  return callOpenAICompatibleProvider(
    provider,
    config,
    messages,
    systemPrompt,
    timeoutMs,
    fetchFn
  );
}
