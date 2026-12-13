import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface PhilosophyPrinciple {
  index: string;
  text: string;
  tag: string;
  serif: boolean;
  italic?: boolean;
  layoutClass: string;
  surfaceClass: string;
  sizeClass: string;
}

const PRINCIPLES: PhilosophyPrinciple[] = [
  {
    index: '01',
    text: 'Built around real problems',
    tag: 'Clarity First',
    serif: true,
    italic: true,
    layoutClass: 'md:col-span-7 lg:col-span-7',
    surfaceClass: 'dk-belief-card--ivory',
    sizeClass: 'text-[clamp(1.65rem,2.9vw,2.65rem)] leading-[1.12]',
  },
  {
    index: '02',
    text: 'Designed for real people',
    tag: 'Human Craft',
    serif: false,
    layoutClass: 'md:col-span-5 lg:col-span-5 lg:mt-10',
    surfaceClass: 'dk-belief-card--glass',
    sizeClass: 'text-[clamp(1.4rem,2.2vw,2.05rem)] leading-[1.18]',
  },
  {
    index: '03',
    text: 'Engineered to scale',
    tag: 'Architecture',
    serif: true,
    layoutClass: 'md:col-span-5 lg:col-span-5',
    surfaceClass: 'dk-belief-card--champagne',
    sizeClass: 'text-[clamp(1.5rem,2.4vw,2.2rem)] leading-[1.15]',
  },
  {
    index: '04',
    text: 'Software with purpose',
    tag: 'Intentionality',
    serif: false,
    layoutClass: 'md:col-span-7 lg:col-span-7 lg:-mt-4',
    surfaceClass: 'dk-belief-card--ivory',
    sizeClass: 'text-[clamp(1.6rem,2.7vw,2.45rem)] leading-[1.14]',
  },
  {
    index: '05',
    text: 'Business, reimagined',
    tag: 'Transformation',
    serif: true,
    italic: true,
    layoutClass: 'md:col-span-6 lg:col-span-6',
    surfaceClass: 'dk-belief-card--glass',
    sizeClass: 'text-[clamp(1.65rem,2.8vw,2.55rem)] leading-[1.12]',
  },
  {
    index: '06',
    text: 'Systems that work',
    tag: 'Reliability',
    serif: false,
    layoutClass: 'md:col-span-6 lg:col-span-6 lg:mt-8',
    surfaceClass: 'dk-belief-card--champagne',
    sizeClass: 'text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1.16]',
  },
];

export function PraiseMarquee() {
  return (
    <section
      aria-label="What we believe in"
      className="relative w-full overflow-hidden border-y border-[#E5DEC9] py-24 sm:py-28 lg:py-36 px-[5%]"
      style={{
        background: 'linear-gradient(180deg, #FAF7F1 0%, #F5F0E6 52%, #FAF7F1 100%)',
      }}
    >
      <style>{`
        .dk-belief-card {
          -webkit-backdrop-filter: blur(20px) saturate(135%);
          backdrop-filter: blur(20px) saturate(135%);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow:
            0 12px 30px -18px rgba(24, 23, 21, 0.08),
            0 2px 8px -4px rgba(140, 111, 71, 0.06),
            0 0 0 1px rgba(140, 111, 71, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          transition:
            transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
            background 380ms ease,
            border-color 380ms ease,
            box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .dk-belief-card--ivory {
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.72) 0%, rgba(250, 246, 238, 0.48) 100%);
        }

        .dk-belief-card--glass {
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.56) 0%, rgba(246, 241, 231, 0.38) 100%);
        }

        .dk-belief-card--champagne {
          background: linear-gradient(140deg, rgba(252, 249, 242, 0.68) 0%, rgba(241, 233, 218, 0.44) 100%);
        }

        @media (hover: hover) and (pointer: fine) {
          .dk-belief-card:hover {
            transform: translateY(-4px);
            border-color: rgba(255, 255, 255, 0.96);
            box-shadow:
              0 24px 48px -22px rgba(24, 23, 21, 0.12),
              0 8px 20px -10px rgba(140, 111, 71, 0.14),
              0 0 0 1px rgba(140, 111, 71, 0.22),
              inset 0 1px 0 rgba(255, 255, 255, 1);
          }
        }

        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .dk-belief-card {
            background: rgba(255, 253, 249, 0.94);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dk-belief-card {
            transition: none !important;
          }
          .dk-belief-card:hover {
            transform: none !important;
          }
        }
      `}</style>

      {/* Subtle warm champagne ambient light pools */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-28 right-[8%] w-[520px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(163, 132, 87, 0.085) 0%, rgba(212, 190, 152, 0.03) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute -bottom-32 left-[6%] w-[560px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(140, 111, 71, 0.07) 0%, rgba(226, 212, 186, 0.03) 46%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Editorial Section Header */}
        <Reveal>
          <div className="mb-14 sm:mb-18 lg:mb-20 flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 border-b border-[#181715]/[0.08]">
            <div>
              <Eyebrow accentColor="#8C6F47">What we believe in</Eyebrow>
              <h2
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontWeight: 400,
                  fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
                  lineHeight: 1.1,
                  letterSpacing: '-0.025em',
                }}
                className="mt-4 text-[#181715] max-w-[660px]"
              >
                Good software is built with{' '}
                <span className="italic text-[#7A5E39]">intention.</span>
              </h2>
            </div>

            <div className="flex items-center gap-3 md:pb-1">
              <span className="h-px w-8 bg-[#8C6F47]/45" aria-hidden="true" />
              <span
                className="text-[11px] uppercase tracking-[0.18em] text-[#7A5E39]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                06 Studio Principles
              </span>
            </div>
          </div>
        </Reveal>

        {/* Asymmetric Editorial Typography Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
          {PRINCIPLES.map((item, idx) => (
            <Reveal
              key={item.index}
              delay={idx * 0.07}
              className={item.layoutClass}
            >
              <article
                className={`dk-belief-card ${item.surfaceClass} group relative rounded-[22px] p-6 sm:p-8 lg:p-10 overflow-hidden`}
              >
                {/* Top hairline highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-75 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(163, 132, 87, 0.45) 50%, transparent 100%)',
                  }}
                />

                <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
                  <span
                    className="text-[11px] font-semibold tracking-[0.16em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {item.index}
                  </span>

                  <span
                    className="text-[10px] uppercase tracking-[0.16em] text-[#6B6254] px-2.5 py-1 rounded-full border border-[#8C6F47]/[0.18] bg-white/45"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {item.tag}
                  </span>
                </div>

                <p
                  className={`m-0 text-[#181715] tracking-[-0.025em] transition-colors duration-300 group-hover:text-[#2A241C] ${item.sizeClass}`}
                  style={{
                    fontFamily: item.serif ? "'Fraunces', serif" : "'Inter', sans-serif",
                    fontStyle: item.italic ? 'italic' : 'normal',
                    fontWeight: item.serif ? 400 : 500,
                  }}
                >
                  {item.text}
                </p>

                <div className="mt-6 sm:mt-8 flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-7 bg-[#8C6F47]/45 transition-all duration-500 ease-out group-hover:w-14 group-hover:bg-[#8C6F47]"
                  />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
