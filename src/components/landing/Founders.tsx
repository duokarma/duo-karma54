import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';
import { FOUNDER_PROFILES, type FounderProfile } from '@/data/founders';
import { trackSeoEvent } from '@/lib/analytics';

function useChapterParallax(
  targetRef: RefObject<HTMLDivElement | null>,
  prefersReducedMotion: boolean | null
) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  });

  const backdropY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-28, 28]
  );

  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [18, -18]
  );

  const infoY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [8, -8]
  );

  return { backdropY, portraitY, infoY };
}

interface SpotlightTarget {
  x: number;
  y: number;
  nx: number;
  ny: number;
  active: number;
}

/**
 * Tracks pointer/touch coordinates per founder row and smoothly lerps
 * GPU-friendly CSS custom properties via requestAnimationFrame.
 */
function useCursorSpotlight(
  rowRef: RefObject<HTMLDivElement | null>,
  dividerRef: RefObject<HTMLDivElement | null>,
  prefersReducedMotion: boolean | null
) {
  const targetRef = useRef<SpotlightTarget>({ x: 0, y: 0, nx: 0, ny: 0, active: 0 });
  const currentRef = useRef<SpotlightTarget>({ x: 0, y: 0, nx: 0, ny: 0, active: 0 });
  const dividerOffsetXRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  const applyVars = useCallback(
    (el: HTMLDivElement, s: SpotlightTarget) => {
      const pctX = (s.nx + 1) * 50;
      const pctY = (s.ny + 1) * 50;
      const angleDeg = (Math.atan2(s.ny, s.nx) * 180) / Math.PI + 90;
      const divMx = s.x - dividerOffsetXRef.current;

      el.style.setProperty('--mx', `${s.x.toFixed(1)}px`);
      el.style.setProperty('--my', `${s.y.toFixed(1)}px`);
      el.style.setProperty('--mx-pct', `${pctX.toFixed(2)}%`);
      el.style.setProperty('--my-pct', `${pctY.toFixed(2)}%`);
      el.style.setProperty('--div-mx', `${divMx.toFixed(1)}px`);
      el.style.setProperty('--spot-alpha', s.active.toFixed(4));
      el.style.setProperty('--wm-opacity', (0.78 + s.active * 0.22).toFixed(4));
      el.style.setProperty('--rim-angle', `${angleDeg.toFixed(1)}deg`);

      if (prefersReducedMotion) {
        el.style.setProperty('--tilt-x', '0deg');
        el.style.setProperty('--tilt-y', '0deg');
        el.style.setProperty('--wm-x', '0px');
        el.style.setProperty('--wm-y', '0px');
      } else {
        el.style.setProperty('--tilt-x', `${(-s.ny * 7).toFixed(3)}deg`);
        el.style.setProperty('--tilt-y', `${(s.nx * 7).toFixed(3)}deg`);
        el.style.setProperty('--wm-x', `${(-s.nx * 16).toFixed(2)}px`);
        el.style.setProperty('--wm-y', `${(-s.ny * 10).toFixed(2)}px`);
      }
    },
    [prefersReducedMotion]
  );

  const tick = useCallback(() => {
    const el = rowRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }

    const lerp = 0.12;
    const t = targetRef.current;
    const c = currentRef.current;

    c.x += (t.x - c.x) * lerp;
    c.y += (t.y - c.y) * lerp;
    c.nx += (t.nx - c.nx) * lerp;
    c.ny += (t.ny - c.ny) * lerp;
    c.active += (t.active - c.active) * lerp;

    applyVars(el, c);

    const settled =
      t.active === 0 &&
      Math.abs(t.nx - c.nx) < 0.001 &&
      Math.abs(t.ny - c.ny) < 0.001 &&
      c.active < 0.002;

    if (settled) {
      c.nx = t.nx;
      c.ny = t.ny;
      c.active = 0;
      applyVars(el, c);
      rafRef.current = null;
      return;
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [applyVars, rowRef]);

  const startLoop = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(() => {
    const el = rowRef.current;
    if (el && !initializedRef.current) {
      const rect = el.getBoundingClientRect();
      if (dividerRef.current) {
        dividerOffsetXRef.current = dividerRef.current.getBoundingClientRect().left - rect.left;
      }
      const cx = rect.width * 0.5;
      const cy = rect.height * 0.5;
      targetRef.current = { x: cx, y: cy, nx: 0, ny: 0, active: 0 };
      currentRef.current = { x: cx, y: cy, nx: 0, ny: 0, active: 0 };
      applyVars(el, currentRef.current);
      initializedRef.current = true;
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [applyVars, dividerRef, rowRef]);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const el = rowRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      if (dividerRef.current) {
        dividerOffsetXRef.current = dividerRef.current.getBoundingClientRect().left - rect.left;
      }

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1));

      targetRef.current = { x, y, nx, ny, active: 1 };
      startLoop();
    },
    [dividerRef, rowRef, startLoop]
  );

  const handlePointerReset = useCallback(() => {
    const el = rowRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      targetRef.current = {
        x: rect.width * 0.5,
        y: rect.height * 0.5,
        nx: 0,
        ny: 0,
        active: 0,
      };
    } else {
      targetRef.current.nx = 0;
      targetRef.current.ny = 0;
      targetRef.current.active = 0;
    }
    startLoop();
  }, [rowRef, startLoop]);

  return {
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerReset,
    onPointerUp: handlePointerReset,
    onPointerCancel: handlePointerReset,
  };
}

interface FounderRowProps {
  profile: FounderProfile;
  reversed?: boolean;
  isLast?: boolean;
  prefersReducedMotion: boolean | null;
}

function FounderRow({
  profile,
  reversed = false,
  isLast = false,
  prefersReducedMotion,
}: FounderRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const parallax = useChapterParallax(rowRef, prefersReducedMotion);
  const spotlightHandlers = useCursorSpotlight(rowRef, dividerRef, prefersReducedMotion);

  return (
    <div
      ref={rowRef}
      {...spotlightHandlers}
      className={`relative overflow-hidden touch-pan-y ${
        isLast
          ? 'pt-16 sm:pt-24 lg:pt-28'
          : 'py-16 sm:py-24 lg:py-28 border-b border-[#F4F1EC]/[0.1]'
      }`}
    >
      {/* 1. Visible Radial Spotlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgba(197, 168, 128, 0.16), transparent 65%)',
          opacity: 'var(--spot-alpha, 0)',
          willChange: 'opacity',
        }}
      />

      {/* 4. Watermark Counter-Parallax */}
      <motion.span
        aria-hidden="true"
        className={`pointer-events-none select-none hidden lg:block absolute z-0 font-bold uppercase tracking-[-0.04em] ${
          reversed ? 'left-0 top-12' : 'right-0 top-10'
        }`}
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: reversed
            ? 'clamp(4.5rem, 9.5vw, 8.25rem)'
            : 'clamp(5rem, 11vw, 9.5rem)',
          lineHeight: 0.9,
          color: 'transparent',
          backgroundImage:
            'radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgba(197, 168, 128, 0.24), rgba(244, 241, 236, 0.05) 65%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          opacity: 'var(--wm-opacity, 0.78)',
          ...(prefersReducedMotion
            ? undefined
            : { y: parallax.backdropY, willChange: 'transform, opacity' }),
        }}
      >
        <span
          className="inline-block"
          style={{
            transform: 'translate3d(var(--wm-x, 0px), var(--wm-y, 0px), 0)',
            willChange: 'transform',
          }}
        >
          {profile.backdrop}
        </span>
      </motion.span>

      <div className="relative z-[2] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Portrait layer */}
        <div
          className={`lg:col-span-6 flex justify-center ${
            reversed ? 'lg:order-2 lg:justify-end' : 'lg:justify-start'
          }`}
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    y: parallax.portraitY,
                    willChange: 'transform',
                  }
            }
            className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] aspect-square"
          >
            {/* 2. Magnetic 3D Portrait Tilt + Rim Sheen */}
            <div
              className="relative w-full h-full rounded-full p-2.5 border border-[#C5A880]/25 bg-[#121216] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.85)]"
              style={{
                transform:
                  'perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
                transformStyle: 'preserve-3d',
                willChange: 'transform',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    'conic-gradient(from var(--rim-angle, 135deg), rgba(197, 168, 128, 0.65) 0deg, rgba(244, 241, 236, 0.32) 34deg, transparent 90deg, transparent 280deg, rgba(197, 168, 128, 0.22) 360deg)',
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                  padding: '1.5px',
                  opacity: 'var(--spot-alpha, 0)',
                  willChange: 'opacity',
                }}
              />
              <div className="w-full h-full rounded-full overflow-hidden bg-[#141418]">
                <img
                  src={profile.image}
                  alt={profile.alt}
                  width={400}
                  height={400}
                  loading="lazy"
                  draggable={false}
                  className="w-full h-full object-cover object-top scale-[1.04] select-none"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Name, Role & Bio layer */}
        <motion.div
          className={`lg:col-span-6 ${
            reversed ? 'lg:order-1 lg:pr-6' : 'lg:pl-4'
          }`}
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: parallax.infoY,
                  willChange: 'transform',
                }
          }
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span
                className="text-[11px] font-semibold tracking-[0.2em] text-[#C5A880]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {profile.chapter}
              </span>
              <span className="h-px w-8 bg-[#C5A880]/45" aria-hidden="true" />
              <span
                className="text-[11px] uppercase tracking-[0.2em] text-[#A39E96]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {profile.role}
              </span>
            </div>

            <h3
              className={`m-0 font-normal tracking-[-0.03em] text-[#F4F1EC] ${
                reversed ? 'italic' : ''
              }`}
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                lineHeight: 1.02,
              }}
            >
              <a
                href={profile.externalProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={profile.externalAriaLabel}
                onClick={() =>
                  trackSeoEvent('founder_profile_click', {
                    founder_name: profile.name,
                    destination: profile.externalPlatform,
                  })
                }
                className="text-inherit no-underline transition-colors hover:text-[#C5A880] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880] rounded-sm"
              >
                {profile.name}
              </a>
            </h3>
          </div>

          {/* 3. Hairline Divider Glint */}
          <div className="relative mt-7 pt-7 max-w-[480px]">
            <div
              ref={dividerRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-[#F4F1EC]/[0.12]"
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, transparent calc(var(--div-mx, 50%) - 120px), #C5A880 var(--div-mx, 50%), transparent calc(var(--div-mx, 50%) + 120px))',
                  opacity: 'var(--spot-alpha, 0)',
                  willChange: 'opacity',
                }}
              />
            </div>
            <p
              className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#A39E96]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {profile.bio}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div
                className="text-[15px] sm:text-[17px] font-medium uppercase tracking-[0.22em] text-[#C5A880]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                DuoKarma
              </div>
              <Link
                to={profile.profilePath}
                onClick={() =>
                  trackSeoEvent('founder_profile_click', {
                    founder_name: profile.name,
                    destination: 'internal_profile',
                  })
                }
                className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-[#A39E96] hover:text-[#C5A880] transition-colors"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>View Profile</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function Founders() {
  const prefersReducedMotion = useReducedMotion();
  const { moiz, hatim } = FOUNDER_PROFILES;

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="relative -mt-px overflow-hidden px-[5%] py-14 sm:py-24 lg:py-36 bg-[#0B0B0D] text-[#F4F1EC]"
    >
      {/* Seamless bottom blend into GlobalPresence (#05070B) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-48 md:h-56 z-[5]"
        style={{
          background:
            'linear-gradient(180deg, rgba(5, 7, 11, 0) 0%, rgba(5, 7, 11, 0.28) 32%, rgba(5, 7, 11, 0.72) 64%, #05070B 88%, #05070B 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        {/* Editorial Section Header */}
        <Reveal>
          <div className="pb-10 sm:pb-14 border-b border-[#F4F1EC]/[0.1]">
            <div>
              <Eyebrow accentColor="#C5A880">LEADERSHIP</Eyebrow>
              <h2
                id="founders-heading"
                className="mt-4 mb-0 font-normal tracking-[-0.025em] text-[#F4F1EC]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2.1rem, 4vw, 3.4rem)',
                  lineHeight: 1.08,
                }}
              >
                Meet the <span className="italic text-[#C5A880]">Founders.</span>
              </h2>
              <p
                className="mt-3 mb-0 text-[14.5px] sm:text-[15.5px] text-[#A39E96]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Moiz Dheela and Hatim Suttar are the equal Co-Founders of DuoKarma. Both actively contribute to software engineering, product development, technical architecture, and building digital solutions.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Chapter 01 — Moiz (Circular Editorial Aperture Left, Typography Right) */}
        <FounderRow
          profile={moiz}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Chapter 02 — Hatim (Circular Editorial Aperture Right, Typography Left) */}
        <FounderRow
          profile={hatim}
          reversed
          isLast
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>
    </section>
  );
}
