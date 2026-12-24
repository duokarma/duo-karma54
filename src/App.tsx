import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { PageLoader } from "@/components/shared/page-loader";
import { ConsentProvider, useConsent } from "@/hooks/use-consent";
import { CookieConsentManager } from "@/components/privacy/cookie-consent";
import { initAnalyticsIfConsented, trackPageView } from "@/lib/analytics";

// ── Marketing pages (marketing chunk — no dashboard deps) ──────────────────
import { LandingPage } from "@/pages/landing";

const PrivacyPolicyPage = lazy(() =>
  import("@/pages/privacy-policy").then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);

const CookiePolicyPage = lazy(() =>
  import("@/pages/cookie-policy").then((m) => ({
    default: m.CookiePolicyPage,
  }))
);

// ── Interactive Dubai Real Estate Demo (Public Demo) ───────────────────────
const DubaiRealEstateDemoPage = lazy(() =>
  import("@/pages/dubai-real-estate-demo").then((m) => ({
    default: m.DubaiRealEstateDemoPage,
  }))
);

const WorkIndexPage = lazy(() =>
  import("@/pages/work-index").then((m) => ({
    default: m.WorkIndexPage,
  }))
);

const WorkDetailPage = lazy(() =>
  import("@/pages/work-detail").then((m) => ({
    default: m.WorkDetailPage,
  }))
);

const InsightsIndexPage = lazy(() =>
  import("@/pages/insights-index").then((m) => ({
    default: m.InsightsIndexPage,
  }))
);

const InsightsDetailPage = lazy(() =>
  import("@/pages/insights-detail").then((m) => ({
    default: m.InsightsDetailPage,
  }))
);

const FoundersIndexPage = lazy(() =>
  import("@/pages/founders-index").then((m) => ({
    default: m.FoundersIndexPage,
  }))
);

const AboutPage = lazy(() =>
  import("@/pages/about").then((m) => ({
    default: m.AboutPage,
  }))
);

const ServicesPage = lazy(() =>
  import("@/pages/services").then((m) => ({
    default: m.ServicesPage,
  }))
);

const ContactPage = lazy(() =>
  import("@/pages/contact").then((m) => ({
    default: m.ContactPage,
  }))
);

const FounderDetailPage = lazy(() =>
  import("@/pages/founder-detail").then((m) => ({
    default: m.FounderDetailPage,
  }))
);

const FreelancerAdminPage = lazy(() =>
  import("@/pages/freelancer-admin").then((m) => ({
    default: m.FreelancerAdminPage,
  }))
);

function AnalyticsTracker() {
  const { pathname } = useLocation();
  const { consent } = useConsent();

  useEffect(() => {
    if (consent?.analytics) {
      initAnalyticsIfConsented();
    }
    trackPageView(pathname);
  }, [pathname, consent?.analytics]);

  return null;
}

const NotFoundPage = lazy(() =>
  import("@/pages/not-found").then((m) => ({
    default: m.NotFoundPage,
  }))
);

function App() {
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Preserve normal context menu on editable inputs and selectable prose
      if (target.closest('input, textarea, select, [contenteditable="true"], a[href]')) {
        return;
      }
      // Block context menu on media, canvases, logos, and protected decorative frames
      if (target.closest('img, video, canvas, svg, [data-protect-media="true"]')) {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('img, video, svg')) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDragStart);
    return () => {
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDragStart);
    };
  }, []);

  return (
    <ConsentProvider>
      <BrowserRouter>
        <AnalyticsTracker />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ── Public marketing routes ── */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" caseSensitive element={<AboutPage />} />
            <Route path="/About" caseSensitive element={<Navigate to="/about" replace />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/erp-crm-systems" element={<Navigate to="/services" replace />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/work" element={<WorkIndexPage />} />
            <Route path="/projects" element={<Navigate to="/work" replace />} />
            <Route path="/work/:slug" element={<WorkDetailPage />} />
            <Route path="/insights" element={<InsightsIndexPage />} />
            <Route path="/insights/:slug" element={<InsightsDetailPage />} />
            <Route path="/founders" element={<FoundersIndexPage />} />
            <Route path="/founders/:slug" element={<FounderDetailPage />} />
            <Route path="/admin/applications" element={<FreelancerAdminPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/cookie-policy" element={<CookiePolicyPage />} />

            {/* ── Public Dubai Real Estate Demo (canonical + permanent redirect from alias) ── */}
            <Route path="/demo/dubai-real-estate" element={<DubaiRealEstateDemoPage />} />
            <Route path="/demo/al-sayab" element={<Navigate to="/demo/dubai-real-estate" replace />} />

            {/* ── Fallback 404 ── */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <CookieConsentManager />
      </BrowserRouter>
    </ConsentProvider>
  );
}

export default App;
