import React from 'react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface MarqueeStatement {
  text: string;
  italic?: boolean;
  emphasis?: boolean;
}

const STATEMENTS_ROW_1: MarqueeStatement[] = [
  { text: 'Built around real problems', emphasis: true },
  { text: 'Designed for real people', italic: true },
  { text: 'Engineered to scale', emphasis: false },
  { text: 'Made for everyday use', emphasis: true },
  { text: 'Simple experiences. Powerful systems.', italic: true },
];

const STATEMENTS_ROW_2: MarqueeStatement[] = [
  { text: 'Simple experiences. Powerful systems.', emphasis: true },
  { text: 'Engineered to scale', italic: true },
  { text: 'Built around real problems', emphasis: false },
  { text: 'Designed for real people', emphasis: true },
  { text: 'Made for everyday use', italic: true },
];

function MarqueeTrack({
  items,
  direction = 'left',
  duration = 46,
}: {
  items: MarqueeStatement[];
  direction?: 'left' | 'right';
  duration?: number;
}) {
  const animName = direction === 'left' ? 'dkBeliefLeft' : 'dkBeliefRight';

  return (
    <div className="relative w-full overflow-hidden py-2 sm:py-2.5 select-none">
      <div
        className="dk-marquee-track flex items-center w-max"
        style={{
          animation: `${animName} ${duration}s linear infinite`,
          willChange: 'transform',
        }}
      >
        {[0, 1].map((copyIdx) => (
          <div key={copyIdx} className="flex items-center shrink-0">
            {items.map((item, i) => (
              <React.Fragment key={`${copyIdx}-${i}`}>
                <span
                  className={`whitespace-nowrap leading-[1.15] tracking-[-0.02em] px-4 sm:px-7 text-[clamp(1.65rem,3.6vw,3.15rem)] ${
                    item.italic
                      ? 'font-light italic text-[#D2B47E]'
                      : item.emphasis
                        ? 'font-medium text-[#F5F2EB]'
                        : 'font-light text-[#C8C3B8]'
                  }`}
                  style={{
                    fontFamily: item.italic ? "'Fraunces', serif" : "'Inter', sans-serif",
                  }}
                >
                  {item.text}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-1.5 rounded-full bg-[#C5A46D]/45 mx-2 sm:mx-4 shrink-0"
                />
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PraiseMarquee() {
  return (
    <section
      aria-label="What we believe in"
      className="relative w-full overflow-hidden border-y border-white/[0.06] py-24 sm:py-28 md:py-36"
      style={{
        background:
          'linear-gradient(180deg, #0A0A09 0%, #070B13 50%, #0A0A09 100%)',
      }}
    >
      <style>{`
        @keyframes dkBeliefLeft {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes dkBeliefRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .dk-marquee-track {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Section Header */}
      <div className="max-w-[1240px] mx-auto px-6 sm:px-10 mb-14 sm:mb-16 md:mb-20 text-center">
        <Reveal>
          <div className="flex flex-col items-center">
            <Eyebrow>What we believe in</Eyebrow>
            <h2
              style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 400,
                fontSize: 'clamp(1.9rem, 3.6vw, 3.1rem)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
              }}
              className="mt-4 text-[#F5F2EB] max-w-[680px]"
            >
              Good software is built with intention.
            </h2>
          </div>
        </Reveal>
      </div>

      {/* Marquee Stage with Soft Viewport Edge Vignettes */}
      <div className="relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 md:w-40 z-10"
          style={{
            background: 'linear-gradient(to right, #080A0F 0%, rgba(8,10,15,0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 md:w-40 z-10"
          style={{
            background: 'linear-gradient(to left, #080A0F 0%, rgba(8,10,15,0) 100%)',
          }}
        />

        <div className="flex flex-col gap-3 sm:gap-5 md:gap-6">
          <MarqueeTrack items={STATEMENTS_ROW_1} direction="left" duration={48} />
          <MarqueeTrack items={STATEMENTS_ROW_2} direction="right" duration={54} />
        </div>
      </div>
    </section>
  );
}
