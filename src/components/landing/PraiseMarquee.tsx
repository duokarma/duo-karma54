import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface WaveStatement {
  text: string;
  serif: boolean;
  tone: 'champagne' | 'bronze';
}

const STATEMENTS: WaveStatement[] = [
  { text: 'Built around real problems', serif: true, tone: 'champagne' },
  { text: 'Designed for real people', serif: false, tone: 'bronze' },
  { text: 'Engineered to scale', serif: true, tone: 'champagne' },
  { text: 'Software with purpose', serif: false, tone: 'bronze' },
  { text: 'Business, reimagined', serif: true, tone: 'champagne' },
  { text: 'Systems that work', serif: false, tone: 'bronze' },
];

interface WaveConfig {
  period: number;      // Total horizontal repeat width (exact multiple of wavelength)
  wavelength: number;  // Length of one full S-wave cycle
  amplitude: number;   // Vertical peak displacement
  height: number;      // Stage & SVG height
  ribbonWidth: number; // Thickness of the continuous ribbon
}

const DESKTOP_WAVE: WaveConfig = {
  period: 2160,
  wavelength: 1080,
  amplitude: 68,
  height: 330,
  ribbonWidth: 112,
};

const MOBILE_WAVE: WaveConfig = {
  period: 1680,
  wavelength: 560,
  amplitude: 40,
  height: 230,
  ribbonWidth: 76,
};

interface ArcSample {
  x: number;
  y: number;
  angleDeg: number;
  s: number;
}

function buildWaveLookup(cfg: WaveConfig): {
  samples: ArcSample[];
  totalArcLength: number;
  pathD: string;
} {
  const step = 10;
  const totalWidth = cfg.period * 2;
  const cy = cfg.height / 2;
  const k = (2 * Math.PI) / cfg.wavelength;

  const samples: ArcSample[] = [];
  const pathParts: string[] = [];

  let cumS = 0;
  let prevX = 0;
  let prevY = cy;

  for (let x = 0; x <= totalWidth; x += step) {
    const y = cy + cfg.amplitude * Math.sin(k * x);
    const dydx = cfg.amplitude * k * Math.cos(k * x);
    const angleDeg = (Math.atan2(dydx, 1) * 180) / Math.PI;

    if (x > 0) {
      cumS += Math.hypot(x - prevX, y - prevY);
    }

    if (x <= cfg.period) {
      samples.push({ x, y, angleDeg, s: cumS });
    }

    pathParts.push(`${x === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(2)}`);
    prevX = x;
    prevY = y;
  }

  return {
    samples,
    totalArcLength: samples[samples.length - 1]?.s ?? cfg.period,
    pathD: pathParts.join(' '),
  };
}

function sampleAtArcLength(samples: ArcSample[], targetS: number): ArcSample {
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s < targetS) lo = mid + 1;
    else hi = mid;
  }
  const b = samples[lo];
  const a = samples[Math.max(0, lo - 1)];
  const span = b.s - a.s;
  const t = span > 0 ? (targetS - a.s) / span : 0;

  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angleDeg: a.angleDeg + (b.angleDeg - a.angleDeg) * t,
    s: targetS,
  };
}

export function PraiseMarquee() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const cfg = isMobile ? MOBILE_WAVE : DESKTOP_WAVE;
  const { samples, totalArcLength, pathD } = useMemo(() => buildWaveLookup(cfg), [cfg]);

  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pillWidths, setPillWidths] = useState<number[]>(() =>
    STATEMENTS.map((s) => (isMobile ? 140 + s.text.length * 4.4 : 170 + s.text.length * 5.2))
  );

  const measurePills = () => {
    const widths = STATEMENTS.map((_, idx) => measureRefs.current[idx]?.offsetWidth ?? 210);
    setPillWidths(widths);
  };

  useLayoutEffect(() => {
    measurePills();
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) measurePills();
    });
    return () => {
      cancelled = true;
    };
  }, [isMobile]);

  const placedPills = useMemo(() => {
    const totalPillWidth = pillWidths.reduce((acc, w) => acc + w, 0);
    const gap = Math.max(isMobile ? 42 : 56, (totalArcLength - totalPillWidth) / STATEMENTS.length);
    let cursor = gap * 0.5;

    return STATEMENTS.map((item, idx) => {
      const w = pillWidths[idx] ?? 210;
      const centerS = (cursor + w / 2) % totalArcLength;
      const pt = sampleAtArcLength(samples, centerS);
      cursor += w + gap;
      return { item, idx, pt };
    });
  }, [pillWidths, totalArcLength, samples, isMobile]);

  const stripWidth = cfg.period * 2;
  const durationSec = isMobile ? 36 : 42;

  return (
    <section
      aria-label="What we believe in"
      className="relative w-full overflow-hidden border-y border-[#E2DFD7] py-20 sm:py-24 md:py-28"
      style={{
        background: 'linear-gradient(180deg, #F6F5F1 0%, #F1EFEA 50%, #EDF2EE 100%)',
      }}
    >
      <style>{`
        @keyframes dkWaveRibbonLoop {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dk-wave-strip {
            animation: none !important;
            transform: translate3d(-10%, 0, 0) !important;
          }
        }
      `}</style>

      {/* Offscreen sizer to measure exact rendered pill widths */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-[9999px] left-0 flex gap-2 opacity-0"
      >
        {STATEMENTS.map((item, idx) => (
          <div
            key={item.text}
            ref={(el) => {
              measureRefs.current[idx] = el;
            }}
            className="whitespace-nowrap px-5 sm:px-7 py-2 sm:py-2.5 rounded-full text-[14px] sm:text-[17.5px] leading-none"
            style={{
              fontFamily: item.serif ? "'Fraunces', serif" : "'Inter', sans-serif",
              fontStyle: item.serif ? 'italic' : 'normal',
              fontWeight: 500,
              letterSpacing: item.serif ? '-0.015em' : '-0.01em',
            }}
          >
            {item.text}
          </div>
        ))}
      </div>

      {/* Section Header */}
      <div className="max-w-[1240px] mx-auto px-6 sm:px-10 mb-8 sm:mb-12 text-center">
        <Reveal>
          <div className="flex flex-col items-center">
            <Eyebrow accentColor="#7C6545">What we believe in</Eyebrow>
            <h2
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 400,
                fontSize: 'clamp(1.85rem, 3.5vw, 3.05rem)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
              }}
              className="mt-4 text-[#181715] max-w-[680px]"
            >
              Good software is built with intention.
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Flowing Wave Ribbon Stage */}
      <div
        className="relative w-full overflow-hidden select-none"
        style={{ height: cfg.height }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 md:w-36 z-20"
          style={{
            background: 'linear-gradient(to right, #F2F0EC 0%, rgba(242,240,236,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 md:w-36 z-20"
          style={{
            background: 'linear-gradient(to left, #F2F0EC 0%, rgba(242,240,236,0) 100%)',
          }}
        />

        <div
          className="dk-wave-strip relative will-change-transform"
          style={{
            width: stripWidth,
            height: cfg.height,
            animation: `dkWaveRibbonLoop ${durationSec}s linear infinite`,
          }}
        >
          <svg
            width={stripWidth}
            height={cfg.height}
            viewBox={`0 0 ${stripWidth} ${cfg.height}`}
            fill="none"
            aria-hidden="true"
            className="block"
          >
            <defs>
              <linearGradient id="dkRibbonBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1A202B" />
                <stop offset="25%" stopColor="#202736" />
                <stop offset="50%" stopColor="#1A202B" />
                <stop offset="75%" stopColor="#202736" />
                <stop offset="100%" stopColor="#1A202B" />
              </linearGradient>
            </defs>

            {/* Hairline champagne-bronze edge */}
            <path
              d={pathD}
              stroke="rgba(185, 160, 120, 0.24)"
              strokeWidth={cfg.ribbonWidth + 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Main deep charcoal/navy wave ribbon */}
            <path
              d={pathD}
              stroke="url(#dkRibbonBody)"
              strokeWidth={cfg.ribbonWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Subtle centerline trace */}
            <path
              d={pathD}
              stroke="rgba(185, 160, 120, 0.16)"
              strokeWidth={1.2}
              strokeDasharray="6 10"
              strokeLinecap="round"
            />
          </svg>

          {[0, 1].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx === 1}
              className="contents"
            >
              {placedPills.map(({ item, idx, pt }) => {
                const x = pt.x + copyIdx * cfg.period;
                const isChampagne = item.tone === 'champagne';

                return (
                  <div
                    key={`${copyIdx}-${idx}`}
                    style={{
                      position: 'absolute',
                      left: x,
                      top: pt.y,
                      transform: `translate(-50%, -50%) rotate(${pt.angleDeg.toFixed(2)}deg)`,
                      backgroundColor: isChampagne ? '#C5B08B' : '#B1966B',
                      color: '#111318',
                      border: '1px solid rgba(241, 241, 239, 0.2)',
                      boxShadow: '0 8px 20px -6px rgba(0, 0, 0, 0.55)',
                      fontFamily: item.serif ? "'Fraunces', serif" : "'Inter', sans-serif",
                      fontStyle: item.serif ? 'italic' : 'normal',
                      fontWeight: 500,
                      letterSpacing: item.serif ? '-0.015em' : '-0.01em',
                    }}
                    className="whitespace-nowrap px-5 sm:px-7 py-2 sm:py-2.5 rounded-full text-[14px] sm:text-[17.5px] leading-none"
                  >
                    {item.text}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
