import { Link } from 'react-router-dom';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

const APPROACH_PILLARS = [
  {
    title: 'Reliable Software',
    description: 'Tools your team can depend on every day.',
  },
  {
    title: 'Ready to Grow',
    description: 'Software that grows as your business expands.',
  },
  {
    title: 'Your Data Stays Safe',
    description: 'Secure access and protection for business information.',
  },
  {
    title: 'Easy to Maintain',
    description: "Clean, well-built software that's easier to update.",
  },
  {
    title: 'Built Around Your Business',
    description: 'Features designed around how your business actually works.',
  },
  {
    title: 'Support That Continues',
    description: 'We help improve and maintain your software after launch.',
  },
];

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative -mt-px px-[5%] py-12 sm:py-18 lg:py-24"
      style={{ background: '#15171C' }}
    >
      {/* Seamless bottom blend into the Founders section (#0B0B0D) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 md:h-36 z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(11, 11, 13, 0) 0%, rgba(11, 11, 13, 0.5) 52%, #0B0B0D 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Editorial Header Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <Reveal>
              <Eyebrow accentColor="#B9A078">ABOUT DUOKARMA</Eyebrow>
              <h2
                id="about-heading"
                className="mb-4 font-normal text-[#F3F2EE]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(28px, 3.4vw, 42px)',
                  lineHeight: 1.12,
                  letterSpacing: '-0.02em',
                }}
              >
                Technology that works for your business.
              </h2>
              <p
                className="m-0 text-[14.5px] leading-[1.65] text-[#A2AAB7]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                DuoKarma is an independent technology and software company co-founded by{' '}
                <Link to="/founders/hatim-suttar" className="text-[#DFC8A2] hover:underline">
                  Hatim Suttar
                </Link>{' '}
                and{' '}
                <Link to="/founders/moiz-dheela" className="text-[#DFC8A2] hover:underline">
                  Moiz Dheela
                </Link>
                . We build custom software, web platforms, mobile applications, business management systems, and intelligent automation solutions.
              </p>
              <div className="mt-5 w-12 h-[2px] bg-[#B9A078]/70" />
            </Reveal>
          </div>

          {/* Right Ruled Architectural Pillar List + Product/Internal Clarification */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-1">
              {APPROACH_PILLARS.map((pillar, i) => (
                <Reveal key={pillar.title} delay={i * 0.04}>
                  <div className="group py-5 border-t border-[#282B34] hover:border-[#B9A078]/45 transition-colors duration-200 flex flex-col">
                    <div className="flex items-baseline gap-2.5 mb-1.5">
                      <span
                        className="text-[10.5px] tracking-[0.16em] text-[#B9A078]/80"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        0{i + 1}
                      </span>
                      <h3
                        className="m-0 text-[19px] sm:text-[20px] font-normal text-[#F3F2EE] group-hover:text-[#DFC8A2] transition-colors duration-200 leading-[1.25]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {pillar.title}
                      </h3>
                    </div>
                    <p
                      className="m-0 text-[14px] leading-[1.6] text-[#B8C0CC]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-4 pt-6 border-t border-[#282B34] grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-6">
              <div>
                <h3
                  className="m-0 mb-1.5 text-[16px] font-normal text-[#F3F2EE]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Client Products &amp; Services
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.65] text-[#A2AAB7]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Our engineering deliverables include custom business software, web platforms, Progressive Web Apps, mobile apps, ERP and CRM portals, industry management suites, and intelligent workflow automation built for client operations.
                </p>
              </div>

              <div>
                <h3
                  className="m-0 mb-1.5 text-[16px] font-normal text-[#F3F2EE]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Internal Operations &amp; Business Hub
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.65] text-[#A2AAB7]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  DuoKarma Business Hub is an internal business management platform developed exclusively for DuoKarma&apos;s own operations—separate from the custom software, applications, and systems we engineer for clients.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
