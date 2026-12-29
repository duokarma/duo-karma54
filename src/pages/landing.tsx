import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useMotionValue, useSpring, useMotionTemplate, m as motion } from 'framer-motion';
import { Nav } from '@/components/landing/Nav';
import { Hero } from '@/components/landing/Hero';
import { Stats } from '@/components/landing/Stats';
import { WhatWeBuild } from '@/components/landing/WhatWeBuild';
import { MagazineSection } from '@/components/landing/MagazineSection';
import { About } from '@/components/landing/About';
import { Founders } from '@/components/landing/Founders';
import { ContactSection, FooterBar } from '@/components/landing/Footer';
import { COLORS } from '@/components/landing/ui/theme';
import { useConsent } from '@/hooks/use-consent';
import { buildServiceEntities } from '@/data/duo-facts';
import { useSeoMeta } from '@/lib/seo';
import { sendNexusMessage } from '@/lib/nexus-chat';
import { trackSeoEvent } from '@/lib/analytics';
import { SilkCurtainIntro } from '@/components/landing/SilkCurtainIntro';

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

// Lazy load heavy visual-only below-the-fold sections while keeping core SEO sections (About, Founders, Contact, FooterBar) eager
const GlobalPresence = React.lazy(() => import('@/components/landing/GlobalPresence').then((m) => ({ default: m.GlobalPresence })));
const Process = React.lazy(() => import('@/components/landing/Process').then((m) => ({ default: m.Process })));
const FreelancerCollaboration = React.lazy(() => import('@/components/landing/FreelancerCollaboration').then((m) => ({ default: m.FreelancerCollaboration })));
const NexusWidget = React.lazy(() => import('@/components/nexus/NexusWidget').then((m) => ({ default: m.NexusWidget })));

// CommandPalette is keyboard-only — defer mount until first Ctrl+K
const CommandPalette = React.lazy(() =>
  import('@/components/landing/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);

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
          name: 'DuoKarma | Custom Software, SaaS & AI Engineering',
          description:
            'DuoKarma is an independent software engineering and technology company based in Gandhinagar, Gujarat, India, building custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, and AI-powered automation.',
          isPartOf: { '@id': 'https://duokarma.in/#website' },
          about: { '@id': 'https://duokarma.in/#organization' },
        },
        ...buildServiceEntities(),
      ],
    }),
    []
  );

  useSeoMeta({
    title: 'DuoKarma | Custom Software, SaaS & AI Engineering',
    description:
      'DuoKarma is an independent software engineering and technology company based in Gandhinagar, Gujarat, India, building custom software, SaaS platforms, web and mobile apps, ERP/CRM systems, and AI-powered automation.',
    canonicalPath: '/',
    robots: 'index, follow',
    jsonLd: landingJsonLd,
  });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdMounted, setCmdMounted] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntro());
  const [heroNavHidden, setHeroNavHidden] = useState<boolean>(true);
  const [hasFinePointer, setHasFinePointer] = useState<boolean>(() => getInitialFinePointer());
  const nexusStartedRef = useRef(false);
  const handleTrackedNexusMessage = useCallback(
    (text: string, history: Parameters<typeof sendNexusMessage>[1]) => {
      if (!nexusStartedRef.current) {
        nexusStartedRef.current = true;
        trackSeoEvent('form_start', { form_name: 'nexus_ai_assistant' });
      }
      return sendNexusMessage(text, history);
    },
    []
  );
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

  useEffect(() => {
    const syncTopNav = () => {
      const heroEl = document.getElementById('home');
      const heroHeight = heroEl?.offsetHeight || window.innerHeight || 720;
      setHeroNavHidden(window.scrollY < heroHeight * 0.72);
    };
    syncTopNav();
    window.addEventListener('scroll', syncTopNav, { passive: true });
    window.addEventListener('resize', syncTopNav, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncTopNav);
      window.removeEventListener('resize', syncTopNav);
    };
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

      <div
        aria-hidden={heroNavHidden}
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
          heroNavHidden
            ? 'opacity-0 pointer-events-none -translate-y-2'
            : 'opacity-100 pointer-events-auto translate-y-0'
        }`}
      >
        <Nav introActive={showIntro} />
      </div>

      {showIntro && (
        <IntroErrorBoundary onError={handleIntroComplete}>
          <SilkCurtainIntro onComplete={handleIntroComplete} />
        </IntroErrorBoundary>
      )}

      {/* CommandPalette — mounted lazily on first Ctrl+K */}
      {cmdMounted && (
        <Suspense fallback={null}>
          <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
        </Suspense>
      )}

      <Hero introActive={showIntro} />

      <MagazineSection />
      <Stats />
      <WhatWeBuild />
      <Suspense fallback={<SectionSkeleton height={520} />}>
        <Process />
      </Suspense>
      <About />
      <Founders />
      <Suspense fallback={<SectionSkeleton height={500} />}>
        <GlobalPresence />
      </Suspense>
      <Suspense fallback={<SectionSkeleton height={340} />}>
        <FreelancerCollaboration />
      </Suspense>
      <ContactSection />
      <FooterBar />
      <Suspense fallback={null}>
        <NexusWidget onSendMessage={handleTrackedNexusMessage} />
      </Suspense>
    </main>
  );
}
