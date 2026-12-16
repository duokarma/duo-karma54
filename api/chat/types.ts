export type ProviderId = 'gemini' | 'groq' | 'openrouter';

export const PROVIDER_ORDER: readonly ProviderId[] = [
  'gemini',
  'groq',
  'openrouter',
] as const;

export type ProviderHealthState =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'TEMPORARILY_UNAVAILABLE'
  | 'DISABLED';

export type ProviderErrorCategory =
  | 'rate_limit'
  | 'auth'
  | 'timeout'
  | 'server_error'
  | 'network'
  | 'model_unavailable'
  | 'bad_request'
  | 'empty_response'
  | 'config';

export interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

export interface ProviderConfig {
  id: ProviderId;
  apiKey: string;
  model: string;
  siteUrl?: string;
  appName?: string;
}

export type AllProviderConfigs = Record<ProviderId, ProviderConfig>;

export interface ProviderAttemptResult {
  ok: boolean;
  provider: ProviderId;
  text?: string;
  statusCode?: number;
  errorCategory?: ProviderErrorCategory;
  retryableSameProvider?: boolean;
  latencyMs: number;
}

export interface ProviderHealthSnapshot {
  provider: ProviderId;
  status: ProviderHealthState;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  fallbackCount: number;
  rateLimitErrors: number;
  consecutiveFailures: number;
  averageResponseTimeMs: number;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
  lastErrorCategory: ProviderErrorCategory | null;
  cooldownUntil: string | null;
}

export interface ChatMonitoringSnapshot {
  activeProvider: ProviderId | null;
  providers: Record<ProviderId, ProviderHealthSnapshot>;
}

export interface OrchestratorResult {
  ok: boolean;
  text?: string;
  error?: string;
  provider?: ProviderId;
  usedFallback?: boolean;
  attempts: number;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;
