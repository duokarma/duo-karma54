import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { MotionConfig, LazyMotion, domAnimation } from "framer-motion";
import { ThemeProvider } from "@/hooks/use-theme";
import { PageLoader } from "@/components/shared/page-loader";
import { AuthProvider } from "@/hooks/use-auth";
import { ConsentProvider } from "@/hooks/use-consent";
import { CookieConsentManager } from "@/components/privacy/cookie-consent";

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

// ── Dashboard shell (separate async chunk) ────────────────────────────────
// This single dynamic import carries: QueryClient, react-query, Radix providers,
// cmdk, ToastProvider, TooltipProvider, SidebarProvider, CommandPaletteProvider,
// AppLayout, and all dashboard + login page chunks.
// Marketing visitors at "/" NEVER download this chunk.
const DashboardShell = lazy(() =>
  import("@/components/shared/dashboard-shell").then((m) => ({
    default: m.DashboardShell,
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
    <LazyMotion features={domAnimation} strict={false}>
      <AuthProvider>
        <ThemeProvider>
          <MotionConfig reducedMotion="user">
            <ConsentProvider>
              <BrowserRouter>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* ── Public marketing route ── */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/cookie-policy" element={<CookiePolicyPage />} />

                    {/* ── Public Dubai Real Estate Demos ── */}
                    <Route path="/demo/dubai-real-estate" element={<DubaiRealEstateDemoPage />} />
                    <Route path="/demo/al-sayab" element={<DubaiRealEstateDemoPage />} />

                    {/* ── Dashboard shell (lazy chunk) ── */}
                    {/* We use a wildcard route so all other paths delegate to the shell,
                        which contains its own routing logic for /login, /admin, and 404s */}
                    <Route path="/*" element={<DashboardShell />} />
                  </Routes>
                </Suspense>
                <CookieConsentManager />
              </BrowserRouter>
            </ConsentProvider>
          </MotionConfig>
        </ThemeProvider>
      </AuthProvider>
    </LazyMotion>
  );
}

export default App;
