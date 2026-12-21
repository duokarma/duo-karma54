import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useMotionValue, useSpring, useMotionTemplate, m as motion } from 'framer-motion';
import { Nav } from '@/components/landing/Nav';
import { Hero } from '@/components/landing/Hero';
import { Stats } from '@/components/landing/Stats';
import { WhatWeBuild } from '@/components/landing/WhatWeBuild';
import { MagazineSection } from '@/components/landing/MagazineSection';
import { COLORS } from '@/components/landing/ui/theme';
import { useConsent } from '@/hooks/use-consent';
import { useSeoMeta } from '@/lib/seo';
import { sendNexusMessage } from '@/lib/nexus-chat';

const SilkCurtainIntro = React.lazy(() =>
  import('@/components/landing/SilkCurtainIntro').then((m) => ({ default: m.SilkCurtainIntro }))
);

let introPlayedInSession = false;

function shouldShowIntro(): boolean {
  if (introPlayedInSession || typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (new URLSearchParams(window.location.search).get('skipIntro') === '1') return false;
  return true;
}

class IntroErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// Initial fine-pointer check — dynamically enabled on mouse pointermove for Windows touch laptops
function getInitialFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
}

// Lazy load below-the-fold sections (Stats, WhatWeBuild & MagazineSection stay eager so #services / #work / #folio targets are immediate)
const GlobalPresence = React.lazy(() => import('@/components/landing/GlobalPresence').then((m) => ({ default: m.GlobalPresence })));
const Process = React.lazy(() => import('@/components/landing/Process').then((m) => ({ default: m.Process })));
const Founders = React.lazy(() => import('@/components/landing/Founders').then((m) => ({ default: m.Founders })));
const About = React.lazy(() => import('@/components/landing/About').then((m) => ({ default: m.About })));
const ContactSection = React.lazy(() => import('@/components/landing/Footer').then((m) => ({ default: m.ContactSection })));
const FreelancerCollaboration = React.lazy(() => import('@/components/landing/FreelancerCollaboration').then((m) => ({ default: m.FreelancerCollaboration })));
const FooterBar = React.lazy(() => import('@/components/landing/Footer').then((m) => ({ default: m.FooterBar })));
const NexusWidget = React.lazy(() => import('@/components/nexus/NexusWidget').then((m) => ({ default: m.NexusWidget })));

// CommandPalette is keyboard-only — defer mount until first Ctrl+K
const CommandPalette = React.lazy(() =>
  import('@/components/landing/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const RenderDiagnosticsOverlay = import.meta.env.DEV
  ? React.lazy(() =>
      import('@/components/shared/RenderDiagnosticsOverlay').then((m) => ({
        default: m.RenderDiagnosticsOverlay,
      }))
    )
  : null;

/** Minimal skeleton shown while each section loads */
function SectionSkeleton({ height = 200 }: { height?: number }) {
  return <div style={{ height }} aria-hidden="true" />;
}

export function LandingPage() {
  const landingJsonLd = React.useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': 'https://duokarma.in/#webpage',
          url: 'https://duokarma.in/',
          name: 'DuoKarma — Software Engineering & AI Agency | Custom Software, ERP/CRM & AI Solutions',
          description:
            'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar, building custom web apps, ERP/CRM platforms, and AI automation.',
          isPartOf: { '@id': 'https://duokarma.in/#website' },
          about: { '@id': 'https://duokarma.in/#organization' },
        },
        {
          '@type': 'Service',
          '@id': 'https://duokarma.in/#service-custom-software',
          name: 'Custom Software & Web Application Development',
          serviceType: 'Software Engineering',
          provider: { '@id': 'https://duokarma.in/#organization' },
          areaServed: ['India', 'Worldwide'],
          description:
            'Full-stack websites, progressive web apps, and custom business software tailored to operational requirements.',
        },
        {
          '@type': 'Service',
          '@id': 'https://duokarma.in/#service-erp-crm',
          name: 'Custom ERP, CRM & Admin Portals',
          serviceType: 'Enterprise Resource Planning & CRM',
          provider: { '@id': 'https://duokarma.in/#organization' },
          areaServed: ['India', 'Worldwide'],
          description:
            'Role-based dashboards, multi-branch operations consoles, GST billing, inventory control, and sales pipelines.',
        },
        {
          '@type': 'Service',
          '@id': 'https://duokarma.in/#service-ai-automation',
          name: 'AI Business Assistants & Workflow Automation',
          serviceType: 'Artificial Intelligence Solutions',
          provider: { '@id': 'https://duokarma.in/#organization' },
          areaServed: ['India', 'Worldwide'],
          description:
            'Grounded AI assistants, automated lead qualification, scheduling integrations, and backend workflow automation.',
        },
        {
          '@type': 'FAQPage',
          '@id': 'https://duokarma.in/#faq',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Who are the co-founders of DuoKarma?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'DuoKarma is co-founded by Moiz Dheela and Hatim Suttar in Gandhinagar, Gujarat, India.',
              },
            },
            {
              '@type': 'Question',
              name: 'What does DuoKarma build?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'DuoKarma engineers custom software, web applications, business management systems, ERP and CRM platforms, role-based admin dashboards, and AI workflow automation for growing businesses.',
              },
            },
            {
              '@type': 'Question',
              name: 'Where is DuoKarma located and who does it serve?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'DuoKarma is based in Gandhinagar, Gujarat, India and delivers software engineering and AI solutions for businesses in India and worldwide.',
              },
            },
          ],
        },
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'DuoKarma — Software Engineering & AI Agency | Custom Software, ERP/CRM & AI Solutions',
    description:
      'DuoKarma is a software engineering and AI agency in Gandhinagar, Gujarat, India, co-founded by Moiz Dheela and Hatim Suttar, building custom web apps, ERP/CRM platforms, and AI automation.',
    canonicalPath: '/',
    robots: 'index, follow',
    jsonLd: landingJsonLd,
  });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdMounted, setCmdMounted] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntro());
  const [hasFinePointer, setHasFinePointer] = useState<boolean>(() => getInitialFinePointer());
  const { setLoadingBlocked } = useConsent();

  useEffect(() => {
    setLoadingBlocked(showIntro);
    return () => setLoadingBlocked(false);
  }, [showIntro, setLoadingBlocked]);

  const handleIntroComplete = useCallback(() => {
    introPlayedInSession = true;
    document.body.style.overflow = '';
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionMq.matches) {
      handleIntroComplete();
      return;
    }
    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        handleIntroComplete();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleIntroComplete();
      }
    };
    motionMq.addEventListener('change', onMotionChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      motionMq.removeEventListener('change', onMotionChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showIntro, handleIntroComplete]);

  // ── Mouse-light tracking — only on desktop ──────────────────────────────────
  // Using useMotionValue + useSpring instead of useState+rAF eliminates full
  // React re-renders on every animation frame. The gradient <motion.div> reads
  // the motion values directly — zero React re-renders while the cursor moves.
  const rawX = useMotionValue(-999);
  const rawY = useMotionValue(-999);
  const smoothX = useSpring(rawX, { stiffness: 60, damping: 20, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 60, damping: 20, mass: 0.5 });

  // Builds the gradient string reactively from motion values — no setState needed
  const background = useMotionTemplate`radial-gradient(500px circle at ${smoothX}px ${smoothY}px, rgba(170,180,194,0.04) 0%, transparent 70%)`;

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setHasFinePointer((prev) => (prev ? prev : true));
        rawX.set(e.clientX);
        rawY.set(e.clientY);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!hasFinePointer) return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [hasFinePointer, rawX, rawY]);

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // ⌘K / Ctrl+K — mount CommandPalette on first use
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdMounted(true);
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <main
      style={{
        background: '#F6F2E9',
        minHeight: '100vh',
        position: 'relative',
        overflowX: 'clip',
      }}
    >
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        ::selection { background: ${COLORS.accent}; color: ${COLORS.bg}; }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      {/* Noise texture overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '180px',
          opacity: 0.022,
        }}
      />

      {/* Soft page vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, transparent 55%, rgba(17,19,24,0.28) 100%)',
        }}
      />

      {/* Mouse light — fine-pointer / mouse active, zero re-renders via motion values */}
      {hasFinePointer && (
        <motion.div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 2,
            background,
          }}
        />
      )}

      <Nav introActive={showIntro} />

      {showIntro && (
        <IntroErrorBoundary onError={handleIntroComplete}>
          <Suspense
            fallback={
              <div
                id="dk-silk-intro"
                className="fixed inset-0 z-[9999]"
                style={{ backgroundColor: '#0c0c0e' }}
                aria-hidden="true"
              />
            }
          >
            <SilkCurtainIntro onComplete={handleIntroComplete} />
          </Suspense>
        </IntroErrorBoundary>
      )}

      {/* CommandPalette — mounted lazily on first Ctrl+K */}
      {cmdMounted && (
        <Suspense fallback={null}>
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
        </Suspense>
      )}

      <Hero />

      <MagazineSection />
      <Stats />
      <WhatWeBuild />
      <Suspense fallback={<SectionSkeleton height={520} />}>
        <Process />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={480} />}>
        <About />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={560} />}>
        <Founders />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={500} />}>
        <GlobalPresence />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={340} />}>
        <FreelancerCollaboration />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={220} />}>
        <ContactSection />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={120} />}>
        <FooterBar />
      </Suspense>
      <Suspense fallback={null}>
        <NexusWidget onSendMessage={sendNexusMessage} />
      </Suspense>
      {RenderDiagnosticsOverlay && (
        <Suspense fallback={null}>
          <RenderDiagnosticsOverlay />
        </Suspense>
      )}
    </main>
  );
}
