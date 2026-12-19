import { useEffect, useRef, useState, type RefObject } from 'react';
import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';
import { FOUNDER_PROFILES } from '@/data/founders';

function useIsCompactViewport() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isCompact;
}

function useChapterParallax(
  targetRef: RefObject<HTMLDivElement | null>,
  isCompact: boolean,
  prefersReducedMotion: boolean | null
) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  });

  // Layer 1: Oversized CO-FOUNDER typography moves slower than normal scroll (lags behind)
  const backdropY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion || isCompact ? [0, 0] : [-34, 34]
  );

  // Layer 2: Founder portrait glides on a distinct foreground plane with a gentle scale arc
  const portraitY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : isCompact ? [10, -10] : [22, -22]
  );
  const portraitScale = useTransform(
    scrollYProgress,
    [0, 0.45, 0.55, 1],
    prefersReducedMotion
      ? [1, 1, 1, 1]
      : isCompact
        ? [0.98, 1.005, 1.005, 0.985]
        : [0.965, 1.015, 1.015, 0.975]
  );

  // Layer 3: Founder info moves at its own subtle rate with a smooth entry opacity transition
  const infoY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : isCompact ? [5, -5] : [10, -10]
  );
  const infoOpacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.84, 1],
    prefersReducedMotion ? [1, 1, 1, 1] : [0.28, 1, 1, 0.48]
  );

  return { backdropY, portraitY, portraitScale, infoY, infoOpacity };
}

export function Founders() {
  const prefersReducedMotion = useReducedMotion();
  const isCompact = useIsCompactViewport();
  const moizRef = useRef<HTMLDivElement>(null);
  const hatimRef = useRef<HTMLDivElement>(null);

  const moizParallax = useChapterParallax(moizRef, isCompact, prefersReducedMotion);
  const hatimParallax = useChapterParallax(hatimRef, isCompact, prefersReducedMotion);

  const { moiz, hatim } = FOUNDER_PROFILES;

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="relative overflow-hidden px-[5%] py-24 sm:py-32 lg:py-36 border-b border-[#DED6C6]"
      style={{
        background: 'linear-gradient(180deg, #FAF7F0 0%, #F4EFE4 52%, #FAF7F0 100%)',
      }}
    >
      <div className="relative z-10 max-w-[1200px] mx-auto">
        {/* Editorial Section Header */}
        <Reveal>
          <div className="pb-10 sm:pb-14 border-b border-[#181715]/[0.1]">
            <div>
              <Eyebrow accentColor="#8C6F47">LEADERSHIP</Eyebrow>
              <h2
                id="founders-heading"
                className="mt-4 mb-0 font-normal tracking-[-0.025em] text-[#181715]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2.1rem, 4vw, 3.4rem)',
                  lineHeight: 1.08,
                }}
              >
                Meet the <span className="italic text-[#7A5E39]">Founders.</span>
              </h2>
            </div>
          </div>
        </Reveal>

        {/* Chapter 01 — Moiz (Circular Editorial Aperture Left, Typography Right) */}
        <div
          ref={moizRef}
          className="relative py-16 sm:py-24 lg:py-28 border-b border-[#181715]/[0.1]"
        >
          <motion.span
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute right-0 top-10 font-bold uppercase tracking-[-0.04em] text-[#181715]/[0.09]"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 'clamp(5rem, 11vw, 9.5rem)',
              lineHeight: 0.9,
              ...(prefersReducedMotion ? undefined : { y: moizParallax.backdropY, willChange: 'transform' }),
            }}
          >
            {moiz.backdrop}
          </motion.span>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* 1. Portrait layer */}
            <div className="lg:col-span-6 flex justify-center lg:justify-start">
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: moizParallax.portraitY,
                        scale: moizParallax.portraitScale,
                        willChange: 'transform',
                      }
                }
                className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] aspect-square"
              >
                <div className="w-full h-full rounded-full p-2.5 border border-[#8C6F47]/30 bg-[#FAF7F0]/70 shadow-[0_28px_60px_-28px_rgba(24,23,21,0.24)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={moiz.image}
                      alt={moiz.alt}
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

            {/* 2. Name, Role & Bio layer */}
            <motion.div
              className="lg:col-span-6 lg:pl-4"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: moizParallax.infoY,
                      opacity: moizParallax.infoOpacity,
                      willChange: 'transform, opacity',
                    }
              }
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {moiz.chapter}
                  </span>
                  <span className="h-px w-8 bg-[#8C6F47]/45" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#575044]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {moiz.role}
                  </span>
                </div>

                <h3
                  className="m-0 font-normal tracking-[-0.03em] text-[#181715]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                    lineHeight: 1.02,
                  }}
                >
                  <a
                    href={moiz.externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={moiz.externalAriaLabel}
                    className="text-inherit no-underline transition-colors hover:text-[#7A5E39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  >
                    {moiz.name}
                  </a>
                </h3>
              </div>

              <div className="mt-7 pt-7 border-t border-[#181715]/[0.12] max-w-[480px]">
                <p
                  className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#2F2B24]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {moiz.bio}
                </p>

                <div
                  className="mt-6 text-[15px] sm:text-[17px] font-medium uppercase tracking-[0.22em] text-[#8C6F47]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  DuoKarma
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Chapter 02 — Hatim (Asymmetric Tall Architectural Portrait Right, Typography Left) */}
        <div ref={hatimRef} className="relative pt-16 sm:pt-24 lg:pt-28">
          <motion.span
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute left-0 top-12 font-bold uppercase tracking-[-0.04em] text-[#181715]/[0.09]"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 'clamp(4.5rem, 9.5vw, 8.25rem)',
              lineHeight: 0.9,
              ...(prefersReducedMotion ? undefined : { y: hatimParallax.backdropY, willChange: 'transform' }),
            }}
          >
            {hatim.backdrop}
          </motion.span>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* 1. Portrait layer (Right on desktop, first on mobile) */}
            <div className="lg:col-span-6 lg:order-2 flex justify-center lg:justify-end">
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: hatimParallax.portraitY,
                        scale: hatimParallax.portraitScale,
                        willChange: 'transform',
                      }
                }
                className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[400px] aspect-square"
              >
                <div className="w-full h-full rounded-full p-2.5 border border-[#181715]/[0.16] bg-[#FAF7F0] shadow-[0_32px_64px_-28px_rgba(24,23,21,0.22)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#181715]">
                    <img
                      src={hatim.image}
                      alt={hatim.alt}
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

            {/* 2. Name, Role & Bio layer (Left on desktop, second on mobile) */}
            <motion.div
              className="lg:col-span-6 lg:order-1 lg:pr-6"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: hatimParallax.infoY,
                      opacity: hatimParallax.infoOpacity,
                      willChange: 'transform, opacity',
                    }
              }
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {hatim.chapter}
                  </span>
                  <span className="h-px w-8 bg-[#8C6F47]/45" aria-hidden="true" />
                  <span
                    className="text-[11px] uppercase tracking-[0.2em] text-[#575044]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {hatim.role}
                  </span>
                </div>

                <h3
                  className="m-0 font-normal italic tracking-[-0.03em] text-[#181715]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                    lineHeight: 1.02,
                  }}
                >
                  <a
                    href={hatim.externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={hatim.externalAriaLabel}
                    className="text-inherit no-underline transition-colors hover:text-[#7A5E39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6F47] rounded-sm"
                  >
                    {hatim.name}
                  </a>
                </h3>
              </div>

              <div className="mt-7 pt-7 border-t border-[#181715]/[0.12] max-w-[480px]">
                <p
                  className="m-0 text-[16px] sm:text-[18px] leading-[1.72] text-[#2F2B24]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {hatim.bio}
                </p>

                <div
                  className="mt-6 text-[15px] sm:text-[17px] font-medium uppercase tracking-[0.22em] text-[#8C6F47]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  DuoKarma
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
