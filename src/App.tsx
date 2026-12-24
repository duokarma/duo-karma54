import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Component, Suspense, lazy, useEffect, type ErrorInfo, type ReactNode } from "react";
import { PageLoader } from "@/components/shared/page-loader";
import { ConsentProvider, useConsent } from "@/hooks/use-consent";
import { CookieConsentManager } from "@/components/privacy/cookie-consent";
import { initAnalyticsIfConsented, trackPageView } from "@/lib/analytics";

// ── Marketing pages (lazy-loaded; initial route chunk is preloaded before mount) ──
import { LandingPage } from "@/pages/landing";

const loadPrivacyPolicy = () => import("@/pages/privacy-policy");
const loadCookiePolicy = () => import("@/pages/cookie-policy");
const loadDubaiRealEstateDemo = () => import("@/pages/dubai-real-estate-demo");
const loadWorkIndex = () => import("@/pages/work-index");
const loadWorkDetail = () => import("@/pages/work-detail");
const loadInsightsIndex = () => import("@/pages/insights-index");
const loadInsightsDetail = () => import("@/pages/insights-detail");
const loadFoundersIndex = () => import("@/pages/founders-index");
const loadFounderDetail = () => import("@/pages/founder-detail");
const loadAbout = () => import("@/pages/about");
const loadServices = () => import("@/pages/services");
const loadContact = () => import("@/pages/contact");
const loadFreelancerAdmin = () => import("@/pages/freelancer-admin");

export function preloadRouteChunk(pathname: string): Promise<unknown> {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (path === "/") return Promise.resolve();
  if (path === "/about" || path === "/About") return loadAbout();
  if (path === "/services" || path === "/services/erp-crm-systems") return loadServices();
  if (path === "/contact") return loadContact();
  if (path === "/work" || path === "/projects") return loadWorkIndex();
  if (path.startsWith("/work/")) return loadWorkDetail();
  if (path === "/insights") return loadInsightsIndex();
  if (path.startsWith("/insights/")) return loadInsightsDetail();
  if (path === "/founders") return loadFoundersIndex();
  if (path.startsWith("/founders/")) return loadFounderDetail();
  if (path === "/privacy-policy") return loadPrivacyPolicy();
  if (path === "/cookie-policy") return loadCookiePolicy();
  if (path === "/demo/dubai-real-estate" || path === "/demo/al-sayab") return loadDubaiRealEstateDemo();
  if (path === "/admin/applications") return loadFreelancerAdmin();
  return Promise.resolve();
}

const PrivacyPolicyPage = lazy(() =>
  loadPrivacyPolicy().then((m) => ({ default: m.PrivacyPolicyPage }))
);
const CookiePolicyPage = lazy(() =>
  loadCookiePolicy().then((m) => ({ default: m.CookiePolicyPage }))
);
const DubaiRealEstateDemoPage = lazy(() =>
  loadDubaiRealEstateDemo().then((m) => ({ default: m.DubaiRealEstateDemoPage }))
);
const WorkIndexPage = lazy(() =>
  loadWorkIndex().then((m) => ({ default: m.WorkIndexPage }))
);
const WorkDetailPage = lazy(() =>
  loadWorkDetail().then((m) => ({ default: m.WorkDetailPage }))
);
const InsightsIndexPage = lazy(() =>
  loadInsightsIndex().then((m) => ({ default: m.InsightsIndexPage }))
);
const InsightsDetailPage = lazy(() =>
  loadInsightsDetail().then((m) => ({ default: m.InsightsDetailPage }))
);
const FoundersIndexPage = lazy(() =>
  loadFoundersIndex().then((m) => ({ default: m.FoundersIndexPage }))
);
const AboutPage = lazy(() =>
  loadAbout().then((m) => ({ default: m.AboutPage }))
);
const ServicesPage = lazy(() =>
  loadServices().then((m) => ({ default: m.ServicesPage }))
);
const ContactPage = lazy(() =>
  loadContact().then((m) => ({ default: m.ContactPage }))
);
const FounderDetailPage = lazy(() =>
  loadFounderDetail().then((m) => ({ default: m.FounderDetailPage }))
);
const FreelancerAdminPage = lazy(() =>
  loadFreelancerAdmin().then((m) => ({ default: m.FreelancerAdminPage }))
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

class RouteErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center px-6 bg-[#111318] text-[#FAF8F2]">
          <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#191C22] p-8 text-center">
            <h1 className="text-2xl font-normal mb-3" style={{ fontFamily: "'Fraunces', serif" }}>
              Unable to load this page
            </h1>
            <p className="text-sm text-[#A2AAB7] mb-6 leading-relaxed">
              A page resource failed to load. Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#FAF8F2] text-[#111318] text-sm font-semibold hover:bg-[#EFE9DC] transition-colors cursor-pointer"
            >
              Reload
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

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
        <RouteErrorBoundary>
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
        </RouteErrorBoundary>
        <CookieConsentManager />
      </BrowserRouter>
    </ConsentProvider>
  );
}

export default App;
