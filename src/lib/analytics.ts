/**
 * Consent-gated Google Analytics 4 (and optional Google Tag Manager) + Core Web Vitals & SEO telemetry.
 * Strictly respects visitor consent (CookieConsentManager) and sends zero PII.
 */

const GA_MEASUREMENT_ID =
  typeof import.meta !== 'undefined'
    ? (import.meta.env?.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim()
    : undefined;

const GTM_ID =
  typeof import.meta !== 'undefined'
    ? (import.meta.env?.VITE_GTM_ID as string | undefined)?.trim()
    : undefined;

let tagInitialized = false;
let vitalsAttached = false;
let globalListenersAttached = false;
let lastTrackedPageKey = '';
const trackedScrollDepthsForPath = new Set<string>();

function isAnalyticsConfigured(): boolean {
  return Boolean(GA_MEASUREMENT_ID || GTM_ID);
}

function hasAnalyticsConsent(): boolean {
  return typeof window !== 'undefined' && window.__DK_CONSENT__?.analytics === true;
}

function ensureGtagStub(): (...args: unknown[]) => void {
  const win = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  win.dataLayer = win.dataLayer || [];
  if (!win.gtag) {
    win.gtag = function gtag(...args: unknown[]) {
      win.dataLayer!.push(args);
    };
  }
  return win.gtag;
}

function attachGlobalBehaviorTrackers(): void {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  let scrollRaf: number | null = null;
  const onScroll = () => {
    if (scrollRaf !== null) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = null;
      if (!hasAnalyticsConsent()) return;
      const docEl = document.documentElement;
      const scrollable = docEl.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const pct = Math.round(((window.scrollY || docEl.scrollTop) / scrollable) * 100);
      const path = window.location.pathname;
      for (const threshold of [50, 90] as const) {
        const key = `${path}:${threshold}`;
        if (pct >= threshold && !trackedScrollDepthsForPath.has(key)) {
          trackedScrollDepthsForPath.add(key);
          trackSeoEvent('scroll', {
            percent_scrolled: threshold,
            page_path: path,
          });
        }
      }
    });
  };

  const onDocumentClick = (e: MouseEvent) => {
    if (!hasAnalyticsConsent()) return;
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('mailto:')) {
      trackSeoEvent('email_click', { link_location: window.location.pathname });
    } else if (href.startsWith('tel:')) {
      trackSeoEvent('phone_click', { link_location: window.location.pathname });
    } else if (href.startsWith('http') && !href.includes('duokarma.in')) {
      trackSeoEvent('click', {
        link_domain: (() => {
          try {
            return new URL(href).hostname;
          } catch {
            return 'external';
          }
        })(),
        outbound: 'true',
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', onDocumentClick, { passive: true });
}

export function initAnalyticsIfConsented(): void {
  if (typeof window === 'undefined' || !isAnalyticsConfigured() || !hasAnalyticsConsent()) {
    return;
  }

  if (!tagInitialized) {
    tagInitialized = true;
    const gtag = ensureGtagStub();

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: window.__DK_CONSENT__?.marketing ? 'granted' : 'denied',
      ad_user_data: window.__DK_CONSENT__?.marketing ? 'granted' : 'denied',
      ad_personalization: window.__DK_CONSENT__?.marketing ? 'granted' : 'denied',
    });

    if (GTM_ID) {
      const win = window as unknown as { dataLayer?: Record<string, unknown>[] };
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const gtmScript = document.createElement('script');
      gtmScript.async = true;
      gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
      document.head.appendChild(gtmScript);
    } else if (GA_MEASUREMENT_ID) {
      const gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
      document.head.appendChild(gaScript);

      gtag('js', new Date());
      // Disable automatic initial page_view so SPA AnalyticsTracker emits exactly one page_view per view
      gtag('config', GA_MEASUREMENT_ID, {
        anonymize_ip: true,
        send_page_view: false,
      });
    }
  }

  attachGlobalBehaviorTrackers();

  if (!vitalsAttached && typeof PerformanceObserver !== 'undefined') {
    vitalsAttached = true;
    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          trackSeoEvent('web_vitals_lcp', { value: Math.round(last.startTime) });
        }
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      // Browser does not support LCP observer
    }
  }
}

export function trackPageView(path: string, title?: string): void {
  if (!isAnalyticsConfigured() || !hasAnalyticsConsent()) {
    lastTrackedPageKey = '';
    return;
  }
  const normalized = path || '/';
  if (lastTrackedPageKey === normalized) {
    return;
  }
  lastTrackedPageKey = normalized;

  // Wait one frame + macrotask so lazy-loaded pages finish updating document.title via useSeoMeta
  window.requestAnimationFrame(() => {
    window.setTimeout(() => {
      if (!hasAnalyticsConsent() || typeof window.gtag !== 'function') return;
      window.gtag('event', 'page_view', {
        page_path: normalized,
        page_location: window.location.href,
        page_title: title ?? document.title,
      });
    }, 0);
  });
}

export function trackSeoEvent(
  name: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!isAnalyticsConfigured() || !hasAnalyticsConsent() || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', name, params);
}
