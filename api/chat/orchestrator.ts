import { chatHealthMonitor, type ProviderHealthMonitor } from './health';
import {
  DUOKARMA_SYSTEM_PROMPT,
  FRIENDLY_UNAVAILABLE_MESSAGE,
} from './knowledge';
import { invokeProvider, loadProviderConfigs } from './providers';
import {
  PROVIDER_ORDER,
  type AllProviderConfigs,
  type ChatMessageInput,
  type FetchLike,
  type OrchestratorResult,
} from './types';

export interface OrchestratorOptions {
  configs?: AllProviderConfigs;
  monitor?: ProviderHealthMonitor;
  timeoutMs?: number;
  maxRetriesPerProvider?: number;
  baseBackoffMs?: number;
  fetchFn?: FetchLike;
  nowFn?: () => number;
  sleepFn?: (ms: number) => Promise<void>;
  systemPrompt?: string;
}

const MAX_PROVIDER_ATTEMPTS = PROVIDER_ORDER.length;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function computeJitteredBackoffMs(baseMs: number, retryIndex: number): number {
  const exp = baseMs * Math.pow(2, retryIndex);
  const jitter = Math.floor(Math.random() * Math.max(1, Math.round(baseMs * 0.5)));
  return exp + jitter;
}

/**
 * Executes a chatbot completion following the strict priority order:
 * GEMINI -> GROQ -> OPENROUTER
 *
 * Enforces circuit breaking, max 1 retry per provider for transient errors
 * with exponential backoff + jitter, and zero duplicate responses.
 */
export async function orchestrateChat(
  messages: ChatMessageInput[],
  options: OrchestratorOptions = {}
): Promise<OrchestratorResult> {
  const configs = options.configs ?? loadProviderConfigs();
  const monitor = options.monitor ?? chatHealthMonitor;
  const maxRetries = Math.min(1, Math.max(0, options.maxRetriesPerProvider ?? 1));
  const baseBackoffMs = options.baseBackoffMs ?? 200;
  const nowFn = options.nowFn ?? Date.now;
  const sleepFn = options.sleepFn ?? defaultSleep;
  const systemPrompt = options.systemPrompt ?? DUOKARMA_SYSTEM_PROMPT;

  monitor.syncConfigured(configs);

  let providerAttempts = 0;
  let primaryFailedOrSkipped = false;

  for (const provider of PROVIDER_ORDER) {
    if (providerAttempts >= MAX_PROVIDER_ATTEMPTS) break;

    const now = nowFn();
    if (!monitor.canAttempt(provider, now)) {
      primaryFailedOrSkipped = true;
      continue;
    }

    providerAttempts += 1;
    const config = configs[provider];
    let lastResult = await invokeProvider(provider, config, messages, systemPrompt, {
      timeoutMs: options.timeoutMs,
      fetchFn: options.fetchFn,
    });

    if (
      !lastResult.ok &&
      lastResult.retryableSameProvider &&
      maxRetries > 0
    ) {
      for (let retry = 0; retry < maxRetries; retry++) {
        const delayMs = computeJitteredBackoffMs(baseBackoffMs, retry);
        if (delayMs > 0) await sleepFn(delayMs);

        lastResult = await invokeProvider(provider, config, messages, systemPrompt, {
          timeoutMs: options.timeoutMs,
          fetchFn: options.fetchFn,
        });
        if (lastResult.ok || !lastResult.retryableSameProvider) {
          break;
        }
      }
    }

    if (lastResult.ok && lastResult.text) {
      const usedFallback = primaryFailedOrSkipped || provider !== 'gemini';
      monitor.recordSuccess(provider, lastResult.latencyMs, usedFallback, nowFn());
      return {
        ok: true,
        text: lastResult.text,
        provider,
        usedFallback,
        attempts: providerAttempts,
      };
    }

    primaryFailedOrSkipped = true;
    const category = lastResult.errorCategory ?? 'server_error';
    monitor.recordFailure(provider, category, lastResult.latencyMs, nowFn());

    console.warn(
      `[chat] Provider ${provider} failed (${category}${
        lastResult.statusCode ? ` HTTP ${lastResult.statusCode}` : ''
      }) in ${lastResult.latencyMs}ms; failing over.`
    );
  }

  return {
    ok: false,
    error: FRIENDLY_UNAVAILABLE_MESSAGE,
    attempts: providerAttempts,
  };
}
