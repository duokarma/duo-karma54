export type ConsentCategory = 'necessary' | 'analytics' | 'marketing';

export interface ConsentPreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
}

export interface ConsentRecord extends ConsentPreferences {
  version: number;
  updatedAt: string;
}

export const CONSENT_VERSION = 1;
export const CONSENT_STORAGE_KEY = 'duokarma_cookie_consent_v1';
export const CONSENT_COOKIE_NAME = 'dk_consent';
const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

export const DEFAULT_CONSENT_PREFERENCES: ConsentPreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

declare global {
  interface Window {
    __DK_CONSENT__?: ConsentPreferences;
    gtag?: (...args: unknown[]) => void;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeStrictConsentCookie(record: ConsentRecord): void {
  if (typeof document === 'undefined') return;
  const payload = encodeURIComponent(
    JSON.stringify({
      v: record.version,
      a: record.analytics ? 1 : 0,
      m: record.marketing ? 1 : 0,
      t: record.updatedAt,
    })
  );
  const secureAttr =
    typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE_NAME}=${payload}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureAttr}`;
}

function parseConsentRecord(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
    if (
      parsed &&
      parsed.version === CONSENT_VERSION &&
      typeof parsed.analytics === 'boolean' &&
      typeof parsed.marketing === 'boolean' &&
      typeof parsed.updatedAt === 'string'
    ) {
      return {
        version: CONSENT_VERSION,
        necessary: true,
        analytics: parsed.analytics,
        marketing: parsed.marketing,
        updatedAt: parsed.updatedAt,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function parseCompactCookie(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { v?: number; a?: number; m?: number; t?: string };
    if (
      parsed &&
      parsed.v === CONSENT_VERSION &&
      (parsed.a === 0 || parsed.a === 1) &&
      (parsed.m === 0 || parsed.m === 1) &&
      typeof parsed.t === 'string'
    ) {
      return {
        version: CONSENT_VERSION,
        necessary: true,
        analytics: parsed.a === 1,
        marketing: parsed.m === 1,
        updatedAt: parsed.t,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function loadStoredConsent(): ConsentRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const fromStorage = parseConsentRecord(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // Ignore storage access errors and fall back to first-party consent cookie
  }
  return parseCompactCookie(readCookie(CONSENT_COOKIE_NAME));
}

export function saveStoredConsent(
  prefs: Pick<ConsentPreferences, 'analytics' | 'marketing'>
): ConsentRecord {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(prefs.analytics),
    marketing: Boolean(prefs.marketing),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private mode failures; cookie persistence still runs
    }
  }
  writeStrictConsentCookie(record);
  syncConsentIntegrations(record);
  return record;
}

function expireCookieByPrefix(prefixes: string[]): void {
  if (typeof document === 'undefined' || !document.cookie) return;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const names = document.cookie
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter(Boolean);

  for (const name of names) {
    if (!prefixes.some((p) => name === p || name.startsWith(p))) continue;
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
    if (host) {
      document.cookie = `${name}=; Path=/; Domain=${host}; Max-Age=0; SameSite=Lax`;
    }
  }
}

/**
 * Enforces visitor consent across optional tracking integrations.
 * No analytics or marketing scripts are loaded unless explicitly consented.
 */
export function syncConsentIntegrations(prefs: ConsentPreferences | null): void {
  if (typeof window === 'undefined') return;

  const effective: ConsentPreferences = prefs ?? DEFAULT_CONSENT_PREFERENCES;
  window.__DK_CONSENT__ = {
    necessary: true,
    analytics: effective.analytics,
    marketing: effective.marketing,
  };

  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: effective.analytics ? 'granted' : 'denied',
      ad_storage: effective.marketing ? 'granted' : 'denied',
      ad_user_data: effective.marketing ? 'granted' : 'denied',
      ad_personalization: effective.marketing ? 'granted' : 'denied',
    });
  }

  // If analytics or marketing is not consented, clean up any known optional cookies
  if (!effective.analytics) {
    expireCookieByPrefix(['_ga', '_gid', '_gat', '_clck', '_clsk', 'ph_']);
  }
  if (!effective.marketing) {
    expireCookieByPrefix(['_fbp', '_fbc', '_gcl_au']);
  }

  window.dispatchEvent(
    new CustomEvent<ConsentPreferences>('dk:consent-updated', { detail: effective })
  );
}
