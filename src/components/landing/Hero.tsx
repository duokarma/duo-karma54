import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { DkMonogram } from '@/components/shared/DkMonogram';
import { trackSeoEvent } from '@/lib/analytics';

export interface HeroProps {
  /** When true, holds the particle fly-in until the intro curtain finishes */
  introActive?: boolean;
}

const FALLBACK_LOGO_SRC =
  'data:image/png;base64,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';

interface NavTarget {
  label: string;
  href: string;
  sectionId: string | null;
  route?: string;
}

const NAV_ITEMS: NavTarget[] = [
  { label: 'Home', href: '#home', sectionId: null },
  { label: 'Portfolio', href: '#folio', sectionId: 'folio' },
  { label: 'Products', href: '#work', sectionId: 'work' },
  { label: 'Process', href: '#process', sectionId: 'process' },
  { label: 'About', href: '#about', sectionId: 'about' },
  { label: 'Careers', href: '#collaborate', sectionId: 'collaborate' },
  { label: 'Contact', href: '/contact', sectionId: null, route: '/contact' },
];

const HERO_STYLES = `
.dk-hero {
  --u: min(calc(100vw / 1672), calc(100svh / 941));
  --x: calc((100vw - 1672 * var(--u)) / 2);
  --gold: #cfb389;
  --ivory: #d9cfc0;
  --cy: 48%;
  --cx: 53%;
  position: relative;
  width: 100%;
  height: 100svh;
  min-height: 420px;
  overflow: hidden;
  background: #060504;
  color: var(--ivory);
  font: 400 calc(16 * var(--u))/1 'Figtree', system-ui, sans-serif;
  isolation: isolate;
  touch-action: manipulation;
}
.dk-hero, .dk-hero * {
  font-family: inherit;
}
.dk-hero *, .dk-hero *::before, .dk-hero *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.dk-hero a {
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
.dk-hero button {
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}
.dk-hero a:focus-visible,
.dk-hero button:focus-visible {
  outline: 1px solid var(--gold);
  outline-offset: 4px;
}
.dk-hero-stage {
  position: absolute;
  inset: 0;
}
.dk-hero-amb,
.dk-hero-vig,
.dk-hero-canvas {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.dk-hero-amb {
  inset: -4%;
  will-change: transform;
  background:
    radial-gradient(ellipse 20% 30% at var(--cx) var(--cy), rgba(168, 134, 92, 0.28), transparent 100%),
    radial-gradient(ellipse 24% 24% at calc(var(--cx) - 7%) calc(var(--cy) - 6%), rgba(141, 114, 80, 0.11), transparent 100%),
    radial-gradient(ellipse 28% 22% at calc(var(--cx) + 8%) calc(var(--cy) + 12%), rgba(196, 158, 108, 0.13), transparent 100%),
    radial-gradient(ellipse 46% 52% at var(--cx) var(--cy), rgba(141, 114, 80, 0.08), transparent 100%),
    radial-gradient(ellipse 28% 6% at 50% 82%, rgba(196, 158, 108, 0.28), transparent 100%),
    radial-gradient(ellipse 62% 14% at 50% 85%, rgba(141, 114, 80, 0.14), transparent 100%),
    #060504;
}
.dk-hero-vig {
  background: radial-gradient(ellipse 80% 84% at 52% 48%, transparent 40%, rgba(6, 5, 4, 0.84) 100%);
}
.dk-hero-canvas {
  width: 100%;
  height: 100%;
  display: block;
  z-index: 1;
}
.dk-hero-fallback {
  position: absolute;
  left: 36%;
  top: 28%;
  width: 30%;
  height: 36%;
  filter: drop-shadow(0 0 24px #a8917055);
  display: none;
  z-index: 1;
  pointer-events: none;
}
.dk-hero-fallback svg {
  width: 100%;
  height: 100%;
  display: block;
}
.dk-hero.is-fallback .dk-hero-fallback {
  display: block;
}
.dk-hero-header {
  position: absolute;
  inset: 0 0 auto;
  height: calc(106 * var(--u));
  z-index: 3;
}
.dk-hero-brand,
.dk-hero-nav,
.dk-hero-talk {
  position: absolute;
  display: flex;
  align-items: center;
  top: calc(28 * var(--u));
  height: calc(49 * var(--u));
}
.dk-hero-brand {
  left: calc(73 * var(--u));
  gap: calc(19 * var(--u));
  color: var(--gold);
  font: 400 calc(31.5 * var(--u))/1 'Libre Caslon Display', serif;
}
.dk-hero-brand svg {
  width: calc(39 * var(--u));
  height: calc(33 * var(--u));
  flex-shrink: 0;
}
.dk-hero-brand span {
  color: var(--ivory);
}
.dk-hero-nav {
  left: calc(var(--x) + 530 * var(--u));
  width: calc(690 * var(--u));
  border: 1px solid #cfb38926;
  border-radius: 99px;
  background: #0a080666;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  justify-content: space-between;
  padding: 0 calc(28 * var(--u)) 0 calc(38 * var(--u));
}
.dk-hero-nav a {
  position: relative;
  color: #9b9286;
  line-height: calc(47 * var(--u));
  transition: color 0.35s;
  white-space: nowrap;
}
.dk-hero-nav a:hover,
.dk-hero-nav a[aria-current='page'] {
  color: #f3ebdd;
}
.dk-hero-nav a[aria-current='page']::before {
  content: '';
  position: absolute;
  left: calc(-15 * var(--u));
  top: 50%;
  width: calc(6 * var(--u));
  height: calc(6 * var(--u));
  margin-top: calc(-3 * var(--u));
  border-radius: 50%;
  background: #ffe5bb;
  box-shadow: 0 0 8px #ffd99a;
}
.dk-hero-nav a[aria-current='page']::after {
  content: '';
  position: absolute;
  inset: auto calc(-2 * var(--u)) 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #ffe1b0, transparent);
  box-shadow: 0 0 8px #ffd99a;
}
.dk-hero-talk {
  right: calc(72 * var(--u));
  width: calc(154 * var(--u));
  justify-content: center;
  gap: calc(11 * var(--u));
  border: 1px solid #cfb38966;
  border-radius: 99px;
  transition: box-shadow 0.4s, border-color 0.4s;
  white-space: nowrap;
}
.dk-hero-talk i {
  width: calc(6 * var(--u));
  height: calc(6 * var(--u));
  border-radius: 50%;
  background: #ffe5bb;
  box-shadow: 0 0 8px #ffd99a;
}
.dk-hero-talk:hover {
  border-color: var(--gold);
  box-shadow: 0 0 22px #cfb38944, inset 0 0 14px #cfb38922;
}
.dk-hero-arrow {
  width: calc(16 * var(--u));
  height: calc(16 * var(--u));
  margin-left: calc(5 * var(--u));
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  flex-shrink: 0;
}
.dk-hero a:hover > .dk-hero-arrow {
  transform: translate(calc(5 * var(--u)));
}
.dk-hero-burger {
  display: none;
}
.dk-hero-copy {
  position: absolute;
  left: calc(89 * var(--u));
  top: calc(50% - 184 * var(--u));
  z-index: 2;
}
.dk-hero-eyebrow {
  font-size: calc(14.5 * var(--u));
  letter-spacing: 0.38em;
  text-transform: uppercase;
  color: #8c7e69;
  line-height: calc(20 * var(--u));
}
.dk-hero-copy h1 {
  font: 400 calc(114 * var(--u))/1 'Libre Caslon Display', serif;
  letter-spacing: -0.012em;
  margin: calc(2 * var(--u)) 0 0 calc(-5 * var(--u));
  white-space: nowrap;
  background: linear-gradient(170deg, #e6ddce 30%, #a99d8b);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.dk-hero-lede {
  font-weight: 300;
  font-size: calc(21.5 * var(--u));
  line-height: calc(35 * var(--u));
  color: #9d9588;
  margin-top: calc(10 * var(--u)) !important;
}
.dk-hero-lede em {
  font-style: normal;
  color: #c5a06c;
}
.dk-hero-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: calc(12 * var(--u));
  width: calc(203 * var(--u));
  height: calc(51 * var(--u));
  margin-top: calc(60 * var(--u)) !important;
  border: 1px solid #cfb38977;
  border-radius: 99px;
  font-size: calc(16.5 * var(--u));
  box-shadow: calc(5 * var(--u)) calc(5 * var(--u)) calc(16 * var(--u)) calc(-7 * var(--u)) #ffcf8a;
  transition: box-shadow 0.4s, border-color 0.4s, background 0.4s;
  white-space: nowrap;
}
.dk-hero-cta:hover {
  background: #cfb38912;
  border-color: #ecd3a8;
  box-shadow: 0 0 calc(30 * var(--u)) #ffcf8a44;
}
.dk-hero-side {
  position: absolute;
  right: calc(60 * var(--u));
  width: calc(58 * var(--u));
  white-space: nowrap;
  top: calc(50% - 165 * var(--u));
  z-index: 2;
  font-size: calc(15 * var(--u));
}
.dk-hero-side::before {
  content: '';
  position: absolute;
  left: calc(-17 * var(--u));
  top: calc(-3 * var(--u));
  bottom: calc(-9 * var(--u));
  width: 1px;
  background: #cfb38926;
}
.dk-hero-side a {
  display: block;
  position: relative;
  height: calc(47 * var(--u));
  line-height: calc(27 * var(--u));
  color: #706a61;
  transition: color 0.35s, transform 0.35s;
}
.dk-hero-side a:hover {
  color: var(--ivory);
  transform: translate(calc(3 * var(--u)));
}
.dk-hero-side i {
  position: absolute;
  left: calc(-19.5 * var(--u));
  top: calc(11 * var(--u));
  width: calc(5 * var(--u));
  height: calc(5 * var(--u));
  border-radius: 50%;
  background: #4a433a;
}
.dk-hero-side a[aria-current='page'] {
  color: #f3ebdd;
}
.dk-hero-side a[aria-current='page'] i {
  left: calc(-21 * var(--u));
  top: calc(9.5 * var(--u));
  width: calc(8 * var(--u));
  height: calc(8 * var(--u));
  background: #ffe9c6;
  box-shadow: 0 0 10px 2px #ffd99a88;
}
.dk-hero-tagline {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(96 * var(--u));
  display: flex;
  justify-content: center;
  pointer-events: none;
  z-index: 2;
}
.dk-hero-tagline span {
  display: flex;
  align-items: center;
  gap: calc(22 * var(--u));
  font: 500 calc(18 * var(--u))/1.2 'Cormorant Garamond', serif;
  letter-spacing: 0.17em;
  color: #b3a794;
}
.dk-hero-tagline span::before,
.dk-hero-tagline span::after {
  content: '';
  width: calc(99 * var(--u));
  height: 1px;
  background: #cfb38955;
}
.dk-hero-trust {
  position: absolute;
  left: calc(72 * var(--u));
  bottom: calc(58 * var(--u));
  display: flex;
  align-items: center;
  gap: calc(14 * var(--u));
  font-size: calc(12.5 * var(--u));
  color: #706a61;
  z-index: 2;
}
.dk-hero-avatars {
  display: flex;
  padding: calc(5 * var(--u));
  border: 1px solid #cfb3891c;
  border-radius: 99px;
}
.dk-hero-avatars i {
  width: calc(34 * var(--u));
  height: calc(34 * var(--u));
  border-radius: 50%;
  border: 1px solid #d9cfc0aa;
  background:
    radial-gradient(circle at 50% 36%, #b7a48c 0 19%, transparent 21%),
    radial-gradient(ellipse at 50% 92%, #7a6a57 0 40%, transparent 42%),
    #2a241d;
}
.dk-hero-avatars i + i {
  margin-left: calc(-9 * var(--u));
}
.dk-hero-down-wrap {
  position: absolute;
  right: calc(72 * var(--u));
  bottom: calc(59 * var(--u));
  z-index: 2;
}
.dk-hero-down {
  display: grid;
  place-items: center;
  width: calc(49 * var(--u));
  height: calc(49 * var(--u));
  border: 1px solid #cfb38966 !important;
  border-radius: 50%;
  box-shadow: 0 0 14px #cfb38922;
  position: relative;
  transition: border-color 0.35s, box-shadow 0.35s, background 0.35s;
}
.dk-hero-down:hover {
  border-color: var(--gold) !important;
  background: #cfb38912;
  box-shadow: 0 0 22px #cfb38944;
}
.dk-hero-down::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 50%;
  width: 3px;
  height: 3px;
  margin-left: -1.5px;
  border-radius: 50%;
  background: #ffe5bb;
  box-shadow: 0 0 8px 2px #ffd99a;
}
.dk-hero-down svg {
  width: calc(17 * var(--u));
  height: calc(17 * var(--u));
  animation: dk-hero-bob 2.2s ease-in-out infinite;
}
.dk-hero-scroll-label {
  position: absolute;
  left: calc(17 * var(--u));
  top: calc(50% - 280 * var(--u));
  width: calc(18 * var(--u));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(14 * var(--u));
  z-index: 2;
  pointer-events: none;
}
.dk-hero-scroll-label b {
  width: 1px;
  height: calc(193 * var(--u));
  background: linear-gradient(transparent, #cfb38950);
}
.dk-hero-scroll-label b.short {
  height: calc(14 * var(--u));
  margin-block: calc(-9 * var(--u));
}
.dk-hero-scroll-label span {
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: calc(10.5 * var(--u));
  font-weight: 500;
  letter-spacing: 0.4em;
  color: #a39884;
}
.dk-hero-scroll-label i {
  width: calc(18 * var(--u));
  height: calc(30 * var(--u));
  border: 1px solid #cfb38966;
  border-radius: 99px;
  position: relative;
}
.dk-hero-scroll-label i::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 22%;
  width: 2px;
  height: 4px;
  margin-left: -1px;
  background: var(--gold);
  animation: dk-hero-bob 2.2s ease-in-out infinite;
}
@keyframes dk-hero-bob {
  50% { transform: translateY(3px); }
}

.dk-hero.is-mobile {
  --u: 1px;
  min-height: 560px;
}
.dk-hero.is-mobile .dk-hero-header {
  height: 72px;
}
.dk-hero.is-mobile .dk-hero-brand {
  left: 20px;
  top: 14px;
  height: 44px;
  gap: 10px;
  font-size: 23px;
}
.dk-hero.is-mobile .dk-hero-brand svg {
  width: 28px;
  height: 24px;
}
.dk-hero.is-mobile .dk-hero-talk {
  right: 72px;
  top: 16px;
  height: 40px;
  width: 112px;
  gap: 7px;
  font-size: 13px;
}
.dk-hero.is-mobile .dk-hero-burger {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  position: absolute;
  right: 16px;
  top: 14px;
  width: 44px;
  height: 44px;
  border: 0;
}
.dk-hero-burger span {
  width: 20px;
  height: 1px;
  background: var(--ivory);
  display: block;
}
.dk-hero.is-mobile .dk-hero-nav {
  display: none;
}
.dk-hero.is-mobile .dk-hero-nav.open {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  left: auto;
  right: 16px;
  top: 66px;
  width: 200px;
  height: auto;
  padding: 10px 30px;
  border-radius: 14px;
  background: #0c0a08f5;
}
.dk-hero.is-mobile .dk-hero-nav.open a {
  line-height: 44px;
  font-size: 15px;
}
.dk-hero.is-mobile .dk-hero-side,
.dk-hero.is-mobile .dk-hero-scroll-label,
.dk-hero.is-mobile .dk-hero-trust,
.dk-hero.is-mobile .dk-hero-tagline,
.dk-hero.is-mobile .dk-hero-down-wrap {
  display: none;
}
.dk-hero.is-mobile .dk-hero-copy {
  left: 24px;
  right: 24px;
  top: auto;
  bottom: max(36px, env(safe-area-inset-bottom));
  text-align: center;
}
.dk-hero.is-mobile .dk-hero-eyebrow {
  font-size: 11px;
}
.dk-hero.is-mobile .dk-hero-copy h1 {
  font-size: min(17vw, 76px);
  margin: 12px 0 0;
}
.dk-hero.is-mobile .dk-hero-lede {
  font-size: 16px;
  line-height: 26px;
  margin-top: 10px !important;
}
.dk-hero.is-mobile .dk-hero-cta {
  width: 210px;
  height: 50px;
  font-size: 15px;
  margin-top: 24px !important;
  gap: 10px;
}
.dk-hero.is-mobile .dk-hero-arrow {
  width: 15px;
  height: 15px;
}
.dk-hero.is-mobile .dk-hero-fallback {
  left: 24%;
  top: 20%;
  width: 52%;
  height: 30%;
}

@media (prefers-reduced-motion: reduce) {
  .dk-hero *,
  .dk-hero *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

/** Repair any non-finite buffer attributes and invalid bounds before WebGL upload */
function sanitizeBufferGeometry(geometry: THREE.BufferGeometry, name: string): THREE.BufferGeometry {
  for (const [key, attribute] of Object.entries(geometry.attributes)) {
    const values = attribute.array as Float32Array;
    let repaired = 0;
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i])) {
        values[i] = 0;
        repaired++;
      }
    }
    if (repaired > 0) {
      attribute.needsUpdate = true;
      console.warn(`Hero ${name}: repaired ${repaired} invalid ${key} coordinates`);
    }
  }
  const position = geometry.getAttribute('position');
  if (position && position.count > 0) {
    geometry.computeBoundingSphere();
    if (!geometry.boundingSphere || !Number.isFinite(geometry.boundingSphere.radius)) {
      const arr = position.array as Float32Array;
      for (let i = 0; i < arr.length; i++) {
        if (!Number.isFinite(arr[i])) arr[i] = 0;
      }
      position.needsUpdate = true;
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
    }
  }
  return geometry;
}

function HeroArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M2.5 8h11M9.5 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const Hero = React.memo(function Hero({ introActive = false }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const ambRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const [particlesReady, setParticlesReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 760 : false
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollCleanupRef = useRef<(() => void) | null>(null);
  const introActiveRef = useRef(introActive);
  const bornRef = useRef<number | null>(introActive ? null : performance.now());

  useEffect(() => {
    introActiveRef.current = introActive;
    if (!introActive && bornRef.current === null) {
      bornRef.current = performance.now();
    }
  }, [introActive]);

  useEffect(() => {
    const syncViewport = () => {
      const mobile = window.innerWidth <= 760;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    };
    syncViewport();
    window.addEventListener('resize', syncViewport, { passive: true });
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  useEffect(() => {
    return () => {
      scrollCleanupRef.current?.();
      scrollCleanupRef.current = null;
    };
  }, []);

  const scrollToTarget = useCallback((sectionId: string | null) => {
    setMenuOpen(false);
    scrollCleanupRef.current?.();
    scrollCleanupRef.current = null;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    if (
      sectionId === 'folio' ||
      sectionId === 'work' ||
      sectionId === 'process' ||
      sectionId === 'about' ||
      sectionId === 'collaborate'
    ) {
      void import('@/components/folio/SelectedWorkShowcase');
    }
    if (sectionId === 'process' || sectionId === 'about' || sectionId === 'collaborate') {
      void import('@/components/landing/Process');
    }
    if (sectionId === 'collaborate') {
      void import('@/components/landing/GlobalPresence');
      void import('@/components/landing/FreelancerCollaboration');
    }

    let cancelled = false;
    let pollTimer = 0;
    let settleTimer = 0;
    let stopTimer = 0;
    let ro: ResizeObserver | null = null;
    let lastTargetY = -1;

    const cleanup = () => {
      cancelled = true;
      window.clearTimeout(pollTimer);
      window.clearInterval(settleTimer);
      window.clearTimeout(stopTimer);
      ro?.disconnect();
      ro = null;
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      window.removeEventListener('keydown', onKeyInterrupt);
    };

    const onKeyInterrupt = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        cleanup();
      }
    };

    scrollCleanupRef.current = cleanup;
    window.addEventListener('wheel', cleanup, { passive: true });
    window.addEventListener('touchstart', cleanup, { passive: true });
    window.addEventListener('keydown', onKeyInterrupt);

    const syncToTarget = (force = false) => {
      if (cancelled) return false;
      const el = document.getElementById(sectionId);
      if (!el) return false;
      const nextY = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
      if (force || lastTargetY < 0 || Math.abs(nextY - lastTargetY) > 40) {
        lastTargetY = nextY;
        window.scrollTo({ top: nextY, behavior });
      }
      return true;
    };

    const startSettleTracking = () => {
      if (cancelled) return;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          syncToTarget(false);
        });
        ro.observe(document.body);
      }
      settleTimer = window.setInterval(() => {
        if (cancelled) return;
        const el = document.getElementById(sectionId);
        if (!el) return;
        const currentY = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
        if (Math.abs(currentY - lastTargetY) > 40) {
          lastTargetY = currentY;
          window.scrollTo({ top: currentY, behavior });
        }
      }, 220);
      stopTimer = window.setTimeout(cleanup, 3200);
    };

    const waitForElement = (retries = 40) => {
      if (cancelled) return;
      if (syncToTarget(true)) {
        startSettleTracking();
      } else if (retries > 0) {
        pollTimer = window.setTimeout(() => waitForElement(retries - 1), 100);
      } else {
        cleanup();
      }
    };

    waitForElement();
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const amb = ambRef.current;
    const canvas = canvasRef.current;
    const headerEl = headerRef.current;
    const copyEl = copyRef.current;
    if (!hero || !amb || !canvas || !headerEl || !copyEl) return;

    let disposed = false;
    let resizeTimer = 0;
    let intersectionObserver: IntersectionObserver | null = null;
    let inViewport = true;

    let renderer: THREE.WebGLRenderer | null = null;
    let geo: THREE.BufferGeometry | null = null;
    let dgeo: THREE.BufferGeometry | null = null;
    let rgeo: THREE.BufferGeometry | null = null;
    let bgeo: THREE.BufferGeometry | null = null;
    let trailGeo: THREE.BufferGeometry | null = null;
    let mat: THREE.ShaderMaterial | null = null;
    let rmat: THREE.ShaderMaterial | null = null;
    let bmat: THREE.ShaderMaterial | null = null;
    let trailMat: THREE.ShaderMaterial | null = null;

    const cleanupFns: Array<() => void> = [];

    const activateFallback = (err?: unknown) => {
      if (err) {
        console.error('DuoKarma hero WebGL initialization error:', err);
      }
      if (!disposed) {
        setParticlesReady(false);
        setWebglFallback(true);
      }
    };

    (async () => {
      try {
        const testGl =
          canvas.getContext('webgl2', { alpha: true }) ||
          canvas.getContext('webgl', { alpha: true }) ||
          canvas.getContext('experimental-webgl', { alpha: true });
        if (!testGl) {
          activateFallback();
          return;
        }

        const maskImg = new Image();
        maskImg.src = FALLBACK_LOGO_SRC;
        await maskImg.decode();
        if (disposed) return;

        const W = maskImg.naturalWidth;
        const H = maskImg.naturalHeight;
        if (!W || !H) {
          throw new Error('DuoKarma logo mask dimensions are invalid');
        }

        const offscreen = document.createElement('canvas');
        offscreen.width = W;
        offscreen.height = H;
        const g = offscreen.getContext('2d', { willReadFrequently: true });
        if (!g) throw new Error('2D mask context unavailable');
        g.drawImage(maskImg, 0, 0);
        const px = g.getImageData(0, 0, W, H).data;

        const d = new Float32Array(W * H);
        for (let i = 0; i < W * H; i++) d[i] = px[i * 4] > 128 ? 1e4 : 0;
        for (let y = 1; y < H - 1; y++) {
          for (let x = 1; x < W - 1; x++) {
            const i = y * W + x;
            d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.41, d[i - W + 1] + 1.41);
          }
        }
        for (let y = H - 2; y > 0; y--) {
          for (let x = W - 2; x > 0; x--) {
            const i = y * W + x;
            d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.41, d[i + W - 1] + 1.41);
          }
        }

        const inside: number[] = [];
        const edge: number[] = [];
        for (let i = 0; i < W * H; i++) {
          if (d[i] > 0 && Number.isFinite(d[i])) {
            inside.push(i);
            if (d[i] <= 2.5) edge.push(i);
          }
        }
        if (!inside.length) {
          throw new Error('DuoKarma logo mask is empty');
        }
        if (!edge.length) edge.push(...inside);

        const R = 26;
        let hm = new Float32Array(W * H);
        for (const i of inside) {
          const r = Math.min(d[i], R) / R;
          hm[i] = Math.sqrt(Math.max(0, 1 - (1 - r) * (1 - r)));
        }
        for (let pass = 0; pass < 3; pass++) {
          const horiz = new Float32Array(W * H);
          for (let y = 0; y < H; y++) {
            const row = y * W;
            for (let x = 3; x < W - 3; x++) {
              horiz[row + x] =
                (hm[row + x - 3] +
                  hm[row + x - 2] +
                  hm[row + x - 1] +
                  hm[row + x] +
                  hm[row + x + 1] +
                  hm[row + x + 2] +
                  hm[row + x + 3]) /
                7;
            }
          }
          const n = new Float32Array(W * H);
          for (let y = 3; y < H - 3; y++) {
            for (let x = 3; x < W - 3; x++) {
              n[y * W + x] =
                (horiz[(y - 3) * W + x] +
                  horiz[(y - 2) * W + x] +
                  horiz[(y - 1) * W + x] +
                  horiz[y * W + x] +
                  horiz[(y + 1) * W + x] +
                  horiz[(y + 2) * W + x] +
                  horiz[(y + 3) * W + x]) /
                7;
            }
          }
          hm = n;
        }

        const shuffle = (a: number[]) => {
          for (let i = a.length - 1; i > 0; i--) {
            const j = (Math.random() * (i + 1)) | 0;
            const t = a[i];
            a[i] = a[j];
            a[j] = t;
          }
        };
        shuffle(inside);
        shuffle(edge);
        let ni = 0;
        let ne = 0;

        const initialWidth = hero.clientWidth || window.innerWidth;
        const small = initialWidth <= 760;
        const N = small ? 38000 : initialWidth < 1100 ? 70000 : 130000;
        const DUST = small ? 110 : 300;
        const T = N + DUST;

        const pos = new Float32Array(T * 3);
        const start = new Float32Array(T * 3);
        const seed = new Float32Array(T);
        const kind = new Float32Array(T);
        const nrm = new Float32Array(T * 3);
        const rnd = Math.random;
        const S = 4.4 / W;

        for (let n = 0; n < T; n++) {
          let x = 0;
          let y = 0;
          let z = 0;
          let k = 0;
          let nx = 0;
          let ny = 0;
          let nz = 1;

          if (n < N) {
            const rim = rnd() < 0.14;
            const i = rim ? edge[ne++ % edge.length] : inside[ni++ % inside.length];
            const front = rnd() < 0.8;
            const pxX = i % W;
            const pxY = (i / W) | 0;
            const h = hm[i] * 0.34;

            x = (pxX + rnd() - 0.5 - W / 2) * S;
            y = -(pxY + rnd() - 0.5 - H / 2) * S;
            z = rim ? (rnd() - 0.5) * h * 1.6 : (front ? h : -h) + (rnd() - 0.5) * 0.008;

            const xL = Math.max(0, pxX - 3);
            const xR = Math.min(W - 1, pxX + 3);
            const yU = Math.max(0, pxY - 3);
            const yD = Math.min(H - 1, pxY + 3);
            const gx = hm[pxY * W + xR] - hm[pxY * W + xL];
            const gy = hm[yD * W + pxX] - hm[yU * W + pxX];
            const sl = 0.34 / (6 * S);
            nx = -gx * sl;
            ny = gy * sl;
            nz = front || rim ? 1 : -1;
            if (rim) {
              nx *= 1.6;
              ny *= 1.6;
              nz = 0.45;
            }
            const nl = Math.hypot(nx, ny, nz);
            if (nl > 1e-6 && Number.isFinite(nl)) {
              nx /= nl;
              ny /= nl;
              nz /= nl;
            } else {
              nx = 0;
              ny = 0;
              nz = 1;
            }
            k = rim ? 1 : 0;
          } else {
            x = (rnd() - 0.5) * 14;
            y = (rnd() - 0.5) * 9;
            z = (rnd() - 0.5) * 5 - 1;
            k = 2;
          }

          pos[n * 3] = x;
          pos[n * 3 + 1] = y;
          pos[n * 3 + 2] = z;
          start[n * 3] = x * 2.4 + (rnd() - 0.5) * 5;
          start[n * 3 + 1] = y * 2.4 + (rnd() - 0.5) * 5;
          start[n * 3 + 2] = (rnd() - 0.5) * 8;
          seed[n] = rnd();
          kind[n] = k;
          nrm[n * 3] = nx;
          nrm[n * 3 + 1] = ny;
          nrm[n * 3 + 2] = nz;
        }

        const makeSubGeometry = (from: number, to: number, name: string) => {
          const G = new THREE.BufferGeometry();
          const attrs: Array<[string, Float32Array, number]> = [
            ['position', pos, 3],
            ['start', start, 3],
            ['seed', seed, 1],
            ['kind', kind, 1],
            ['nrm', nrm, 3],
          ];
          for (const [attrName, arr, itemSize] of attrs) {
            G.setAttribute(attrName, new THREE.BufferAttribute(arr.subarray(from * itemSize, to * itemSize), itemSize));
          }
          return sanitizeBufferGeometry(G, name);
        };

        geo = makeSubGeometry(0, N, 'logo');
        dgeo = makeSubGeometry(N, T, 'dust');

        const U = {
          age: { value: 9 },
          click: { value: new THREE.Vector2() },
          t: { value: 0 },
          intro: { value: 0 },
          mouse: { value: new THREE.Vector2(0, 0) },
          force: { value: 0 },
          fade: { value: 1 },
          light: { value: new THREE.Vector3(-0.5, 0.6, 0.65) },
          pr: { value: 1 },
          asp: { value: 1 },
        };

        mat = new THREE.ShaderMaterial({
          uniforms: U,
          transparent: true,
          depthWrite: true,
          blending: THREE.NormalBlending,
          depthTest: true,
          vertexShader: `
            uniform float t, intro, pr, asp, force, fade, age;
            uniform vec2 mouse, click;
            uniform vec3 light;
            attribute vec3 start, nrm;
            attribute float seed, kind;
            varying vec3 col;
            varying float a;
            void main() {
              float e = clamp(intro * 1.5 - seed * 0.5, 0.0, 1.0);
              float invE = max(0.0, 1.0 - e);
              e = 1.0 - invE * invE * invE;
              vec3 p = mix(start, position, e);
              p += 0.007 * vec3(sin(t * 0.7 + seed * 40.0), cos(t * 0.6 + seed * 60.0), sin(t * 0.5 + seed * 80.0));
              p += nrm * 0.012 * sin(t * 0.8 + position.x * 1.6 + position.y * 1.2);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              vec4 clip = projectionMatrix * mv;
              float invW = abs(clip.w) > 1e-4 ? 1.0 / clip.w : 1.0;
              vec2 diff = (mouse - clip.xy * invW) * vec2(asp, 1.0);
              float near = exp(-dot(diff, diff) * 13.0) * force;
              vec2 away = -diff / (length(diff) + 0.001);
              mv.xy += (away * 0.17 + vec2(-away.y, away.x) * 0.13 * sin(t * 1.5 + seed * 6.0)) * near * (0.25 + seed * seed * 1.5);
              mv.z += near * seed * 0.9;
              vec2 cd = (clip.xy * invW - click) * vec2(asp, 1.0);
              float ringArg = (length(cd) - age * 1.3) * 8.0;
              float ring = exp(-(ringArg * ringArg)) * exp(-age * 2.0);
              mv.xy += cd / (length(cd) + 0.001) * ring * 0.12 * (0.4 + seed);
              mv.z += ring * 0.5;
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (kind > 1.5 ? 1.0 + seed * 1.6 : 1.0 + seed * seed * 1.1) * pr * (9.0 / max(-mv.z, 0.5));
              vec3 nRaw = normalMatrix * nrm;
              vec3 n = length(nRaw) > 1e-5 ? normalize(nRaw) : vec3(0.0, 0.0, 1.0);
              vec3 key = length(light) > 1e-5 ? normalize(light) : vec3(0.0, 0.0, 1.0);
              float lit = max(dot(n, key), 0.0);
              float rimL = pow(max(dot(n, normalize(vec3(0.85, -0.25, 0.35))), 0.0), 3.0);
              float spec = pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 38.0);
              float sweepArg = (position.x + position.y * 0.6 - mod(t * 0.55, 16.0) + 6.0) * 1.5;
              float sweep = exp(-(sweepArg * sweepArg));
              vec3 champagne = vec3(0.867, 0.835, 0.741);
              vec3 bronze = vec3(0.553, 0.447, 0.314);
              vec3 ivory = vec3(1.0, 0.97, 0.88);
              col = mix(bronze * 0.3, champagne * 0.86, smoothstep(0.05, 0.98, lit));
              col += bronze * rimL * 0.75 + ivory * (spec * 0.42 + sweep * 0.08 * lit + near * 0.14);
              col *= 0.62 + 0.7 * fract(seed * 37.0);
              col += ivory * 0.18 * step(0.965, fract(seed * 91.0)) * (0.3 + lit);
              float depth = smoothstep(10.4, 7.8, -mv.z);
              a = kind > 1.5 ? 0.07 + 0.2 * step(0.9, seed) : (0.9 + 0.1 * depth) * fade;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              gl_FragColor = vec4(col, a * smoothstep(0.5, 0.34, r));
            }
          `,
        });

        // Tilted orbital elliptical particle ring with front focal flare around DK knot
        const RN = small ? 6500 : 16500;
        const rPos = new Float32Array(RN * 3);
        const rSeed = new Float32Array(RN);
        const rBand = new Float32Array(RN);
        const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1 - rnd(), 1e-7))) * Math.cos(6.283 * rnd());

        for (let i = 0; i < RN; i++) {
          const theta = rnd() * Math.PI * 2;
          const veil = rnd() < 0.36 ? 1 : 0;
          const radialSpread = veil ? gauss() * 0.42 : gauss() * 0.065;
          const vertSpread = veil ? gauss() * 0.18 : gauss() * 0.025;
          const rx = 3.55 + radialSpread;
          const rz = 3.05 + radialSpread * 0.86;
          rPos[i * 3] = Math.cos(theta) * rx;
          rPos[i * 3 + 1] = vertSpread;
          rPos[i * 3 + 2] = Math.sin(theta) * rz;
          rSeed[i] = rnd();
          rBand[i] = veil ? 0.32 : 1.0;
        }

        rgeo = new THREE.BufferGeometry();
        rgeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
        rgeo.setAttribute('seed', new THREE.BufferAttribute(rSeed, 1));
        rgeo.setAttribute('band', new THREE.BufferAttribute(rBand, 1));
        sanitizeBufferGeometry(rgeo, 'orbital-ring');

        rmat = new THREE.ShaderMaterial({
          uniforms: U,
          transparent: true,
          depthWrite: false,
          depthTest: true,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform float t, intro, pr, asp, force;
            uniform vec2 mouse;
            attribute float seed, band;
            varying vec3 col;
            varying float a;
            void main() {
              float spin = t * (0.04 + 0.03 * fract(seed * 17.0));
              float c = cos(spin);
              float s = sin(spin);
              vec3 p = position;
              p.xz = mat2(c, -s, s, c) * p.xz;

              float e = clamp(intro * 1.45 - seed * 0.45, 0.0, 1.0);
              float invE = max(0.0, 1.0 - e);
              e = 1.0 - invE * invE * invE;
              p *= mix(1.8, 1.0, e);

              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              vec4 clip = projectionMatrix * mv;
              float invW = abs(clip.w) > 1e-4 ? 1.0 / clip.w : 1.0;
              vec2 diff = (mouse - clip.xy * invW) * vec2(asp, 1.0);
              float near = exp(-dot(diff, diff) * 14.0) * force;
              mv.xy += -diff / (length(diff) + 0.001) * near * 0.12 * (0.3 + seed);

              gl_Position = projectionMatrix * mv;

              // Localized golden star flare along lower-right front arc (near theta ~ +1.12 rad)
              float ang = atan(p.z, p.x);
              float flareDist = abs(sin((ang - 1.12) * 0.5));
              float flare = exp(-(flareDist * flareDist) * 44.0) * band;
              float frontness = smoothstep(-2.4, 2.6, p.z);
              float glint = step(0.978, fract(seed * 53.0));

              gl_PointSize = (0.65 + 1.1 * seed * band + flare * 2.1 + glint * 1.4) * pr * (9.2 / max(-mv.z, 0.5));
              vec3 gold = vec3(0.76, 0.61, 0.42);
              vec3 champagne = vec3(0.92, 0.83, 0.66);
              vec3 bright = vec3(1.0, 0.94, 0.78);
              col = mix(gold, champagne, 0.35 + 0.65 * frontness);
              col = mix(col, bright, clamp(flare * 0.75 + glint * 0.45, 0.0, 1.0));
              a = (0.08 + 0.20 * frontness * band + flare * 0.32 + glint * 0.16) * intro;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              float falloff = max(0.0, 1.0 - r * 2.0);
              gl_FragColor = vec4(col, a * falloff * falloff);
            }
          `,
        });

        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
        renderer.autoClear = false;
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        const knot = new THREE.Points(geo, mat);
        knot.frustumCulled = false;
        scene.add(knot);

        const orbitalRing = new THREE.Points(rgeo, rmat);
        orbitalRing.frustumCulled = false;
        orbitalRing.rotation.set(0.36, 0.0, -0.20);
        scene.add(orbitalRing);

        const dust = new THREE.Points(dgeo, mat);
        dust.frustumCulled = false;
        scene.add(dust);
        cam.position.z = 9;

        const BU = {
          m: { value: new THREE.Vector2(-999, -999) },
          hit: { value: new THREE.Vector2() },
          age: U.age,
          force: U.force,
          t: U.t,
          intro: U.intro,
          pr: { value: 1 },
          res: { value: new THREE.Vector2(1, 1) },
          par: { value: new THREE.Vector2() },
        };

        const q = small ? 0.33 : 1;
        const bp: number[] = [];
        const bs: number[] = [];
        const addBg = (count: number, f: (i: number) => number) => {
          for (let i = 0; i < count; i++) {
            const k = f(i);
            const ter = k % 20 > 5.5 && k % 20 < 10.5;
            const across = (k > 10.5 && k < 13) || k % 20 > 10.5 || ter ? rnd() : gauss();
            bp.push(rnd(), Number.isFinite(across) ? across : 0, Number.isFinite(k) ? k : 0);
            bs.push(rnd());
          }
        };
        const pick = () => {
          const v = rnd();
          return v < 0.24 ? 0 : v < 0.38 ? 1 : v < 0.64 ? 2 : v < 0.83 ? 3 : v < 0.91 ? 4 : 5;
        };

        addBg(Math.round(84000 * q), pick);
        addBg(Math.round(90000 * q), (i) => 6 + (i % 5));
        addBg(Math.round(5000 * q), () => 11);
        addBg(Math.round(520 * q), () => 20 + pick());
        addBg(Math.round(2600 * q), () => 12);
        addBg(Math.round(160 * q), (i) => 26 + (i % 5));

        bgeo = new THREE.BufferGeometry();
        bgeo.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
        bgeo.setAttribute('seed', new THREE.Float32BufferAttribute(bs, 1));
        sanitizeBufferGeometry(bgeo, 'background');

        bmat = new THREE.ShaderMaterial({
          uniforms: BU,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform float t, intro, pr, force, age;
            uniform vec2 res, par, m, hit;
            attribute float seed;
            varying vec3 col;
            varying float a, soft;
            vec2 bez(vec2 p, vec2 q, vec2 r, vec2 s, float u) {
              float v = 1.0 - u;
              return v * v * v * p + 3.0 * v * v * u * q + 3.0 * v * u * u * r + u * u * u * s;
            }
            float hsh(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }
            float noise(vec2 p) {
              vec2 i = floor(p), f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x),
                mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x),
                f.y
              );
            }
            float land(vec2 p) {
              return noise(p) * 0.72 + noise(p * 2.3 + 7.0) * 0.28;
            }
            void main() {
              float u = position.x, v = position.y, k = position.z, haze = step(19.5, k);
              k -= haze * 20.0;
              float h1 = fract(seed * 13.7), h2 = fract(seed * 71.3), glint = step(0.985, h2);
              float x = 0.0, y = 0.0, size = 0.7 + 1.3 * h1 * h1 + glint;
              if (k < 5.5) {
                u = fract(u + t * 0.006 * (0.4 + h1));
                vec2 c = vec2(0.0), e = vec2(0.0);
                float w0 = 0.05, w1 = 0.02, gain = 1.0;
                #define DK_PATH(A, B, C, D) { c = bez(A, B, C, D, u); e = bez(A, B, C, D, min(u + 0.01, 1.0)); }
                if (k < 0.5) { DK_PATH(vec2(-0.06, 0.08), vec2(0.24, 0.20), vec2(0.14, 0.80), vec2(0.52, 0.73)) w0 = 0.13; w1 = 0.028; gain = 1.05; }
                else if (k < 1.5) { DK_PATH(vec2(-0.06, 0.60), vec2(0.08, 0.42), vec2(0.22, 0.34), vec2(0.38, 0.39)) w0 = 0.05; w1 = 0.015; gain = 0.4; }
                else if (k < 2.5) { DK_PATH(vec2(1.06, 0.50), vec2(0.80, 0.56), vec2(0.82, 0.10), vec2(0.47, 0.19)) w0 = 0.11; w1 = 0.02; }
                else if (k < 3.5) { DK_PATH(vec2(1.06, 0.90), vec2(0.90, 0.62), vec2(0.76, 0.82), vec2(0.57, 0.66)) w0 = 0.075; w1 = 0.022; gain = 0.55; }
                else if (k < 4.5) { DK_PATH(vec2(0.80, -0.07), vec2(0.74, 0.12), vec2(0.67, 0.22), vec2(0.63, 0.46)) w0 = 0.09; w1 = 0.015; gain = 0.32; }
                else { DK_PATH(vec2(-0.05, 0.74), vec2(0.10, 0.66), vec2(0.22, 0.90), vec2(0.40, 0.86)) w0 = 0.08; w1 = 0.03; gain = 0.4; }
                vec2 tgVec = (e - c) * res;
                float tgLen = length(tgVec);
                vec2 tg = tgLen > 1e-5 ? tgVec / tgLen : vec2(1.0, 0.0);
                vec2 nm = vec2(-tg.y, tg.x);
                float w = mix(w0, w1, u) * (0.6 + 0.4 * sin(u * 7.0 + k * 2.3 + t * 0.14));
                float tw = sin(u * 8.0 + k * 1.7 - t * 0.25);
                float off = w * (v * 0.55 * (0.35 + abs(tw)) + 0.5 * tw * sin(seed * 9.0));
                float stray = step(0.9, h1);
                off *= 1.0 + stray * 2.6 * h2;
                off += 0.014 * sin(u * 13.0 + k * 3.0 - t * 0.5 + v) + 0.008 * sin(u * 29.0 + seed * 4.0 + t * 0.35);
                vec2 pt = c + nm * off * res.y / max(res.x, 1.0);
                x = pt.x;
                y = pt.y;
                float creaseArg = (v - 1.1 * sin(u * 6.0 + k + t * 0.1)) * 1.8;
                float crease = exp(-(creaseArg * creaseArg));
                a = (0.08 + 0.36 * crease + glint * 0.45) * (1.0 - 0.55 * stray) * gain * smoothstep(1.0, 0.62, u);
                float dz = fract(seed * 29.3);
                float far = (k < 0.5 || (k > 1.5 && k < 2.5)) ? 1.0 : 0.72;
                size *= (0.65 + 0.9 * dz * dz) * far;
                a *= (0.6 + 0.75 * dz) * (0.75 + 0.5 * noise(vec2(u * 4.0 - t * 0.05, k * 3.0)));
                y += (dz - 0.5) * w * 0.35;
                if (h2 < 0.035) { size = 3.0 + 3.0 * h1; a *= 0.55; y += 0.02 * sin(t * 0.4 + seed * 30.0); }
              } else if (k < 10.5) {
                float z = max(0.0, (k - 6.0 + v) / 5.0);
                float flow = t * 0.025;
                float wx = (u - 0.5) * (1.12 + 0.25 * z) + 0.5;
                vec2 g = vec2(wx * 4.6 + z * 2.2, z * 4.2 - wx * 1.3);
                float h = land(g + vec2(flow, -flow * 0.6));
                float h_ = land(g + vec2(flow + 0.16, -flow * 0.6 + 0.1));
                float amp = (0.045 + 0.085 * z) * (0.55 + 0.9 * pow(max(0.0, abs(u - 0.5) * 2.0), 1.5) + 0.25 * step(u, 0.4)) * clamp(res.x / max(res.y, 1.0), 0.4, 1.0);
                x = wx;
                y = 0.79 + 0.25 * pow(z, 1.25) - (h - 0.5) * amp * 1.8 + (noise(vec2(wx * 2.6 + z * 3.1, z * 4.7)) - 0.5) * 0.085;
                float crest = smoothstep(0.38, 0.85, h);
                float face = clamp((h - h_) * 5.0, 0.0, 1.0);
                a = 0.025 + 0.42 * crest * crest + 0.34 * face * face + glint * 0.18;
                size *= 0.65 + 0.9 * z;
                if (h2 < 0.02 && z > 0.6) { size = 3.5 + 3.0 * h1; a *= 0.5; }
              } else {
                if (k > 11.5) {
                  x = u + 0.018 * sin(t * 0.07 + v * 11.0 + h1 * 6.0);
                  y = v * 0.34 + 0.01 * sin(t * 0.09 + u * 13.0);
                  float nVal = noise(vec2(u * 5.0 + t * 0.02, v * 4.0));
                  a = (0.08 + 0.3 * nVal * nVal) * (1.0 - 0.6 * v);
                  size *= 0.85;
                } else {
                  x = u + 0.015 * sin(t * 0.08 + v * 9.0 + h1 * 6.0);
                  y = fract(v - t * 0.0025 * (0.3 + h1));
                  float cloud = 0.5 + 0.5 * sin(x * 8.0 + 2.0 * sin(y * 5.0)) * sin(y * 7.0 + 1.5 * sin(x * 4.0));
                  a = (0.05 + 0.3 * cloud * cloud) * (1.0 - 0.6 * smoothstep(0.3, 0.7, length(vec2(u, v) - 0.5)));
                  if (h2 > 0.992) { size = 4.0 + 4.0 * h1; a *= 0.35; }
                }
              }
              if (haze > 0.5) {
                size = 46.0 + 80.0 * h1;
                a = (k < 5.5 ? 0.022 : 0.034) * smoothstep(1.0, 0.7, u);
              }
              vec2 p = vec2(x, 1.0 - y) * res + par * (4.0 + 18.0 * h1 + size * 5.0 * (1.0 - haze));
              vec2 d = p - m;
              float len = length(d) + 0.001;
              float n = exp(-len * len / 20000.0) * force;
              p += (d / len * 55.0 + vec2(-d.y, d.x) / len * 45.0) * n * (0.3 + seed) * (1.0 - haze);
              a *= 1.0 + n * 1.3 * (1.0 - haze);
              vec2 c2 = p - hit;
              float cl = length(c2) + 0.001;
              float wvArg = (cl - age * 620.0) / 55.0;
              float wv = exp(-(wvArg * wvArg)) * exp(-age * 1.8);
              p += c2 / cl * wv * 38.0 * (1.0 - haze);
              a *= 1.0 + wv * 1.5;

              // Gently mask behind bottom tagline for crisp contrast
              vec2 tq = (p - vec2(res.x * 0.5, res.y * (res.x < 761.0 ? 0.098 : 0.13))) /
                vec2(res.x < 761.0 ? res.x * 0.72 : min(res.x * 0.24, 380.0), max(res.y * 0.038, 1.0));
              float tqLen = dot(tq, tq);
              a *= 1.0 - (res.x < 761.0 ? 0.94 : 0.8) * exp(-(tqLen * tqLen));

              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
              gl_PointSize = size * pr * clamp(res.y / 900.0, 0.75, 1.4);
              col = mix(vec3(0.62, 0.49, 0.32), vec3(0.867, 0.835, 0.741), clamp(h1 * h1 + glint, 0.0, 1.0) * (1.0 - haze));
              a *= intro;
              soft = haze;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a, soft;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              float inner = max(0.0, 1.0 - r * 2.0);
              float f = soft > 0.5 ? inner * inner : smoothstep(0.5, 0.2, r);
              gl_FragColor = vec4(col, a * f);
            }
          `,
        });

        const bscene = new THREE.Scene();
        const tcam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
        const bg = new THREE.Points(bgeo, bmat);
        bg.frustumCulled = false;
        bscene.add(bg);

        // Lightweight screen-space cursor particle trail
        const TRAIL_COUNT = small ? 90 : 220;
        const trailPos = new Float32Array(TRAIL_COUNT * 3);
        const trailVel = new Float32Array(TRAIL_COUNT * 2);
        const trailBirth = new Float32Array(TRAIL_COUNT).fill(-10);
        const trailSeed = new Float32Array(TRAIL_COUNT);
        for (let i = 0; i < TRAIL_COUNT; i++) trailSeed[i] = rnd();

        trailGeo = new THREE.BufferGeometry();
        const trailPosAttr = new THREE.BufferAttribute(trailPos, 3);
        const trailBirthAttr = new THREE.BufferAttribute(trailBirth, 1);
        trailGeo.setAttribute('position', trailPosAttr);
        trailGeo.setAttribute('birth', trailBirthAttr);
        trailGeo.setAttribute('seed', new THREE.BufferAttribute(trailSeed, 1));

        trailMat = new THREE.ShaderMaterial({
          uniforms: { t: U.t, pr: U.pr },
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform float t, pr;
            attribute float birth, seed;
            varying float alpha;
            varying vec3 col;
            void main() {
              float age = t - birth;
              float life = 1.0 - clamp(age / 0.72, 0.0, 1.0);
              alpha = life * life * (birth >= 0.0 ? 0.85 : 0.0);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, 0.0, 1.0);
              gl_PointSize = (1.1 + seed * 2.2) * pr * (0.45 + 0.55 * life);
              col = mix(vec3(0.78, 0.64, 0.45), vec3(1.0, 0.96, 0.85), seed);
            }
          `,
          fragmentShader: `
            varying float alpha;
            varying vec3 col;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              float fall = max(0.0, 1.0 - r * 2.0);
              gl_FragColor = vec4(col, alpha * fall * fall);
            }
          `,
        });

        const trailPts = new THREE.Points(trailGeo, trailMat);
        trailPts.frustumCulled = false;
        bscene.add(trailPts);

        let trailHead = 0;
        let lastPxX = -1;
        let lastPxY = -1;
        let curTime = 0;
        let activeTrailParticles = 0;

        const spawnTrail = (lx: number, ly: number, heroH: number, speedX: number, speedY: number) => {
          const count = 3;
          const speed = Math.hypot(speedX, speedY);
          const dirX = speed > 1 ? -speedX / speed : -0.7;
          const dirY = speed > 1 ? speedY / speed : 0.5;
          for (let i = 0; i < count; i++) {
            const idx = trailHead % TRAIL_COUNT;
            trailHead++;
            const spread = (rnd() - 0.5) * 14;
            trailPos[idx * 3] = lx + (rnd() - 0.5) * 5;
            trailPos[idx * 3 + 1] = heroH - ly + (rnd() - 0.5) * 5;
            trailPos[idx * 3 + 2] = 0;
            trailVel[idx * 2] = dirX * (22 + rnd() * 44) + spread;
            trailVel[idx * 2 + 1] = dirY * (22 + rnd() * 44) + (rnd() - 0.5) * 14;
            trailBirth[idx] = curTime;
            activeTrailParticles = TRAIL_COUNT;
          }
          trailPosAttr.needsUpdate = true;
          trailBirthAttr.needsUpdate = true;
        };

        const stillMq = window.matchMedia('(prefers-reduced-motion: reduce)');

        const draw = () => {
          if (!renderer || disposed) return;
          renderer.clear();
          renderer.render(bscene, tcam);
          renderer.render(scene, cam);
        };

        const size = () => {
          if (!hero || !headerEl || !copyEl || !renderer || disposed) return;
          const w = hero.clientWidth;
          const h = hero.clientHeight;
          if (!w || !h) return;
          const pr = Math.min(window.devicePixelRatio || 1, 2);
          const phone = w <= 760;

          renderer.setPixelRatio(pr);
          renderer.setSize(w, h, false);
          U.pr.value = pr;
          U.asp.value = cam.aspect = w / h;
          cam.updateProjectionMatrix();

          tcam.right = w;
          tcam.top = h;
          tcam.updateProjectionMatrix();

          const vh = 2 * cam.position.z * Math.tan((19 * Math.PI) / 180);
          const vw = (vh * w) / h;
          const unit = vh / h;

          if (phone) {
            const from = headerEl.offsetTop + headerEl.offsetHeight + 10;
            const to = Math.max(from + 120, copyEl.offsetTop - 16);
            const span = to - from;
            const s = Math.min((span * unit) / 4.2, (vw * 0.86) / 4.4);
            knot.scale.setScalar(s);
            knot.position.set(0, (h / 2 - (from + to) / 2) * unit, 0);
            orbitalRing.scale.setScalar(s * 0.66);
          } else if (w <= 1050) {
            const s = Math.min((vh * 0.42) / 4.02, (w * 0.30 * unit) / 4.4);
            knot.scale.setScalar(s);
            knot.position.set(vw * 0.105, vh * 0.03, 0);
            orbitalRing.scale.setScalar(s * 0.88);
          } else {
            const s = Math.min((vh * 0.5) / 4.02, (w * 0.305 * unit) / 4.4);
            knot.scale.setScalar(s);
            // Offset slightly right of horizontal center so it balances cleanly against left copy
            knot.position.set(vw * 0.032, vh * 0.035, 0);
            orbitalRing.scale.setScalar(s);
          }

          orbitalRing.position.copy(knot.position);
          dust.scale.set((vw / 14) * 1.1, (vh / 9) * 1.1, 1);

          hero.style.setProperty('--cx', `${50 + (knot.position.x / vw) * 100}%`);
          hero.style.setProperty('--cy', `${50 - (knot.position.y / vh) * 100}%`);
          BU.res.value.set(w, h);
          BU.pr.value = pr;

          if (stillMq.matches) draw();
        };

        const ptr = new THREE.Vector2();
        const ptrPx = new THREE.Vector2(-999, -999);
        const aim = new THREE.Vector2();
        const zero = new THREE.Vector2();
        let active = 0;

        const updatePointerFromEvent = (e: PointerEvent) => {
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return;
          const lx = e.clientX - rect.left;
          const ly = e.clientY - rect.top;
          const nx = (lx / rect.width) * 2 - 1;
          const ny = -((ly / rect.height) * 2 - 1);
          if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
          ptr.set(nx, ny);
          ptrPx.set(lx, rect.height - ly);
          if (!stillMq.matches && e.pointerType !== 'touch' && ly >= 0 && ly <= rect.height) {
            const dx = lastPxX >= 0 ? lx - lastPxX : 0;
            const dy = lastPxY >= 0 ? ly - lastPxY : 0;
            if (Math.hypot(dx, dy) > 4) {
              spawnTrail(lx, ly, rect.height, dx, dy);
            }
            lastPxX = lx;
            lastPxY = ly;
          }
          active = 1;
        };

        const onPointerDown = (e: PointerEvent) => {
          updatePointerFromEvent(e);
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const lx = e.clientX - rect.left;
          const ly = e.clientY - rect.top;
          const nx = (lx / rect.width) * 2 - 1;
          const ny = -((ly / rect.height) * 2 - 1);
          if (Number.isFinite(nx) && Number.isFinite(ny)) {
            U.click.value.set(nx, ny);
            BU.hit.value.set(lx, rect.height - ly);
            U.age.value = 0;
          }
        };

        const leave = () => {
          active = 0;
          lastPxX = -1;
          lastPxY = -1;
        };
        const onPointerUp = (e: PointerEvent) => {
          if (e.pointerType === 'touch') {
            leave();
          }
        };

        window.addEventListener('pointermove', updatePointerFromEvent, { passive: true });
        window.addEventListener('pointerdown', onPointerDown, { passive: true });
        document.documentElement.addEventListener('pointerleave', leave);
        window.addEventListener('pointercancel', leave);
        window.addEventListener('pointerup', onPointerUp);
        cleanupFns.push(() => {
          window.removeEventListener('pointermove', updatePointerFromEvent);
          window.removeEventListener('pointerdown', onPointerDown);
          document.documentElement.removeEventListener('pointerleave', leave);
          window.removeEventListener('pointercancel', leave);
          window.removeEventListener('pointerup', onPointerUp);
        });

        await Promise.race([
          Promise.all([
            document.fonts.load('400 40px "Libre Caslon Display"'),
            document.fonts.load('300 20px Figtree'),
            document.fonts.load('500 18px "Cormorant Garamond"'),
            document.fonts.ready,
          ]).catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 750)),
        ]);

        if (disposed) return;

        size();
        setParticlesReady(true);

        const onResize = () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(size, 120);
        };
        const onFontDone = () => size();
        window.addEventListener('resize', onResize, { passive: true });
        document.fonts.addEventListener('loadingdone', onFontDone);
        cleanupFns.push(() => {
          window.removeEventListener('resize', onResize);
          document.fonts.removeEventListener('loadingdone', onFontDone);
        });

        if (typeof IntersectionObserver !== 'undefined') {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          );
          intersectionObserver.observe(hero);
        }

        const startRenderMode = () => {
          if (!renderer || disposed) return;
          if (stillMq.matches) {
            renderer.setAnimationLoop(null);
            U.intro.value = 1;
            draw();
          } else {
            let last = performance.now();
            let s = 0;
            renderer.setAnimationLoop(() => {
              if (disposed) return;
              const now = performance.now();
              if (!inViewport) {
                last = now;
                return;
              }
              const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
              last = now;
              s += dt;
              curTime = s;
              U.t.value = s;

              if (introActiveRef.current) {
                U.intro.value = 0;
              } else {
                if (bornRef.current === null) bornRef.current = now;
                U.intro.value = Math.max(0, Math.min((now - bornRef.current) / 2600, 1));
              }

              const k = (r: number) => 1 - Math.exp(-r * dt);
              aim.lerp(active ? ptr : zero, k(4));
              U.mouse.value.lerp(ptr, k(9));
              U.force.value += (active - U.force.value) * k(active ? 3 : 1.8);

              knot.rotation.y += (aim.x * 0.42 + Math.sin(s * 0.28) * 0.08 - knot.rotation.y) * k(2.6);
              knot.rotation.x += (-aim.y * 0.24 + Math.sin(s * 0.21) * 0.05 - knot.rotation.x) * k(2.6);

              orbitalRing.rotation.x += (0.36 - aim.y * 0.14 + Math.sin(s * 0.19) * 0.03 - orbitalRing.rotation.x) * k(2.2);
              orbitalRing.rotation.y += (aim.x * 0.22 - orbitalRing.rotation.y) * k(2.2);
              orbitalRing.rotation.z += (-0.20 + Math.cos(s * 0.17) * 0.02 - orbitalRing.rotation.z) * k(2.2);

              U.light.value.set(-0.5 + aim.x * 0.7, 0.6 + aim.y * 0.4, 0.65);
              amb.style.transform = `translate3d(${-aim.x * 9}px,${aim.y * 6}px,0)`;
              dust.position.x += (-aim.x * 0.22 - dust.position.x) * k(2);
              dust.position.y += (-aim.y * 0.14 + Math.sin(s * 0.12) * 0.08 - dust.position.y) * k(2);
              BU.par.value.set(-aim.x, -aim.y);
              BU.m.value.lerp(ptrPx, k(7));
              U.age.value += dt;

              if (activeTrailParticles > 0) {
                let live = 0;
                for (let i = 0; i < TRAIL_COUNT; i++) {
                  if (s - trailBirth[i] < 0.72) {
                    trailPos[i * 3] += trailVel[i * 2] * dt;
                    trailPos[i * 3 + 1] += trailVel[i * 2 + 1] * dt;
                    trailVel[i * 2] *= 0.94;
                    trailVel[i * 2 + 1] *= 0.94;
                    live++;
                  }
                }
                trailPosAttr.needsUpdate = true;
                activeTrailParticles = live;
              }

              draw();
            });
          }
        };

        stillMq.addEventListener('change', startRenderMode);
        cleanupFns.push(() => stillMq.removeEventListener('change', startRenderMode));
        startRenderMode();
      } catch (err) {
        activateFallback(err);
      }
    })();

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      intersectionObserver?.disconnect();
      for (const fn of cleanupFns) fn();
      if (renderer) {
        renderer.setAnimationLoop(null);
        renderer.dispose();
      }
      geo?.dispose();
      dgeo?.dispose();
      rgeo?.dispose();
      bgeo?.dispose();
      trailGeo?.dispose();
      mat?.dispose();
      rmat?.dispose();
      bmat?.dispose();
      trailMat?.dispose();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      aria-label="DuoKarma Hero"
      className={`dk-hero${particlesReady ? ' is-ready' : ''}${webglFallback ? ' is-fallback' : ''}${isMobile ? ' is-mobile' : ''}`}
    >
      <style>{HERO_STYLES}</style>

      <div className="dk-hero-stage">
        <div ref={ambRef} className="dk-hero-amb" aria-hidden="true" />
        <div className="dk-hero-vig" aria-hidden="true" />
        <canvas ref={canvasRef} className="dk-hero-canvas" aria-hidden="true" />
        <div className="dk-hero-fallback" aria-hidden="true">
          <DkMonogram />
        </div>
      </div>

      <header ref={headerRef} className="dk-hero-header">
        <a
          href="#home"
          className="dk-hero-brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(null);
          }}
        >
          <DkMonogram />
          <span>DuoKarma</span>
        </a>

        <nav className={`dk-hero-nav${menuOpen ? ' open' : ''}`} aria-label="Primary navigation">
          {NAV_ITEMS.map((item) =>
            item.route ? (
              <Link
                key={item.label}
                to={item.route}
                onClick={() => {
                  setMenuOpen(false);
                  trackSeoEvent('contact_click', { method: 'nav', location: 'hero_top_nav' });
                }}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.sectionId === null ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  if (item.sectionId === 'folio') {
                    trackSeoEvent('project_click', { source: 'hero_nav_portfolio' });
                  }
                  scrollToTarget(item.sectionId);
                }}
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <Link
          to="/contact"
          className="dk-hero-talk"
          onClick={() => {
            setMenuOpen(false);
            trackSeoEvent('contact_click', { method: 'cta', location: 'hero_top_right' });
          }}
        >
          <i aria-hidden="true" />
          <span>Let&apos;s Talk</span>
          <HeroArrow className="dk-hero-arrow" />
        </Link>

        <button
          type="button"
          className="dk-hero-burger"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <div className="dk-hero-scroll-label" aria-hidden="true">
        <b />
        <span>SCROLL</span>
        <b className="short" />
        <i />
      </div>

      <div ref={copyRef} className="dk-hero-copy">
        <p className="dk-hero-eyebrow">WE BUILD PRODUCTS.</p>
        <h1>DuoKarma</h1>
        <p className="dk-hero-lede">
          We engineer possibilities.
          <br />
          Through <em>design, code</em> and creativity.
        </p>
        <a
          href="#folio"
          className="dk-hero-cta"
          onClick={(e) => {
            e.preventDefault();
            trackSeoEvent('project_click', { source: 'hero_explore_work_cta' });
            scrollToTarget('folio');
          }}
        >
          <span>Explore Our Work</span>
          <HeroArrow className="dk-hero-arrow" />
        </a>
      </div>

      <nav className="dk-hero-side" aria-label="Section index">
        {NAV_ITEMS.map((item) =>
          item.route ? (
            <Link
              key={item.label}
              to={item.route}
              onClick={() => trackSeoEvent('contact_click', { method: 'nav', location: 'hero_side_rail' })}
            >
              <i aria-hidden="true" />
              {item.label}
            </Link>
          ) : (
            <a
              key={item.label}
              href={item.href}
              aria-current={item.sectionId === null ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                if (item.sectionId === 'folio') {
                  trackSeoEvent('project_click', { source: 'hero_side_portfolio' });
                }
                scrollToTarget(item.sectionId);
              }}
            >
              <i aria-hidden="true" />
              {item.label}
            </a>
          )
        )}
      </nav>

      <div className="dk-hero-trust">
        <div className="dk-hero-avatars" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span>Trusted by founders worldwide</span>
      </div>

      <div className="dk-hero-tagline">
        <span>We build products. We engineer possibilities.</span>
      </div>

      <div className="dk-hero-down-wrap">
        <button
          type="button"
          className="dk-hero-down"
          aria-label="Scroll to portfolio"
          onClick={() => {
            trackSeoEvent('project_click', { source: 'hero_down_button' });
            scrollToTarget('folio');
          }}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M8 2.5v11M4 9.5l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </section>
  );
});
