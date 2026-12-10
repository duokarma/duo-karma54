import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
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

interface WaveHarmonic {
  amplitude: number;  // Vertical displacement (px)
  wavelength: number; // Spatial wavelength (px)
  speed: number;      // Horizontal phase velocity (px/s, negative = leftward)
  phase: number;      // Initial phase offset (rad)
}

interface WaveConfig {
  height: number;       // Stage & SVG height (px)
  ribbonWidth: number;  // Continuous ribbon stroke thickness (px)
  pillSpeed: number;    // Arc-length travel speed of pills (px/s)
  pillGap: number;      // Arc-length gap between adjacent pills (px)
  harmonics: readonly [WaveHarmonic, WaveHarmonic];
}

const DESKTOP_WAVE: WaveConfig = {
  height: 330,
  ribbonWidth: 112,
  pillSpeed: 48,
  pillGap: 58,
  harmonics: [
    { amplitude: 42, wavelength: 940, speed: -135, phase: 0 },
    { amplitude: 11, wavelength: 640, speed: 52, phase: 1.1 },
  ],
};

const MOBILE_WAVE: WaveConfig = {
  height: 230,
  ribbonWidth: 76,
  pillSpeed: 38,
  pillGap: 42,
  harmonics: [
    { amplitude: 24, wavelength: 560, speed: -95, phase: 0 },
    { amplitude: 6, wavelength: 390, speed: 36, phase: 1.1 },
  ],
};

interface ArcSample {
  x: number;
  s: number;
}

function evaluateWave(x: number, t: number, cfg: WaveConfig): { y: number; dydx: number } {
  const cy = cfg.height / 2;
  let y = cy;
  let dydx = 0;

  for (let i = 0; i < cfg.harmonics.length; i++) {
    const h = cfg.harmonics[i];
    const k = (2 * Math.PI) / h.wavelength;
    const theta = k * (x - h.speed * t) + h.phase;
    y += h.amplitude * Math.sin(theta);
    dydx += h.amplitude * k * Math.cos(theta);
  }

  return { y, dydx };
}

function buildWavePath(stageWidth: number, t: number, cfg: WaveConfig): string {
  const xMin = -80;
  const xMax = stageWidth + 80;
  const step = 36;

  let prevX = xMin;
  let prev = evaluateWave(prevX, t, cfg);
  const parts: string[] = [`M ${prevX.toFixed(1)} ${prev.y.toFixed(2)}`];

  while (prevX < xMax) {
    const nextX = Math.min(xMax, prevX + step);
    const third = (nextX - prevX) / 3;
    const next = evaluateWave(nextX, t, cfg);

    const cp1x = prevX + third;
    const cp1y = prev.y + third * prev.dydx;
    const cp2x = nextX - third;
    const cp2y = next.y - third * next.dydx;

    parts.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(2)} ${cp2x.toFixed(1)} ${cp2y.toFixed(2)} ${nextX.toFixed(1)} ${next.y.toFixed(2)}`
    );

    prevX = nextX;
    prev = next;
  }

  return parts.join(' ');
}

function findXAtArcLength(samples: ArcSample[], count: number, targetS: number): number {
  let lo = 0;
  let hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s < targetS) lo = mid + 1;
    else hi = mid;
  }
  const b = samples[lo];
  const a = samples[Math.max(0, lo - 1)];
  const span = b.s - a.s;
  const frac = span > 0 ? (targetS - a.s) / span : 0;
  return a.x + (b.x - a.x) * frac;
}

export function PraiseMarquee() {
  const gradientId = useId();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    mobileMq.addEventListener('change', onMobileChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      mobileMq.removeEventListener('change', onMobileChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const cfg = isMobile ? MOBILE_WAVE : DESKTOP_WAVE;

  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pillWidths, setPillWidths] = useState<number[]>(() =>
    STATEMENTS.map((s) => (isMobile ? 140 + s.text.length * 4.4 : 170 + s.text.length * 5.2))
  );

  useLayoutEffect(() => {
    const measurePills = () => {
      const widths = STATEMENTS.map((s, idx) => {
        const measured = measureRefs.current[idx]?.offsetWidth;
        if (measured && measured > 0) return measured;
        return isMobile ? 140 + s.text.length * 4.4 : 170 + s.text.length * 5.2;
      });
      setPillWidths((prev) =>
        prev.length === widths.length && prev.every((w, i) => w === widths[i]) ? prev : widths
      );
    };

    measurePills();
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) measurePills();
    });
    const smMq = window.matchMedia('(min-width: 640px)');
    smMq.addEventListener('change', measurePills);
    return () => {
      cancelled = true;
      smMq.removeEventListener('change', measurePills);
    };
  }, [isMobile]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const edgePathRef = useRef<SVGPathElement | null>(null);
  const bodyPathRef = useRef<SVGPathElement | null>(null);
  const centerPathRef = useRef<SVGPathElement | null>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [stageWidth, setStageWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const stageWidthRef = useRef<number>(stageWidth);

  const singleSetLength = useMemo(
    () => pillWidths.reduce((acc, w) => acc + w + cfg.pillGap, 0),
    [pillWidths, cfg.pillGap]
  );

  const maxPillWidth = useMemo(() => Math.max(...pillWidths, 240), [pillWidths]);

  const copies = useMemo(() => {
    const pad = Math.max(360, maxPillWidth * 0.8 + 120);
    const visibleSpan = (stageWidth + 2 * pad) * 1.15;
    return Math.max(2, Math.ceil((visibleSpan + 480) / Math.max(1, singleSetLength)));
  }, [stageWidth, maxPillWidth, singleSetLength]);

  const ringLayout = useMemo(() => {
    const totalPills = copies * STATEMENTS.length;
    const baseOffsets = new Float64Array(totalPills);
    let cursor = 0;
    for (let i = 0; i < totalPills; i++) {
      const w = pillWidths[i % STATEMENTS.length] ?? 210;
      baseOffsets[i] = cursor + w / 2;
      cursor += w + cfg.pillGap;
    }
    return { baseOffsets, cycleLength: cursor, totalPills };
  }, [copies, pillWidths, cfg.pillGap]);

  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const maxPillWidthRef = useRef(maxPillWidth);
  maxPillWidthRef.current = maxPillWidth;
  const ringLayoutRef = useRef(ringLayout);
  ringLayoutRef.current = ringLayout;

  const waveTimeRef = useRef(0);
  const pillTravelRef = useRef(0);
  const samplesPoolRef = useRef<ArcSample[]>([]);
  const isVisibleRef = useRef(true);

  const renderFrame = (waveTime: number, pillTravel: number) => {
    const width = stageWidthRef.current;
    const currentCfg = cfgRef.current;
    const layout = ringLayoutRef.current;
    if (width <= 0) return;

    const pathD = buildWavePath(width, waveTime, currentCfg);
    edgePathRef.current?.setAttribute('d', pathD);
    bodyPathRef.current?.setAttribute('d', pathD);
    centerPathRef.current?.setAttribute('d', pathD);

    const sampleStep = 8;
    const pad = Math.max(360, maxPillWidthRef.current * 0.8 + 120);
    const xMin = -Math.ceil(pad / sampleStep) * sampleStep;
    const xMax = Math.ceil((width + pad) / sampleStep) * sampleStep;
    const count = Math.floor((xMax - xMin) / sampleStep) + 1;

    const samples = samplesPoolRef.current;
    while (samples.length < count) {
      samples.push({ x: 0, s: 0 });
    }

    let cumS = 0;
    let prevX = xMin;
    let prevY = evaluateWave(xMin, waveTime, currentCfg).y;
    const zeroIdx = Math.round(-xMin / sampleStep);

    for (let i = 0; i < count; i++) {
      const x = xMin + i * sampleStep;
      const { y } = evaluateWave(x, waveTime, currentCfg);
      if (i > 0) {
        cumS += Math.hypot(x - prevX, y - prevY);
      }
      samples[i].x = x;
      samples[i].s = cumS;
      prevX = x;
      prevY = y;
    }

    const sZero = samples[zeroIdx]?.s ?? 0;
    const sMinVisible = samples[0].s - sZero;
    const sMaxVisible = samples[count - 1].s - sZero;
    const { baseOffsets, cycleLength, totalPills } = layout;

    for (let i = 0; i < totalPills; i++) {
      const el = pillRefs.current[i];
      if (!el) continue;

      const raw = baseOffsets[i] - pillTravel - sMinVisible;
      const wrappedS = (((raw % cycleLength) + cycleLength) % cycleLength) + sMinVisible;

      if (wrappedS > sMaxVisible) {
        el.style.opacity = '0';
        el.style.transform = 'translate3d(-9999px, 0px, 0)';
        continue;
      }

      const x = findXAtArcLength(samples, count, wrappedS + sZero);
      const { y, dydx } = evaluateWave(x, waveTime, currentCfg);
      const angleDeg = (Math.atan2(dydx, 1) * 180) / Math.PI;

      el.style.opacity = '1';
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(2)}deg)`;
    }
  };

  // Track stage width cleanly without restarting the animation timeline
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const syncWidth = (nextWidth: number) => {
      if (nextWidth <= 0) return;
      stageWidthRef.current = nextWidth;
      if (svgRef.current) {
        svgRef.current.setAttribute('width', String(nextWidth));
        svgRef.current.setAttribute('viewBox', `0 0 ${nextWidth} ${cfgRef.current.height}`);
      }
      setStageWidth((prev) => (Math.abs(prev - nextWidth) >= 1 ? nextWidth : prev));
    };

    syncWidth(stageEl.clientWidth || window.innerWidth);

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const measured = entries[0]?.contentRect.width;
      if (measured && measured > 0) {
        syncWidth(measured);
        renderFrame(waveTimeRef.current, pillTravelRef.current);
      }
    });
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, []);

  // Pause offscreen to save mobile battery while keeping motion continuous whenever visible
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '200px 0px' }
    );
    observer.observe(stageEl);
    return () => observer.disconnect();
  }, []);

  // Render immediately on layout/config changes and drive continuous rAF wave loop
  useLayoutEffect(() => {
    if (svgRef.current) {
      svgRef.current.setAttribute('width', String(stageWidthRef.current));
      svgRef.current.setAttribute('viewBox', `0 0 ${stageWidthRef.current} ${cfg.height}`);
    }
    renderFrame(waveTimeRef.current, pillTravelRef.current);
  }, [cfg, ringLayout, stageWidth]);

  useEffect(() => {
    if (prefersReducedMotion) {
      renderFrame(waveTimeRef.current, pillTravelRef.current);
      return;
    }

    let rafId = 0;
    let lastTimestamp: number | null = null;

    const tick = (now: number) => {
      if (lastTimestamp !== null) {
        const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
        if (isVisibleRef.current && !document.hidden) {
          waveTimeRef.current += dt;
          pillTravelRef.current += cfgRef.current.pillSpeed * dt;
          renderFrame(waveTimeRef.current, pillTravelRef.current);
        }
      }
      lastTimestamp = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const initialPathD = useMemo(
    () => buildWavePath(stageWidth, waveTimeRef.current, cfg),
    [stageWidth, cfg]
  );

  return (
    <section
      aria-label="What we believe in"
      className="relative w-full overflow-hidden border-y border-[#E2DFD7] py-20 sm:py-24 md:py-28"
      style={{
        background: 'linear-gradient(180deg, #F6F5F1 0%, #F1EFEA 50%, #EDF2EE 100%)',
      }}
    >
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
        ref={stageRef}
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

        <svg
          ref={svgRef}
          width={stageWidth}
          height={cfg.height}
          viewBox={`0 0 ${stageWidth} ${cfg.height}`}
          fill="none"
          aria-hidden="true"
          className="block w-full"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1A202B" />
              <stop offset="25%" stopColor="#202736" />
              <stop offset="50%" stopColor="#1A202B" />
              <stop offset="75%" stopColor="#202736" />
              <stop offset="100%" stopColor="#1A202B" />
            </linearGradient>
          </defs>

          {/* Hairline champagne-bronze edge */}
          <path
            ref={edgePathRef}
            d={initialPathD}
            stroke="rgba(185, 160, 120, 0.24)"
            strokeWidth={cfg.ribbonWidth + 2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Main deep charcoal/navy wave ribbon */}
          <path
            ref={bodyPathRef}
            d={initialPathD}
            stroke={`url(#${gradientId})`}
            strokeWidth={cfg.ribbonWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle centerline trace */}
          <path
            ref={centerPathRef}
            d={initialPathD}
            stroke="rgba(185, 160, 120, 0.16)"
            strokeWidth={1.2}
            strokeDasharray="6 10"
            strokeLinecap="round"
          />
        </svg>

        {Array.from({ length: copies }, (_, copyIdx) =>
          STATEMENTS.map((item, stmtIdx) => {
            const pillIdx = copyIdx * STATEMENTS.length + stmtIdx;
            const isChampagne = item.tone === 'champagne';

            return (
              <div
                key={`${copyIdx}-${stmtIdx}`}
                ref={(el) => {
                  pillRefs.current[pillIdx] = el;
                }}
                aria-hidden={copyIdx > 0}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  opacity: 0,
                  backgroundColor: isChampagne ? '#C5B08B' : '#B1966B',
                  color: '#111318',
                  border: '1px solid rgba(241, 241, 239, 0.2)',
                  boxShadow: '0 8px 20px -6px rgba(0, 0, 0, 0.55)',
                  fontFamily: item.serif ? "'Fraunces', serif" : "'Inter', sans-serif",
                  fontStyle: item.serif ? 'italic' : 'normal',
                  fontWeight: 500,
                  letterSpacing: item.serif ? '-0.015em' : '-0.01em',
                }}
                className="whitespace-nowrap px-5 sm:px-7 py-2 sm:py-2.5 rounded-full text-[14px] sm:text-[17.5px] leading-none will-change-transform"
              >
                {item.text}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
