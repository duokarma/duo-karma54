import {
  PROVIDER_ORDER,
  type AllProviderConfigs,
  type ChatMonitoringSnapshot,
  type ProviderErrorCategory,
  type ProviderHealthSnapshot,
  type ProviderHealthState,
  type ProviderId,
} from './types';

interface InternalProviderState {
  provider: ProviderId;
  status: ProviderHealthState;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  fallbackCount: number;
  rateLimitErrors: number;
  consecutiveFailures: number;
  totalLatencyMs: number;
  latencySamples: number;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
  lastErrorCategory: ProviderErrorCategory | null;
  cooldownUntilMs: number | null;
}

export interface CircuitBreakerOptions {
  failureThreshold?: number;
  cooldownMs?: number;
  authCooldownMs?: number;
}

const DEFAULT_FAILURE_THRESHOLD = 3;
const DEFAULT_COOLDOWN_MS = 60_000;
const DEFAULT_AUTH_COOLDOWN_MS = 300_000;

function createInitialState(provider: ProviderId): InternalProviderState {
  return {
    provider,
    status: 'HEALTHY',
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    fallbackCount: 0,
    rateLimitErrors: 0,
    consecutiveFailures: 0,
    totalLatencyMs: 0,
    latencySamples: 0,
    lastSuccessAt: null,
    lastFailureAt: null,
    lastErrorCategory: null,
    cooldownUntilMs: null,
  };
}

/**
 * Lightweight in-memory provider health tracker and circuit breaker.
 * Never stores conversation content or API keys.
 */
export class ProviderHealthMonitor {
  private readonly states: Record<ProviderId, InternalProviderState>;
  private activeProvider: ProviderId | null = null;
  private readonly failureThreshold: number;
  private readonly cooldownMs: number;
  private readonly authCooldownMs: number;

  constructor(options: CircuitBreakerOptions = {}) {
    this.failureThreshold = options.failureThreshold ?? DEFAULT_FAILURE_THRESHOLD;
    this.cooldownMs =
      options.cooldownMs ??
      (Number(process.env.AI_CIRCUIT_COOLDOWN_MS) || DEFAULT_COOLDOWN_MS);
    this.authCooldownMs = options.authCooldownMs ?? DEFAULT_AUTH_COOLDOWN_MS;
    this.states = {
      gemini: createInitialState('gemini'),
      groq: createInitialState('groq'),
      openrouter: createInitialState('openrouter'),
    };
  }

  /** Marks providers without credentials/models as DISABLED without losing stats. */
  syncConfigured(configs: AllProviderConfigs): void {
    for (const id of PROVIDER_ORDER) {
      const cfg = configs[id];
      const hasConfig = Boolean(cfg?.apiKey && cfg?.model);
      const state = this.states[id];
      if (!hasConfig) {
        state.status = 'DISABLED';
      } else if (state.status === 'DISABLED') {
        state.status = 'HEALTHY';
        state.consecutiveFailures = 0;
        state.cooldownUntilMs = null;
      }
    }
  }

  /**
   * Returns true if the provider is eligible for an attempt right now.
   * After a cooldown window elapses, allows a half-open probe request so a
   * recovered primary provider can return to normal priority.
   */
  canAttempt(provider: ProviderId, now = Date.now()): boolean {
    const state = this.states[provider];
    if (state.status === 'DISABLED') return false;
    if (state.status === 'TEMPORARILY_UNAVAILABLE') {
      if (state.cooldownUntilMs !== null && now < state.cooldownUntilMs) {
        return false;
      }
      // Cooldown expired — allow half-open recovery probe
      return true;
    }
    return true;
  }

  recordSuccess(
    provider: ProviderId,
    latencyMs: number,
    usedAsFallback: boolean,
    now = Date.now()
  ): void {
    const state = this.states[provider];
    state.totalRequests += 1;
    state.successfulRequests += 1;
    if (usedAsFallback) state.fallbackCount += 1;
    state.consecutiveFailures = 0;
    state.cooldownUntilMs = null;
    state.status = 'HEALTHY';
    state.lastSuccessAt = new Date(now).toISOString();
    state.totalLatencyMs += Math.max(0, latencyMs);
    state.latencySamples += 1;
    this.activeProvider = provider;
  }

  recordFailure(
    provider: ProviderId,
    category: ProviderErrorCategory,
    latencyMs: number,
    now = Date.now()
  ): void {
    const state = this.states[provider];
    state.totalRequests += 1;
    state.failedRequests += 1;
    if (category === 'rate_limit') state.rateLimitErrors += 1;
    state.consecutiveFailures += 1;
    state.lastFailureAt = new Date(now).toISOString();
    state.lastErrorCategory = category;
    state.totalLatencyMs += Math.max(0, latencyMs);
    state.latencySamples += 1;

    if (category === 'config') {
      state.status = 'DISABLED';
      state.cooldownUntilMs = null;
      return;
    }

    // Auth/model configuration failures open the circuit quickly for a longer cooldown;
    // transient errors degrade first and trip after failureThreshold consecutive failures.
    if (category === 'auth' || category === 'model_unavailable') {
      state.status = 'TEMPORARILY_UNAVAILABLE';
      state.cooldownUntilMs = now + this.authCooldownMs;
      return;
    }

    if (state.consecutiveFailures >= this.failureThreshold) {
      state.status = 'TEMPORARILY_UNAVAILABLE';
      state.cooldownUntilMs = now + this.cooldownMs;
    } else {
      state.status = 'DEGRADED';
    }
  }

  getSnapshot(now = Date.now()): ChatMonitoringSnapshot {
    const providers = {} as Record<ProviderId, ProviderHealthSnapshot>;
    for (const id of PROVIDER_ORDER) {
      const s = this.states[id];
      const effectiveStatus: ProviderHealthState =
        s.status === 'TEMPORARILY_UNAVAILABLE' &&
        s.cooldownUntilMs !== null &&
        now >= s.cooldownUntilMs
          ? 'DEGRADED'
          : s.status;

      providers[id] = {
        provider: s.provider,
        status: effectiveStatus,
        totalRequests: s.totalRequests,
        successfulRequests: s.successfulRequests,
        failedRequests: s.failedRequests,
        fallbackCount: s.fallbackCount,
        rateLimitErrors: s.rateLimitErrors,
        consecutiveFailures: s.consecutiveFailures,
        averageResponseTimeMs:
          s.latencySamples > 0 ? Math.round(s.totalLatencyMs / s.latencySamples) : 0,
        lastSuccessAt: s.lastSuccessAt,
        lastFailureAt: s.lastFailureAt,
        lastErrorCategory: s.lastErrorCategory,
        cooldownUntil:
          s.cooldownUntilMs !== null ? new Date(s.cooldownUntilMs).toISOString() : null,
      };
    }

    return {
      activeProvider: this.activeProvider,
      providers,
    };
  }

  reset(): void {
    this.activeProvider = null;
    for (const id of PROVIDER_ORDER) {
      this.states[id] = createInitialState(id);
    }
  }
}

export const chatHealthMonitor = new ProviderHealthMonitor();
