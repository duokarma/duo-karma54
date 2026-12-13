/**
 * Consent-gated Google Analytics 4 + Core Web Vitals telemetry.
 * Only activates when:
 *   1. VITE_GA_MEASUREMENT_ID is configured in environment variables.
 *   2. The visitor has explicitly granted analytics consent via CookieConsentManager.
 */

const GA_MEASUREMENT_ID =
  typeof import.meta !== 'undefined'
    ? (import.meta.env?.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim()
    : undefined;

let gaInitialized = false;
let vitalsAttached = false;

function hasAnalyticsConsent(): boolean {
  return typeof window !== 'undefined' && window.__DK_CONSENT__?.analytics === true;
}

export function initAnalyticsIfConsented(): void {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID || !hasAnalyticsConsent()) {
    return;
  }

  if (!gaInitialized) {
    gaInitialized = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    document.head.appendChild(script);

    const win = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    win.dataLayer = win.dataLayer || [];
    if (!win.gtag) {
      win.gtag = function gtag(...args: unknown[]) {
        win.dataLayer!.push(args);
      };
    }
    win.gtag('js', new Date());
    win.gtag('config', GA_MEASUREMENT_ID, {
      anonymize_ip: true,
      send_page_view: true,
    });
  }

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
  if (!GA_MEASUREMENT_ID || !hasAnalyticsConsent() || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title ?? document.title,
  });
}

export function trackSeoEvent(name: string, params?: Record<string, string | number>): void {
  if (!GA_MEASUREMENT_ID || !hasAnalyticsConsent() || typeof window.gtag !== 'function') {
    return;
  }
  window.gtag('event', name, params);
}
