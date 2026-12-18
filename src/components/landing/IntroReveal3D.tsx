import { useEffect, useRef, useState } from 'react';
import { m as motion } from 'framer-motion';

interface IntroReveal3DProps {
  onComplete: () => void;
}

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SLOW_STUDIO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

type IntroPhase = 'dark' | 'emblem' | 'wordmark' | 'exiting';

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [phase, setPhase] = useState<IntroPhase>('dark');
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('exiting');
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 850);
  };

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onCompleteRef.current();
      return;
    }

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // ~4.55s total cinematic opening:
    // 0.00s - 0.22s : Deep navy/obsidian darkness
    // 0.22s - 1.55s : Studio key light & large DK emblem emerge with metallic sheen
    // 1.55s - 2.85s : Emblem recedes to background plane; DuoKarma wordmark emerges in front
    // 2.85s - 3.70s : Iconic composition hold
    // 3.70s - 4.55s : Seamless push-through fade into homepage hero
    const t1 = window.setTimeout(() => setPhase('emblem'), 220);
    const t2 = window.setTimeout(() => setPhase('wordmark'), 1550);
    const t3 = window.setTimeout(() => triggerExit(), 3700);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const showEmblem = phase !== 'dark';
  const showWordmark = phase === 'wordmark' || phase === 'exiting';
  const isExiting = phase === 'exiting';

  return (
    <motion.div
      id="dk-intro-overlay"
      aria-hidden="true"
      initial={{ opacity: 1, scale: 1 }}
      animate={isExiting ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.85, ease: CINEMATIC_EASE }}
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 44%, #0E1320 0%, #070A11 54%, #030408 100%)',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Overhead theatrical champagne-gold key light */}
      <motion.div
        initial={{ opacity: 0, scale: 0.82 }}
        animate={{
          opacity: showEmblem ? (showWordmark ? 0.65 : 0.45) : 0,
          scale: showEmblem ? 1 : 0.82,
        }}
        transition={{ duration: 1.4, ease: SLOW_STUDIO_EASE }}
        className="pointer-events-none absolute -top-[18%] left-1/2 -translate-x-1/2 w-[520px] h-[380px] sm:w-[760px] sm:h-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(203, 181, 145, 0.14) 0%, rgba(185, 160, 120, 0.05) 45%, transparent 74%)',
          filter: 'blur(36px)',
        }}
      />

      {/* Core ambient warm-gold halo behind centerpiece */}
      <motion.div
        initial={{ opacity: 0, scale: 0.78 }}
        animate={{
          opacity: showEmblem ? (showWordmark ? 0.72 : 0.5) : 0,
          scale: showEmblem ? 1 : 0.78,
        }}
        transition={{ duration: 1.25, ease: SLOW_STUDIO_EASE }}
        className="pointer-events-none absolute w-[280px] h-[280px] sm:w-[420px] sm:h-[420px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(185, 160, 120, 0.18) 0%, rgba(185, 160, 120, 0.05) 46%, transparent 72%)',
          filter: 'blur(30px)',
        }}
      />

      {/* Restrained edge vignette for cinema depth */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 48%, transparent 45%, rgba(2, 3, 6, 0.68) 100%)',
        }}
      />

      {/* Layered Brand Composition: Large Emblem Behind + Wordmark Superimposed in Front */}
      <div className="relative flex flex-col items-center justify-center px-6">
        <div className="relative flex items-center justify-center">
          {/* Realistic stage shadow grounding the emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={
              showEmblem
                ? { opacity: showWordmark ? 0.55 : 0.75, scale: 1 }
                : { opacity: 0, scale: 0.8 }
            }
            transition={{ duration: 1.1, ease: SLOW_STUDIO_EASE }}
            className="pointer-events-none absolute -bottom-6 sm:-bottom-8 w-32 sm:w-48 h-6 sm:h-8 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.85) 0%, transparent 72%)',
              filter: 'blur(10px)',
            }}
          />

          {/* Background Layer (z-10): Large DK Emblem with depth & subtle gold reflection */}
          <motion.div
            initial={{ opacity: 0, scale: 0.84 }}
            animate={
              showEmblem
                ? {
                    opacity: showWordmark ? 0.24 : 0.56,
                    scale: showWordmark ? 0.96 : 1,
                  }
                : { opacity: 0, scale: 0.84 }
            }
            transition={{ duration: 1.15, ease: SLOW_STUDIO_EASE }}
            className="relative z-10 flex items-center justify-center w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 rounded-[26px] sm:rounded-[34px] overflow-hidden ring-1 ring-[#B9A078]/30 bg-[#0C1018]"
            style={{
              boxShadow:
                '0 28px 70px -14px rgba(0, 0, 0, 0.88), 0 0 48px -10px rgba(185, 160, 120, 0.22), inset 0 1px 0 rgba(223, 200, 162, 0.18)',
            }}
          >
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma"
              width={256}
              height={256}
              draggable={false}
              className="w-full h-full object-cover scale-[1.12]"
              style={{
                filter: 'sepia(0.18) saturate(1.15) contrast(1.08)',
              }}
            />

            {/* Subtle metallic light reflection sweep across emblem */}
            <motion.div
              initial={{ x: '-140%', opacity: 0 }}
              animate={
                showEmblem
                  ? { x: '160%', opacity: [0, 0.55, 0] }
                  : { x: '-140%', opacity: 0 }
              }
              transition={{ duration: 1.45, delay: 0.2, ease: CINEMATIC_EASE }}
              className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(223, 200, 162, 0.22) 50%, transparent 100%)',
              }}
            />

            {/* Controlled dark radial scrim so foreground wordmark stays razor-sharp */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 90% 48% at 50% 50%, rgba(5, 7, 12, 0.55) 0%, transparent 100%)',
              }}
            />
          </motion.div>

          {/* Foreground Layer (z-20): Prominent DuoKarma Wordmark Superimposed Over Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={
              showWordmark
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.94, y: 10 }
            }
            transition={{ duration: 0.85, ease: SLOW_STUDIO_EASE }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none"
          >
            <span
              style={{
                fontFamily: "'Fraunces', serif",
                textShadow:
                  '0 10px 36px rgba(2, 4, 8, 0.94), 0 2px 10px rgba(0, 0, 0, 0.85), 0 0 28px rgba(203, 181, 145, 0.18)',
              }}
              className="text-[2.5rem] sm:text-[3.75rem] md:text-[4.6rem] font-normal tracking-[-0.02em] leading-none text-[#F6F2E9] whitespace-nowrap"
            >
              DuoKarma
            </span>

            {/* Restrained champagne-gold architectural hairline under wordmark */}
            <motion.span
              initial={{ scaleX: 0, opacity: 0 }}
              animate={
                showWordmark
                  ? { scaleX: 1, opacity: 0.78 }
                  : { scaleX: 0, opacity: 0 }
              }
              transition={{ duration: 0.75, delay: 0.25, ease: CINEMATIC_EASE }}
              className="mt-3 sm:mt-4 h-px w-20 sm:w-28 origin-center"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(203, 181, 145, 0.85) 50%, transparent 100%)',
              }}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
