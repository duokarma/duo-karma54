import { useEffect, useRef, useState } from 'react';
import { m as motion } from 'framer-motion';

interface IntroReveal3DProps {
  onComplete: () => void;
}

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type IntroPhase = 'initial' | 'logo' | 'wordmark' | 'exiting';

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

    // Logo-first, name-second timeline (~2.8s total)
    const t1 = window.setTimeout(() => setPhase('logo'), 80);
    const t2 = window.setTimeout(() => setPhase('wordmark'), 1050);
    const t3 = window.setTimeout(() => triggerExit(), 2250);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const showLogo = phase !== 'initial';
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
      {/* Subtle champagne-gold ambient highlight */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{
          opacity: showLogo ? 0.5 : 0,
          scale: showLogo ? 1 : 0.9,
        }}
        transition={{ duration: 0.8, ease: CINEMATIC_EASE }}
        className="pointer-events-none absolute w-[260px] h-[160px] sm:w-[400px] sm:h-[220px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(185, 160, 120, 0.14) 0%, rgba(185, 160, 120, 0.04) 50%, transparent 78%)',
          filter: 'blur(26px)',
        }}
      />

      {/* Restrained edge vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 52%, rgba(4, 5, 9, 0.52) 100%)',
        }}
      />

      {/* Stationary Center Emblem + Horizontal Wordmark Reveal to the Right */}
      <div className="relative z-10 flex items-center justify-center">
        {/* Centered Emblem Anchor */}
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={
            showLogo
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.86 }
          }
          transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
          className="relative flex items-center justify-center w-12 h-12 sm:w-15 sm:h-15 md:w-[68px] md:h-[68px] rounded-[11px] sm:rounded-[13px] overflow-hidden ring-1 ring-[#B9A078]/35 bg-[#121620] shrink-0"
          style={{
            boxShadow:
              '0 12px 32px -8px rgba(0, 0, 0, 0.65), 0 0 24px -6px rgba(185, 160, 120, 0.22)',
          }}
        >
          <img
            src="/duokarma-emblem.png"
            alt="DuoKarma"
            width={68}
            height={68}
            draggable={false}
            className="w-full h-full object-cover scale-[1.12]"
          />
        </motion.div>

        {/* Wordmark positioned to the right of the stationary emblem, revealed left-to-right */}
        <motion.div
          initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }}
          animate={
            showWordmark
              ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
              : { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }
          }
          transition={{ duration: 0.68, ease: CINEMATIC_EASE }}
          className="absolute left-full ml-3 sm:ml-4 md:ml-5 flex items-center whitespace-nowrap"
        >
          <span
            style={{
              fontFamily: "'Fraunces', serif",
              textShadow: '0 0 24px rgba(185, 160, 120, 0.14)',
            }}
            className="text-[1.5rem] sm:text-[2.25rem] md:text-[2.75rem] font-normal tracking-[-0.02em] leading-none text-[#F6F2E9]"
          >
            DuoKarma
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
