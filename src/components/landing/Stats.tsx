import { useState, useEffect, useRef, type MouseEvent } from 'react';
import { m as motion, animate, useInView, useReducedMotion } from 'framer-motion';
import { COLORS } from './ui/theme';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface MetricItem {
  id: string;
  label: string;
  description: string;
  value?: number;
  padLength?: number;
  suffix?: string;
  symbol?: string;
}

const METRICS: MetricItem[] = [
  {
    id: 'products-in-production',
    value: 4,
    padLength: 2,
    label: 'Products in Production',
    description: 'Real software running in production environments.',
  },
  {
    id: 'features-engineered',
    value: 30,
    suffix: '+',
    label: 'Features Engineered',
    description: 'Functional capabilities built into our products.',
  },
  {
    id: 'built-to-evolve',
    symbol: '∞',
    label: 'Built to Evolve',
    description: 'Products designed for continuous development.',
  },
  {
    id: 'engineering-standard',
    value: 1,
    padLength: 2,
    label: 'Engineering Standard',
    description: 'One consistent standard across every product.',
  },
];

const GOLD_TEXT_STYLE = {
  backgroundImage: 'linear-gradient(135deg, #EFE0BE 0%, #C5A46D 52%, #9A7B46 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: COLORS.accent,
} as const;

const formatMetricNumber = (val: number, padLength: number) =>
  padLength > 0 ? String(val).padStart(padLength, '0') : String(val);

function MetricNumeral({
  metric,
  delay = 0,
}: {
  metric: MetricItem;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();

  const target = metric.value ?? 0;
  const padLength = metric.padLength ?? 0;

  const [displayValue, setDisplayValue] = useState<string>(() =>
    prefersReducedMotion
      ? formatMetricNumber(target, padLength)
      : formatMetricNumber(0, padLength)
  );

  useEffect(() => {
    if (metric.symbol !== undefined) return;

    if (prefersReducedMotion) {
      setDisplayValue(formatMetricNumber(target, padLength));
      return;
    }

    if (!inView) return;

    const duration = target >= 20 ? 1.05 : target >= 4 ? 0.75 : 0.55;
    const controls = animate(0, target, {
      duration,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(formatMetricNumber(Math.round(latest), padLength));
      },
    });

    return () => controls.stop();
  }, [inView, prefersReducedMotion, target, padLength, delay, metric.symbol]);

  if (metric.symbol !== undefined) {
    return (
      <div ref={ref} className="min-h-[56px] sm:min-h-[68px] flex items-center">
        <motion.span
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          animate={inView || prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
          aria-label={metric.symbol}
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(54px, 5.4vw, 72px)',
            lineHeight: 0.95,
            fontWeight: 400,
            display: 'inline-block',
            ...GOLD_TEXT_STYLE,
          }}
        >
          {metric.symbol}
        </motion.span>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="min-h-[56px] sm:min-h-[68px] flex items-baseline"
      style={{
        fontFamily: "'Fraunces', serif",
        fontSize: 'clamp(48px, 5vw, 68px)',
        lineHeight: 1,
        fontWeight: 400,
        letterSpacing: '-0.02em',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span style={GOLD_TEXT_STYLE}>{displayValue}</span>
      {metric.suffix && (
        <span
          style={{
            fontSize: '0.58em',
            marginLeft: 3,
            fontWeight: 400,
            ...GOLD_TEXT_STYLE,
          }}
        >
          {metric.suffix}
        </span>
      )}
    </div>
  );
}

function MetricCard({ metric, index }: { metric: MetricItem; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <Reveal delay={index * 0.08} className="h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        className="group relative h-full flex flex-col justify-between rounded-2xl border border-[#292720] p-7 sm:p-8 overflow-hidden transition-[border-color,transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-[#C5A46D]/45 hover:shadow-[0_14px_36px_-18px_rgba(0,0,0,0.85),0_0_24px_-12px_rgba(197,164,109,0.18)]"
        style={{
          background: `linear-gradient(180deg, rgba(255, 255, 255, 0.02) 0%, rgba(255, 255, 255, 0) 100%), ${COLORS.surface}`,
        }}
      >
        {/* Subtle cursor-tracked metallic lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgba(197, 164, 109, 0.09), transparent 72%)',
          }}
        />

        {/* Subtle top rim metallic sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'linear-gradient(90deg, transparent 8%, rgba(229, 207, 160, 0.55) 50%, transparent 92%)',
          }}
        />

        <div className="relative z-10 pb-6">
          <MetricNumeral metric={metric} delay={index * 0.08} />
        </div>

        <div className="relative z-10">
          <div className="mb-5 h-px w-full bg-[#292720] transition-colors duration-300 group-hover:bg-[#C5A46D]/25" />
          <h3
            className="mb-2 text-[15.5px] font-semibold tracking-[-0.01em]"
            style={{
              fontFamily: "'Inter', sans-serif",
              color: COLORS.text,
              lineHeight: 1.35,
            }}
          >
            {metric.label}
          </h3>
          <p
            className="m-0 text-[13.5px]"
            style={{
              fontFamily: "'Inter', sans-serif",
              color: COLORS.secondary,
              lineHeight: 1.6,
            }}
          >
            {metric.description}
          </p>
        </div>
      </div>
    </Reveal>
  );
}

export function Stats() {
  return (
    <section
      aria-labelledby="metrics-heading"
      className="px-[5%] py-20 sm:py-28 lg:py-32"
      style={{
        background: COLORS.bg,
        borderTop: `1px solid ${COLORS.line}`,
        borderBottom: `1px solid ${COLORS.line}`,
      }}
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <div className="mb-12 sm:mb-16">
            <Eyebrow>Engineering Metrics</Eyebrow>
            <h2
              id="metrics-heading"
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 400,
                fontSize: 'clamp(28px, 3.6vw, 46px)',
                color: COLORS.text,
                lineHeight: 1.15,
                letterSpacing: '-0.015em',
                maxWidth: 680,
                margin: 0,
              }}
            >
              Built with purpose. Engineered to scale.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 items-stretch">
          {METRICS.map((metric, index) => (
            <MetricCard key={metric.id} metric={metric} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
