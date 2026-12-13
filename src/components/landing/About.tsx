import { Link } from 'react-router-dom';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

const APPROACH_PILLARS = [
  {
    title: 'Reliable Engineering',
    description:
      'Production software built for predictable behaviour, thorough edge-case verification, and dependable daily execution.',
  },
  {
    title: 'Scalable Architecture',
    description:
      'Structured technical foundations designed to accommodate growing usage, additional modules, and evolving workloads smoothly.',
  },
  {
    title: 'Secure Systems',
    description:
      'Role-based access controls, validated workflows, and protected data boundaries built directly into the platform core.',
  },
  {
    title: 'Maintainable Software',
    description:
      'Clean, modular, strongly typed codebases organized clearly so future enhancements remain straightforward and sustainable.',
  },
  {
    title: 'Business-Focused Solutions',
    description:
      'Every interface and backend workflow is designed around real operational requirements—eliminating friction without bloat.',
  },
  {
    title: 'Long-Term Product Evolution',
    description:
      'Direct collaboration with founding engineers and ongoing technical continuity so software adapts as the business grows.',
  },
];

export function About() {
  return (
    <section
      id="about"
      className="px-[5%] py-24 sm:py-28 lg:py-36 border-b border-[#252830]"
      style={{ background: '#15171C' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Header Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <Reveal>
              <Eyebrow accentColor="#B9A078">WHY DUOKARMA</Eyebrow>
              <h2
                className="mb-5 font-normal text-[#F3F2EE]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(30px, 3.6vw, 46px)',
                  lineHeight: 1.12,
                  letterSpacing: '-0.02em',
                }}
              >
                Our engineering approach.
              </h2>
              <p
                className="m-0 text-[15px] leading-[1.7] text-[#A2AAB7]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Software businesses depend on cannot be held together by shortcuts. We partner directly from initial blueprint through long-term evolution.
              </p>
              <div className="mt-8 w-14 h-[2px] bg-[#B9A078]/70" />
              <div className="mt-6">
                <Link
                  to="/insights"
                  className="inline-flex items-center gap-2 text-[12.5px] uppercase tracking-[0.14em] text-[#B9A078] hover:text-[#F3F2EE] transition-colors"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <span>Read Engineering Insights →</span>
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Right Ruled Architectural Pillar List (No Boxed Cards) */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2">
              {APPROACH_PILLARS.map((pillar, i) => (
                <Reveal key={pillar.title} delay={i * 0.05}>
                  <div className="py-7 border-t border-[#282B34] flex flex-col">
                    <div
                      className="mb-3 text-[11px] tracking-[0.18em] text-[#B9A078]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      0{i + 1} / COMMITMENT
                    </div>
                    <h3
                      className="mb-2.5 text-[21px] font-normal text-[#F3F2EE] leading-[1.25]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="m-0 text-[14.5px] leading-[1.68] text-[#A2AAB7]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
