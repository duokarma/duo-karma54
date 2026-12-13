import { useEffect, useRef, useState } from 'react';

interface IntroReveal3DProps {
  onComplete: () => void;
}

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [entered, setEntered] = useState(false);
  const [showWordmark, setShowWordmark] = useState(false);
  const [sweepActive, setSweepActive] = useState(false);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);

  const [isCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [prefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      document.body.style.overflow = prevOverflow;
      setExiting(true);
      window.setTimeout(() => {
        onComplete();
      }, 480);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Trigger GPU-composited entrance on next paint
    const enterRaf = window.requestAnimationFrame(() => {
      setEntered(true);
    });

    const wordmarkTimer = window.setTimeout(() => setShowWordmark(true), 420);
    const sweepTimer = window.setTimeout(() => {
      if (!isCompactViewport) setSweepActive(true);
    }, 620);
    const exitTimer = window.setTimeout(finish, isCompactViewport ? 1850 : 2250);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(enterRaf);
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(wordmarkTimer);
      window.clearTimeout(sweepTimer);
      window.clearTimeout(exitTimer);
    };
  }, [onComplete, isCompactViewport, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      id="dk-intro-overlay"
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center px-6 select-none transition-opacity duration-[480ms] ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 74% 66% at 50% 44%, #191C22 0%, #14171D 52%, #111318 100%)',
        willChange: 'opacity',
      }}
    >
      {/* Subtle ambient warm champagne radiance */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(185, 160, 120, 0.08) 0%, rgba(185, 160, 120, 0.02) 32%, transparent 60%)',
        }}
      />

      {/* Centered Emblem + Wordmark Lockup (Always fits cleanly in viewport) */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-full">
        <div
          className="relative w-[104px] h-[104px] min-[375px]:w-[116px] min-[375px]:h-[116px] sm:w-[136px] sm:h-[136px] lg:w-[152px] lg:h-[152px] rounded-[22px] sm:rounded-[26px] overflow-hidden border border-[#B9A078]/30 bg-[#14171D]"
          style={{
            transform: entered
              ? 'translate3d(0, 0, 0) scale(1)'
              : 'translate3d(0, 12px, 0) scale(0.92)',
            opacity: entered ? 1 : 0,
            transition:
              'transform 820ms cubic-bezier(0.22, 1, 0.36, 1), opacity 640ms ease-out',
            boxShadow: '0 24px 56px -20px rgba(0, 0, 0, 0.72)',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src="/duokarma-emblem.png"
            alt="DuoKarma"
            width={152}
            height={152}
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="w-full h-full object-cover scale-[1.06] select-none"
          />

          {/* Subtle, single golden light sweep (Desktop / capable devices only) */}
          {!isCompactViewport && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(112deg, transparent 28%, rgba(226, 202, 158, 0.24) 48%, rgba(255, 248, 232, 0.14) 52%, transparent 72%)',
                transform: sweepActive ? 'translate3d(130%, 0, 0)' : 'translate3d(-130%, 0, 0)',
                transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
            />
          )}
        </div>

        {/* Crisp Brand Wordmark */}
        <div
          className="mt-7 sm:mt-8 flex flex-col items-center"
          style={{
            transform: showWordmark ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
            opacity: showWordmark ? 1 : 0,
            transition:
              'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), opacity 580ms ease-out',
            willChange: 'transform, opacity',
          }}
        >
          <div
            style={{ fontFamily: "'Fraunces', serif" }}
            className="text-[#F1F1EF] text-[1.45rem] min-[375px]:text-[1.6rem] sm:text-[2.05rem] tracking-[0.24em] uppercase font-normal leading-none"
          >
            DuoKarma
          </div>
          <div
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            className="mt-2.5 text-[9.5px] sm:text-[11px] tracking-[0.28em] uppercase text-[#B9A078]/90"
          >
            Your Vision, Engineered.
          </div>
        </div>
      </div>
    </div>
  );
}
