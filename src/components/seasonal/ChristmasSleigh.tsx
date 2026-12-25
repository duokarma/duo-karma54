import { useEffect, useRef, useState } from 'react';

/**
 * Temporary seasonal feature toggle.
 * Set to `false` (or remove `<ChristmasSleigh />` from landing.tsx) after Christmas.
 */
export const CHRISTMAS_SLEIGH_ENABLED = true;

interface FlightPass {
  id: number;
  direction: 1 | -1; // 1 = left→right, -1 = right→left
  topPct: number; // viewport vertical band (%)
  durationMs: number;
  pitchDeg: number; // slight climb/descend tilt
  active: boolean;
}

const SLEIGH_STYLES = `
@keyframes dk-sleigh-float {
  0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
  25% { transform: translate3d(0, -10px, 0) rotate(-1.4deg); }
  50% { transform: translate3d(0, -3px, 0) rotate(0.4deg); }
  75% { transform: translate3d(0, -13px, 0) rotate(1.3deg); }
}

@keyframes dk-sleigh-bob {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-2.5px) rotate(-0.8deg); }
}

@keyframes dk-deer-body {
  0%, 100% { transform: translateY(0px) rotate(-3deg); }
  50% { transform: translateY(-6px) rotate(4deg); }
}

@keyframes dk-deer-front-leg {
  0%, 100% { transform: rotate(-28deg); }
  50% { transform: rotate(34deg); }
}

@keyframes dk-deer-front-leg-2 {
  0%, 100% { transform: rotate(-18deg); }
  50% { transform: rotate(42deg); }
}

@keyframes dk-deer-back-leg {
  0%, 100% { transform: rotate(32deg); }
  50% { transform: rotate(-30deg); }
}

@keyframes dk-deer-back-leg-2 {
  0%, 100% { transform: rotate(22deg); }
  50% { transform: rotate(-38deg); }
}

@keyframes dk-santa-sleigh-wave {
  0%, 100% { transform: rotate(-110deg); }
  25% { transform: rotate(-140deg); }
  50% { transform: rotate(-105deg); }
  75% { transform: rotate(-138deg); }
}

@keyframes dk-santa-sleigh-arm-idle {
  0%, 100% { transform: rotate(-14deg); }
  50% { transform: rotate(-20deg); }
}

@keyframes dk-sleigh-pom {
  0%, 100% { transform: rotate(-6deg); }
  50% { transform: rotate(12deg); }
}

@keyframes dk-sleigh-sparkle {
  0% { transform: translate3d(0, 0, 0) scale(0.95); opacity: 0.92; }
  100% { transform: translate3d(-44px, var(--sy, 14px), 0) scale(0.15); opacity: 0; }
}

@keyframes dk-sleigh-snow {
  0% { transform: translate3d(0, -10px, 0) scale(0.8); opacity: 0; }
  20% { opacity: 0.78; }
  80% { opacity: 0.52; }
  100% { transform: translate3d(-32px, 52px, 0) scale(0.35); opacity: 0; }
}

@keyframes dk-rudolph-glow {
  0%, 100% { opacity: 0.72; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.22); }
}

@keyframes dk-sleigh-fly-ltr {
  0% { transform: translate3d(-520px, 0, 0); }
  100% { transform: translate3d(calc(100vw + 120px), var(--flight-dy, -26px), 0); }
}

@keyframes dk-sleigh-fly-rtl {
  0% { transform: translate3d(calc(100vw + 120px), 0, 0); }
  100% { transform: translate3d(-520px, var(--flight-dy, -22px), 0); }
}

.dk-sleigh-float {
  animation: dk-sleigh-float 3.4s ease-in-out infinite;
  will-change: transform;
}

.dk-sleigh-hull {
  transform-origin: 95px 112px;
  animation: dk-sleigh-bob 1.5s ease-in-out infinite;
}

.dk-deer-group-0 {
  transform-origin: 268px 98px;
  animation: dk-deer-body 0.76s ease-in-out infinite;
}
.dk-deer-group-1 {
  transform-origin: 356px 92px;
  animation: dk-deer-body 0.76s ease-in-out infinite;
  animation-delay: -0.22s;
}
.dk-deer-group-2 {
  transform-origin: 444px 86px;
  animation: dk-deer-body 0.76s ease-in-out infinite;
  animation-delay: -0.44s;
}

.dk-deer-fl-a { transform-box: fill-box; transform-origin: 60% 10%; animation: dk-deer-front-leg 0.76s ease-in-out infinite; }
.dk-deer-fl-b { transform-box: fill-box; transform-origin: 60% 10%; animation: dk-deer-front-leg-2 0.76s ease-in-out infinite; animation-delay: -0.14s; }
.dk-deer-bl-a { transform-box: fill-box; transform-origin: 40% 10%; animation: dk-deer-back-leg 0.76s ease-in-out infinite; }
.dk-deer-bl-b { transform-box: fill-box; transform-origin: 40% 10%; animation: dk-deer-back-leg-2 0.76s ease-in-out infinite; animation-delay: -0.14s; }

.dk-delay-1 .dk-deer-fl-a,
.dk-delay-1 .dk-deer-fl-b,
.dk-delay-1 .dk-deer-bl-a,
.dk-delay-1 .dk-deer-bl-b { animation-delay: -0.22s; }

.dk-delay-2 .dk-deer-fl-a,
.dk-delay-2 .dk-deer-fl-b,
.dk-delay-2 .dk-deer-bl-a,
.dk-delay-2 .dk-deer-bl-b { animation-delay: -0.44s; }

.dk-santa-arm-wave {
  transform-origin: 108px 72px;
  animation: dk-santa-sleigh-wave 0.92s ease-in-out infinite;
}

.dk-santa-arm-idle {
  transform-origin: 108px 72px;
  animation: dk-santa-sleigh-arm-idle 1.8s ease-in-out infinite;
}

.dk-sleigh-pom {
  transform-origin: 96px 39px;
  animation: dk-sleigh-pom 0.88s ease-in-out infinite;
}

.dk-rudolph-nose {
  transform-box: fill-box;
  transform-origin: center;
  animation: dk-rudolph-glow 1.3s ease-in-out infinite;
}

.dk-sleigh-sparkle {
  transform-box: fill-box;
  transform-origin: center;
  animation: dk-sleigh-sparkle var(--dur, 1.8s) ease-out infinite;
  animation-delay: var(--delay, 0s);
}

.dk-sleigh-snow {
  animation: dk-sleigh-snow var(--dur, 2.8s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}

.dk-sleigh-paused * {
  animation-play-state: paused !important;
}

@media (prefers-reduced-motion: reduce) {
  .dk-sleigh-root {
    display: none !important;
  }
}
`;

const SPARKLES = [
  { x: 18, y: 122, r: 3.6, dur: '1.5s', delay: '0s', sy: '14px', gold: true },
  { x: 34, y: 126, r: 2.6, dur: '1.8s', delay: '0.35s', sy: '8px', gold: false },
  { x: 12, y: 112, r: 2.8, dur: '1.7s', delay: '0.7s', sy: '20px', gold: true },
  { x: 46, y: 120, r: 3.2, dur: '2.0s', delay: '0.15s', sy: '-6px', gold: true },
  { x: 24, y: 102, r: 2.2, dur: '1.6s', delay: '1.0s', sy: '18px', gold: false },
  { x: 64, y: 128, r: 2.8, dur: '1.9s', delay: '0.55s', sy: '10px', gold: true },
  { x: 8, y: 132, r: 2.4, dur: '2.1s', delay: '1.25s', sy: '16px', gold: true },
] as const;

const SNOW_FLAKES = [
  { left: '8%', top: '12%', size: 4, dur: '2.6s', delay: '0s' },
  { left: '26%', top: '4%', size: 3, dur: '2.9s', delay: '0.6s' },
  { left: '48%', top: '10%', size: 3.5, dur: '2.5s', delay: '1.1s' },
  { left: '72%', top: '6%', size: 3, dur: '3.1s', delay: '0.4s' },
  { left: '88%', top: '14%', size: 4, dur: '2.8s', delay: '1.5s' },
] as const;

interface ReindeerProps {
  x: number;
  y: number;
  scale?: number;
  delayClass: string;
  groupClass: string;
  isLead?: boolean;
}

function Reindeer({ x, y, scale = 1, delayClass, groupClass, isLead = false }: ReindeerProps) {
  return (
    <g className={`${groupClass} ${delayClass}`}>
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        {/* Back leg (far side) */}
        <g className="dk-deer-bl-b">
          <path
            d="M14 27 L4 44 L1 49"
            stroke="#5F3A1E"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="1" cy="50" r="2.2" fill="#1B1715" />
        </g>

        {/* Front leg (far side) */}
        <g className="dk-deer-fl-b">
          <path
            d="M44 25 L56 38 L61 44"
            stroke="#5F3A1E"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="62" cy="45" r="2.1" fill="#1B1715" />
        </g>

        {/* Cute fluffy tail */}
        <ellipse cx="3" cy="20" rx="4.5" ry="3" fill="#EAE2D6" transform="rotate(-24 3 20)" />

        {/* Sculpted 3D Reindeer Torso */}
        <path
          d="M5 20 C7 11 21 9 35 12 C46 14 54 10 56 20 C56 27 45 31 31 31 C16 31 4 27 5 20 Z"
          fill="url(#dkDeerCoat)"
        />
        {/* Warm belly highlight */}
        <path
          d="M11 26 C21 30 37 30 48 25"
          stroke="url(#dkDeerBelly)"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.78"
        />

        {/* Chestnut Neck & Head */}
        <path
          d="M42 18 L51 2 L58 6 L53 22 Z"
          fill="url(#dkDeerCoat)"
        />
        {/* Fluffy cream chest ruff */}
        <path
          d="M46 17 C49 23 53 24 55 18 C54 14 48 14 46 17 Z"
          fill="#EDE4D7"
          opacity="0.9"
        />

        {/* Back leg (near side) */}
        <g className="dk-deer-bl-a">
          <path
            d="M16 26 L6 42 L0 48"
            stroke="url(#dkDeerCoat)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M-1 49 L3 50" stroke="#181513" strokeWidth="3.2" strokeLinecap="round" />
        </g>

        {/* Front leg (near side) */}
        <g className="dk-deer-fl-a">
          <path
            d="M46 25 L58 37 L65 42"
            stroke="url(#dkDeerCoat)"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M64 43 L68 44" stroke="#181513" strokeWidth="3.1" strokeLinecap="round" />
        </g>

        {/* Reindeer Head */}
        <ellipse cx="60" cy="4" rx="11.5" ry="6.8" fill="url(#dkDeerHead)" transform="rotate(-10 60 4)" />
        {/* Ear */}
        <path d="M51 -2 C47 -8 43 -7 45 -1 C46 1 50 1 51 -2 Z" fill="#6F4423" />

        {/* Realistic branching antlers */}
        <g stroke="#4E3119" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Near antler */}
          <path d="M54 -2 C51 -11 45 -16 40 -19" />
          <path d="M49 -10 L51 -17" />
          <path d="M45 -15 L41 -12" />
          <path d="M50 -13 L46 -22" />
          {/* Far antler */}
          <path d="M57 -3 C58 -12 55 -19 52 -24" opacity="0.72" />
          <path d="M56 -14 L61 -18" opacity="0.72" />
          <path d="M55 -18 L51 -21" opacity="0.72" />
        </g>

        {/* Eye with catchlight */}
        <circle cx="62" cy="1.8" r="1.5" fill="#171210" />
        <circle cx="62.5" cy="1.3" r="0.55" fill="#FFFFFF" />

        {/* Nose (glowing red for lead Rudolph!) */}
        {isLead ? (
          <>
            <circle cx="71.5" cy="3.5" r="5.5" fill="rgba(255, 68, 68, 0.36)" className="dk-rudolph-nose" />
            <circle cx="71.5" cy="3.5" r="2.8" fill="#EF3B3B" />
            <circle cx="70.7" cy="2.6" r="0.95" fill="rgba(255,255,255,0.75)" />
          </>
        ) : (
          <circle cx="71.2" cy="3.8" r="2.1" fill="#1E1714" />
        )}

        {/* Red & Champagne-Gold Festive Harness Collar + Sleigh Bell */}
        <path
          d="M44 17 Q50 22 56 17"
          stroke="#C81D2E"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M44 17 Q50 22 56 17"
          stroke="url(#dkSleighGold)"
          strokeWidth="1.2"
          strokeDasharray="2.5 2.5"
          strokeLinecap="round"
        />
        {/* Body harness girth strap */}
        <path
          d="M35 12 Q33 21 34 30"
          stroke="#C81D2E"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="51" cy="22" r="2.7" fill="url(#dkSleighGold)" />
        <circle cx="50.3" cy="21.2" r="0.8" fill="#FFFFFF" opacity="0.6" />
      </g>
    </g>
  );
}

interface ChristmasSleighProps {
  /** Optional override to hide while an intro curtain or modal is active. */
  hidden?: boolean;
}

export function ChristmasSleigh({ hidden = false }: ChristmasSleighProps) {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [tabHidden, setTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [overShowcase, setOverShowcase] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const [pass, setPass] = useState<FlightPass>({
    id: 0,
    direction: 1,
    topPct: 16,
    durationMs: 13500,
    pitchDeg: -2,
    active: false,
  });

  const passTimerRef = useRef<number | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const passCountRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onVis = () => setTabHidden(document.hidden);
    const onResize = () => setIsMobile(window.innerWidth < 768);

    mq.addEventListener('change', onMq);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Keep the flying sleigh from overlapping the Selected work showcase (#folio-host)
  useEffect(() => {
    if (!CHRISTMAS_SLEIGH_ENABLED || typeof IntersectionObserver === 'undefined') return;
    const target = document.getElementById('folio-host') || document.getElementById('folio');
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setOverShowcase(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.02 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hidden]);

  // Periodic cheerful Santa wave while in flight
  useEffect(() => {
    if (!pass.active || hidden || reducedMotion || tabHidden) {
      setIsWaving(false);
      return;
    }
    const scheduleWave = () => {
      const waitMs = 1900 + Math.random() * 2400;
      waveTimerRef.current = window.setTimeout(() => {
        setIsWaving(true);
        waveTimerRef.current = window.setTimeout(() => {
          setIsWaving(false);
          scheduleWave();
        }, 1800 + Math.random() * 700);
      }, waitMs);
    };
    scheduleWave();
    return () => {
      if (waveTimerRef.current !== null) window.clearTimeout(waveTimerRef.current);
    };
  }, [pass.active, pass.id, hidden, reducedMotion, tabHidden]);

  // Orchestrate natural flight passes with random pauses, altitudes, and directions
  useEffect(() => {
    if (!CHRISTMAS_SLEIGH_ENABLED || hidden || reducedMotion || tabHidden) return;

    const clearTimer = () => {
      if (passTimerRef.current !== null) {
        window.clearTimeout(passTimerRef.current);
        passTimerRef.current = null;
      }
    };

    const launchPass = () => {
      const nextCount = ++passCountRef.current;
      const direction: 1 | -1 = nextCount % 2 === 1 ? 1 : -1;
      const altitudes = isMobile ? [14, 24, 34] : [13, 22, 31, 40];
      const topPct = altitudes[Math.floor(Math.random() * altitudes.length)];
      const durationMs = isMobile
        ? 10500 + Math.round(Math.random() * 2500)
        : 14500 + Math.round(Math.random() * 3500);
      const pitchDeg = direction === 1 ? -2.2 + Math.random() * 3.4 : -1.2 + Math.random() * 3.4;

      setPass({
        id: nextCount,
        direction,
        topPct,
        durationMs,
        pitchDeg,
        active: true,
      });

      passTimerRef.current = window.setTimeout(() => {
        setPass((prev) => ({ ...prev, active: false }));
        const pauseMs = 3600 + Math.round(Math.random() * 4400);
        passTimerRef.current = window.setTimeout(launchPass, pauseMs);
      }, durationMs + 350);
    };

    // Launch first festive pass promptly once the intro curtain clears
    passTimerRef.current = window.setTimeout(launchPass, 900);
    return clearTimer;
  }, [isMobile, hidden, reducedMotion, tabHidden]);

  if (!CHRISTMAS_SLEIGH_ENABLED || reducedMotion || hidden || isMobile) return null;

  const isLtr = pass.direction === 1;
  const dyPx = isLtr ? (pass.pitchDeg < 0 ? -32 : 24) : pass.pitchDeg < 0 ? 22 : -28;
  const widthPx = isMobile ? 250 : 410;
  const heightPx = Math.round(widthPx * (150 / 515));

  return (
    <div
      aria-hidden="true"
      className={`dk-sleigh-root fixed inset-0 overflow-hidden pointer-events-none select-none z-[28] transition-opacity duration-300 ${
        overShowcase ? 'opacity-0' : 'opacity-100'
      } ${tabHidden ? 'dk-sleigh-paused' : ''}`}
    >
      <style>{SLEIGH_STYLES}</style>

      {pass.active && (
        <div
          key={pass.id}
          className="absolute left-0 will-change-transform"
          style={
            {
              top: `${pass.topPct}%`,
              width: widthPx,
              height: heightPx,
              animation: `${isLtr ? 'dk-sleigh-fly-ltr' : 'dk-sleigh-fly-rtl'} ${pass.durationMs}ms linear forwards`,
              '--flight-dy': `${dyPx}px`,
            } as React.CSSProperties
          }
        >
          {/* Mirror formation cleanly when flying right-to-left */}
          <div
            style={{
              width: '100%',
              height: '100%',
              transform: `${isLtr ? 'scaleX(1)' : 'scaleX(-1)'} rotate(${pass.pitchDeg.toFixed(1)}deg)`,
              transformOrigin: 'center',
              filter: 'drop-shadow(0 12px 24px rgba(4, 9, 20, 0.36))',
            }}
          >
            <div className="dk-sleigh-float relative w-full h-full">
              {/* Gentle snowfall around the flying sleigh */}
              {SNOW_FLAKES.map((f, idx) => (
                <span
                  key={idx}
                  className="dk-sleigh-snow absolute rounded-full pointer-events-none"
                  style={
                    {
                      left: f.left,
                      top: f.top,
                      width: f.size,
                      height: f.size,
                      background: 'radial-gradient(circle, #FFFFFF 0%, rgba(220,235,255,0.2) 100%)',
                      '--dur': f.dur,
                      '--delay': f.delay,
                    } as React.CSSProperties
                  }
                />
              ))}

              {/* Complete Connected Scene: Sleigh + Gifts + Santa + 3 Flying Reindeer + Reins */}
              <svg
                viewBox="0 0 515 150"
                className="w-full h-full block overflow-visible"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Traditional 3D Velvet Red Sleigh & Suit */}
                  <linearGradient id="dkSleighRed" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#EC3B4B" />
                    <stop offset="48%" stopColor="#B91627" />
                    <stop offset="100%" stopColor="#690812" />
                  </linearGradient>
                  <radialGradient id="dkSantaSuit" cx="35%" cy="28%" r="75%">
                    <stop offset="0%" stopColor="#F04352" />
                    <stop offset="52%" stopColor="#C41A2B" />
                    <stop offset="100%" stopColor="#6E0A14" />
                  </radialGradient>

                  {/* Champagne Gold Trim & Runners (matches DuoKarma identity) */}
                  <linearGradient id="dkSleighGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F7E5B8" />
                    <stop offset="42%" stopColor="#C8A96E" />
                    <stop offset="100%" stopColor="#856530" />
                  </linearGradient>

                  {/* Volumetric White Fur */}
                  <radialGradient id="dkSleighFur" cx="38%" cy="28%" r="75%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="70%" stopColor="#F2EFE8" />
                    <stop offset="100%" stopColor="#C9C3B9" />
                  </radialGradient>

                  {/* Santa Skin */}
                  <radialGradient id="dkSleighSkin" cx="36%" cy="30%" r="75%">
                    <stop offset="0%" stopColor="#FFE5D4" />
                    <stop offset="60%" stopColor="#F4B799" />
                    <stop offset="100%" stopColor="#CF8667" />
                  </radialGradient>

                  {/* Reindeer Coats */}
                  <linearGradient id="dkDeerCoat" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A97146" />
                    <stop offset="55%" stopColor="#7C4E2B" />
                    <stop offset="100%" stopColor="#4F2E16" />
                  </linearGradient>
                  <radialGradient id="dkDeerHead" cx="38%" cy="26%" r="78%">
                    <stop offset="0%" stopColor="#B87E52" />
                    <stop offset="62%" stopColor="#80502D" />
                    <stop offset="100%" stopColor="#4D2D17" />
                  </radialGradient>
                  <linearGradient id="dkDeerBelly" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#E6D5BE" />
                    <stop offset="100%" stopColor="#C7A885" />
                  </linearGradient>

                  {/* Wrapped Gift Colors */}
                  <linearGradient id="dkGiftEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#287C64" />
                    <stop offset="100%" stopColor="#144336" />
                  </linearGradient>
                  <linearGradient id="dkGiftNavy" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2A446E" />
                    <stop offset="100%" stopColor="#121F36" />
                  </linearGradient>
                  <linearGradient id="dkGiftGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F0D89E" />
                    <stop offset="100%" stopColor="#B58E49" />
                  </linearGradient>
                </defs>

                {/* Magical champagne-gold sparkle trail streaming off the runners */}
                {SPARKLES.map((s, idx) => (
                  <g
                    key={idx}
                    className="dk-sleigh-sparkle"
                    style={
                      {
                        '--dur': s.dur,
                        '--delay': s.delay,
                        '--sy': s.sy,
                      } as React.CSSProperties
                    }
                  >
                    <circle
                      cx={s.x}
                      cy={s.y}
                      r={s.r}
                      fill={s.gold ? '#F2D99B' : '#FFFFFF'}
                      opacity={0.9}
                    />
                    <path
                      d={`M${s.x - s.r * 1.9} ${s.y} L${s.x + s.r * 1.9} ${s.y} M${s.x} ${s.y - s.r * 1.9} L${s.x} ${s.y + s.r * 1.9}`}
                      stroke={s.gold ? '#E5C680' : '#FFFFFF'}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                  </g>
                ))}

                {/* Connected Champagne-Gold Reins & Traces linking Sleigh → All 3 Reindeer */}
                <g stroke="url(#dkSleighGold)" strokeWidth="1.6" strokeLinecap="round" fill="none">
                  {/* Upper reins held by Santa flowing smoothly to each reindeer bridle */}
                  <path d="M128 78 Q192 94 282 82" opacity="0.9" />
                  <path d="M282 82 Q325 90 370 76" opacity="0.88" />
                  <path d="M370 76 Q414 84 456 70" opacity="0.85" />
                  {/* Lower pull traces connecting sleigh bow runner to harness girths */}
                  <path d="M148 103 Q204 109 266 98" strokeWidth="1.9" opacity="0.92" />
                  <path d="M266 98 Q312 100 356 92" strokeWidth="1.7" opacity="0.88" />
                  <path d="M356 92 Q402 94 442 86" strokeWidth="1.6" opacity="0.84" />
                </g>

                {/* Team of 3 Flying Animated Reindeer (Back → Middle → Lead Rudolph) */}
                <Reindeer x={232} y={76} scale={0.94} delayClass="" groupClass="dk-deer-group-0" />
                <Reindeer x={320} y={70} scale={0.97} delayClass="dk-delay-1" groupClass="dk-deer-group-1" />
                <Reindeer
                  x={408}
                  y={64}
                  scale={1.0}
                  delayClass="dk-delay-2"
                  groupClass="dk-deer-group-2"
                  isLead
                />

                {/* Traditional Red & Gold Sleigh + Presents + Waving Santa */}
                <g className="dk-sleigh-hull">
                  {/* Wrapped Christmas Presents stacked inside back of sleigh */}
                  <g>
                    {/* Navy & gold gift box */}
                    <rect x="44" y="62" width="22" height="22" rx="2.5" fill="url(#dkGiftNavy)" transform="rotate(-8 55 73)" />
                    <rect x="53" y="62" width="4" height="22" fill="url(#dkSleighGold)" transform="rotate(-8 55 73)" />
                    <rect x="44" y="71" width="22" height="4" fill="url(#dkSleighGold)" transform="rotate(-8 55 73)" />
                    {/* Emerald & gold gift box */}
                    <rect x="61" y="54" width="20" height="26" rx="2.5" fill="url(#dkGiftEmerald)" transform="rotate(6 71 67)" />
                    <rect x="69" y="54" width="4" height="26" fill="url(#dkSleighGold)" transform="rotate(6 71 67)" />
                    {/* Cute ribbon bow on top */}
                    <path d="M70 53 C64 47 62 52 70 54 C78 52 76 47 70 53 Z" fill="url(#dkSleighGold)" />
                    {/* Small gold gift */}
                    <rect x="55" y="72" width="18" height="16" rx="2" fill="url(#dkGiftGold)" />
                    <rect x="62.5" y="72" width="3" height="16" fill="#B91627" />
                  </g>

                  {/* Santa Claus seated inside the sleigh */}
                  <g>
                    {/* Santa torso */}
                    <path
                      d="M84 62 C78 68 78 82 81 92 L114 92 C116 80 112 66 104 60 Z"
                      fill="url(#dkSantaSuit)"
                    />
                    {/* Fluffy coat collar */}
                    <ellipse cx="97" cy="61" rx="13" ry="5" fill="url(#dkSleighFur)" />

                    {/* Santa waving/reins right arm */}
                    <g className={isWaving ? 'dk-santa-arm-wave' : 'dk-santa-arm-idle'}>
                      <path
                        d="M104 68 C114 70 124 72 128 76 C129 80 124 83 120 80 C114 77 109 76 104 75 Z"
                        fill="url(#dkSantaSuit)"
                      />
                      <circle cx="122" cy="77" r="4.2" fill="url(#dkSleighFur)" />
                      <circle cx="127" cy="78" r="4.1" fill="#1E2027" />
                    </g>

                    {/* Santa Head & Face */}
                    <circle cx="99" cy="48" r="11.5" fill="url(#dkSleighSkin)" />
                    <circle cx="104" cy="51" r="2.8" fill="#E86E6A" opacity="0.45" />
                    {/* Fluffy cloud beard & mustache */}
                    <path
                      d="M88 50 C88 58 94 64 102 64 C109 64 113 58 111 52 C106 55 96 54 88 50 Z"
                      fill="url(#dkSleighFur)"
                    />
                    <path
                      d="M97 52 C101 50 107 52 109 55 C104 56 100 55 97 52 Z"
                      fill="url(#dkSleighFur)"
                    />
                    {/* Friendly eye & glossy button nose */}
                    <circle cx="102.5" cy="46.2" r="1.45" fill="#1F1714" />
                    <circle cx="103" cy="45.7" r="0.5" fill="#FFFFFF" />
                    <circle cx="108.5" cy="49.5" r="2.6" fill="#E37C6E" />
                    <circle cx="108" cy="48.8" r="0.85" fill="rgba(255,255,255,0.65)" />

                    {/* Curved Red Velvet Hat + Swaying Pom-Pom */}
                    <path
                      d="M88 43 C89 31 98 28 106 32 C100 33 93 34 86 38 C80 41 75 45 73 49 C78 46 84 44 88 43 Z"
                      fill="url(#dkSantaSuit)"
                    />
                    <g className="dk-sleigh-pom">
                      <circle cx="72" cy="49" r="4.2" fill="url(#dkSleighFur)" />
                      <circle cx="71" cy="48" r="1.3" fill="#FFFFFF" />
                    </g>
                    <path
                      d="M87 43 C87 38 93 36 100 37 C106 37 111 39 111 43 C111 45.5 107 46 99 45.5 C92 46 87 45 87 43 Z"
                      fill="url(#dkSleighFur)"
                    />
                  </g>

                  {/* Ornate Champagne-Gold Sleigh Runners & Struts */}
                  <g stroke="url(#dkSleighGold)" strokeLinecap="round" strokeLinejoin="round" fill="none">
                    {/* Main curved runner */}
                    <path
                      d="M28 122 C36 128 60 129 102 128 C128 127 148 122 158 112 C164 106 164 98 158 95 C154 93 150 96 151 100"
                      strokeWidth="4.2"
                    />
                    {/* Subtle runner inner highlight */}
                    <path
                      d="M36 124 C60 127 112 127 144 120"
                      stroke="#FFF4D6"
                      strokeWidth="1"
                      opacity="0.65"
                    />
                    {/* Vertical curved struts */}
                    <path d="M58 126 L56 108" strokeWidth="3.2" />
                    <path d="M126 124 L130 105" strokeWidth="3.2" />
                  </g>

                  {/* Sleigh Body Hull */}
                  <path
                    d="M30 82 C34 99 42 114 58 116 L124 116 C140 116 150 106 152 88 C144 92 135 90 129 82 C122 86 100 88 78 86 C58 84 44 74 34 72 C29 71 28 77 30 82 Z"
                    fill="url(#dkSleighRed)"
                  />
                  {/* Glossy golden side scroll flourish */}
                  <path
                    d="M42 94 C54 107 78 110 106 107 C124 105 138 100 144 93"
                    stroke="url(#dkSleighGold)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M52 104 C56 97 66 96 68 102 C69 106 64 108 61 105"
                    stroke="url(#dkSleighGold)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Sculpted Champagne-Gold Top Trim Rim */}
                  <path
                    d="M30 74 C38 72 52 81 74 84 C98 87 120 85 129 80 C134 88 144 91 153 86"
                    stroke="url(#dkSleighGold)"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Specular rim highlight on red body */}
                  <path
                    d="M38 86 C52 96 80 99 114 96"
                    stroke="rgba(255, 200, 205, 0.28)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* Golden front lantern hanging on bow */}
                  <circle cx="151" cy="88" r="2.2" fill="url(#dkSleighGold)" />
                  <rect x="148.5" y="90" width="5" height="6.5" rx="1.4" fill="#FFE6A8" stroke="#9B793E" strokeWidth="0.9" />
                  <circle cx="151" cy="93.2" r="5" fill="rgba(255, 224, 148, 0.28)" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
