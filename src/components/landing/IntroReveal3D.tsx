import { useEffect, useRef, useState } from 'react';
import { m as motion } from 'framer-motion';

interface IntroReveal3DProps {
  onComplete: () => void;
}

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type IntroPhase = 'initial' | 'emblem' | 'wordmark' | 'exiting';

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [phase, setPhase] = useState<IntroPhase>('initial');
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('exiting');
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 580);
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

    // Layered timeline (~2.73s total): emblem behind -> wordmark in front -> homepage
    const t1 = window.setTimeout(() => setPhase('emblem'), 80);
    const t2 = window.setTimeout(() => setPhase('wordmark'), 920);
    const t3 = window.setTimeout(() => triggerExit(), 2150);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const showEmblem = phase !== 'initial';
  const showWordmark = phase === 'wordmark' || phase === 'exiting';
  const isExiting = phase === 'exiting';

  return (
    <motion.div
      id="dk-intro-overlay"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={isExiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.58, ease: CINEMATIC_EASE }}
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 50% 45%, #101522 0%, #090C14 56%, #05070B 100%)',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Restrained champagne-gold ambient lighting */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{
          opacity: showEmblem ? 0.52 : 0,
          scale: showEmblem ? 1 : 0.9,
        }}
        transition={{ duration: 0.85, ease: CINEMATIC_EASE }}
        className="pointer-events-none absolute w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at center, rgba(185, 160, 120, 0.16) 0%, rgba(185, 160, 120, 0.04) 48%, transparent 74%)',
          filter: 'blur(28px)',
        }}
      />

      {/* Restrained edge vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 50%, rgba(4, 5, 9, 0.55) 100%)',
        }}
      />

      {/* Layered Brand Composition: Large Emblem Behind + Wordmark Superimposed in Front */}
      <div className="relative flex items-center justify-center px-6">
        {/* Background Layer (z-10): Large DK Emblem with subtle champagne-gold metallic finish */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={
            showEmblem
              ? {
                  opacity: showWordmark ? 0.24 : 0.42,
                  scale: 1,
                }
              : { opacity: 0, scale: 0.9 }
          }
          transition={{ duration: 0.68, ease: CINEMATIC_EASE }}
          className="relative z-10 flex items-center justify-center w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 rounded-[24px] sm:rounded-[30px] overflow-hidden ring-1 ring-[#B9A078]/25 bg-[#0F131C]"
          style={{
            boxShadow:
              '0 20px 50px -12px rgba(0, 0, 0, 0.7), 0 0 36px -8px rgba(185, 160, 120, 0.18)',
          }}
        >
          <img
            src="/duokarma-emblem.png"
            alt="DuoKarma"
            width={224}
            height={224}
            draggable={false}
            className="w-full h-full object-cover scale-[1.12]"
            style={{
              filter: 'sepia(0.16) saturate(1.12) contrast(1.06)',
            }}
          />
          {/* Subtle dark radial scrim to guarantee foreground wordmark legibility */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 85% 45% at 50% 50%, rgba(7, 9, 14, 0.45) 0%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* Foreground Layer (z-20): Prominent DuoKarma Wordmark Superimposed Over Emblem */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={
            showWordmark
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 12 }
          }
          transition={{ duration: 0.62, ease: CINEMATIC_EASE }}
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
        >
          <span
            style={{
              fontFamily: "'Fraunces', serif",
              textShadow:
                '0 4px 28px rgba(5, 7, 11, 0.9), 0 0 24px rgba(185, 160, 120, 0.16)',
            }}
            className="text-[2.35rem] sm:text-[3.5rem] md:text-[4.25rem] font-normal tracking-[-0.02em] leading-none text-[#F6F2E9] whitespace-nowrap"
          >
            DuoKarma
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
