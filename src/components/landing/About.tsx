import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DUOKARMA_FAQS } from '@/data/duo-facts';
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
      className="px-[5%] py-12 sm:py-18 lg:py-24 border-b border-[#252830]"
      style={{ background: '#15171C' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Editorial Header Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <Reveal>
              <Eyebrow accentColor="#B9A078">WHY DUOKARMA</Eyebrow>
              <h2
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
                We build reliable software that makes everyday business work simpler, faster, and more organized.
              </p>
              <div className="mt-5 w-12 h-[2px] bg-[#B9A078]/70" />
              <div className="mt-5 flex flex-wrap gap-4 text-[12.5px]">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-[#DFC8A2] hover:text-white transition-colors"
                >
                  <span>About DuoKarma</span>
                  <ArrowRight size={13} />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-[#A2AAB7] hover:text-[#DFC8A2] transition-colors"
                >
                  <span>All Services</span>
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Right Ruled Architectural Pillar List */}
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
          </div>
        </div>

        {/* Compact Editorial FAQ Band (Visible parity with homepage FAQPage schema) */}
        <div className="mt-14 sm:mt-18 pt-12 sm:pt-14 border-t border-[#252830]">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4">
                <Eyebrow accentColor="#B9A078">COMMON QUESTIONS</Eyebrow>
                <h3
                  className="mt-2 mb-3 font-normal text-[#F3F2EE]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(22px, 2.4vw, 30px)',
                    lineHeight: 1.18,
                  }}
                >
                  Clarity on how DuoKarma works.
                </h3>
                <p
                  className="m-0 text-[13.5px] leading-[1.65] text-[#A2AAB7]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Direct answers about DuoKarma, co-founders{' '}
                  <Link to="/founders/hatim-suttar" className="text-[#DFC8A2] hover:underline">
                    Hatim Suttar
                  </Link>{' '}
                  and{' '}
                  <Link to="/founders/moiz-dheela" className="text-[#DFC8A2] hover:underline">
                    Moiz Dheela
                  </Link>
                  , and what we engineer.
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-6">
                {DUOKARMA_FAQS.map((faq) => (
                  <div key={faq.question} className="border-t border-[#282B34] pt-4">
                    <h4
                      className="m-0 mb-2 text-[16.5px] font-normal text-[#F3F2EE] leading-[1.35]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {faq.question}
                    </h4>
                    <p
                      className="m-0 text-[13.5px] leading-[1.62] text-[#A2AAB7]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
