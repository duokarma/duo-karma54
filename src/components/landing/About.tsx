import { Link } from 'react-router-dom';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

const APPROACH_PILLARS = [
  {
    title: 'Reliable Engineering',
    description:
      'Production software built and tested for daily operational use, with predictable performance and zero guesswork.',
  },
  {
    title: 'Scalable Architecture',
    description:
      'Clean data models and modular foundations designed to support higher volume, additional branches, and new capabilities.',
  },
  {
    title: 'Secure Systems',
    description:
      'Role-based access controls, protected APIs, and structured data boundaries so sensitive business records stay private.',
  },
  {
    title: 'Maintainable Software',
    description:
      'Typed, well-structured codebases that keep future updates, integrations, and feature additions straightforward.',
  },
  {
    title: 'Business-Focused Solutions',
    description:
      'Every screen and workflow is shaped around how your team actually operates—removing unnecessary steps and manual re-entry.',
  },
  {
    title: 'Long-Term Product Evolution',
    description:
      'Work directly with our founding engineers from initial architecture through post-launch support and iteration.',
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
                We partner directly with business owners and operations teams—replacing fragmented tools with reliable, purpose-built software.
              </p>
              <Link
                to="/about"
                className="inline-block mt-4 text-[13px] font-medium text-[#DFC8A2] hover:text-[#FAF8F2] transition-colors"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                About DuoKarma →
              </Link>
              <div className="mt-6 w-14 h-[2px] bg-[#B9A078]/70" />
            </Reveal>
          </div>

          {/* Right Ruled Architectural Pillar List (No Boxed Cards) */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2">
              {APPROACH_PILLARS.map((pillar, i) => (
                <Reveal key={pillar.title} delay={i * 0.05}>
                  <div className="py-7 border-t border-[#282B34] flex flex-col">
                    <h3
                      className="mb-2.5 text-[21px] font-normal text-[#F3F2EE] leading-[1.25]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="m-0 text-[15px] leading-[1.7] text-[#C5CCD6]"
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
