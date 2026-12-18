import { Link } from 'react-router-dom';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface ServiceOffering {
  number: string;
  title: string;
  summary: string;
  href?: string;
}

const CORE_SERVICES: ServiceOffering[] = [
  {
    number: '01',
    title: 'Custom Software Development',
    summary:
      'Tailor-made business software, custom platforms, and workflow-specific applications engineered around your operational rules.',
    href: '/services/custom-software',
  },
  {
    number: '02',
    title: 'Web Application Development',
    summary:
      'Responsive SaaS platforms, business web apps, and customer or employee portals connecting teams in one place.',
    href: '/services/admin-dashboards',
  },
  {
    number: '03',
    title: 'Backend & API Engineering',
    summary:
      'Resilient server architecture, database engineering, REST APIs, authentication, and third-party integrations built to scale.',
    href: '/services/custom-software',
  },
  {
    number: '04',
    title: 'Mobile App Development',
    summary:
      'Dependable Android and iOS applications plus business mobility solutions for field teams and everyday customer access.',
    href: '/services/custom-software',
  },
  {
    number: '05',
    title: 'AI & Intelligent Automation',
    summary:
      'Practical AI assistants, agents, and intelligent workflow integrations that automate repetitive business processes.',
    href: '/services/ai-automation',
  },
  {
    number: '06',
    title: 'Business Systems & Integrations',
    summary:
      'Unified CRM, ERP, inventory, billing, and reporting platforms connected into one operational system.',
    href: '/services/erp-crm-systems',
  },
];

const GROWTH_SERVICES: ServiceOffering[] = [
  {
    number: '01',
    title: 'UI/UX & Product Design',
    summary: 'User research, wireframes, prototypes, and reusable design systems.',
  },
  {
    number: '02',
    title: 'Website Design & Development',
    summary: 'Editorial business websites, landing pages, and responsive builds.',
    href: '/services/custom-software',
  },
  {
    number: '03',
    title: 'SEO & Search Visibility',
    summary: 'Technical SEO, on-page structure, and search optimization.',
  },
  {
    number: '04',
    title: 'Performance Optimization',
    summary: 'Core Web Vitals, faster load speeds, and leaner bundles.',
  },
  {
    number: '05',
    title: 'Website Maintenance & Support',
    summary: 'Ongoing updates, bug fixes, and production monitoring.',
  },
];

export function Stats() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-14 sm:py-16 lg:py-20 border-b border-[#E5DDD0]"
      style={{
        background:
          'linear-gradient(180deg, #F5EFE4 0%, #EFE7D8 55%, #F4EEE2 100%)',
      }}
    >
      <style>{`
        .dk-service-card {
          position: relative;
          background: rgba(252, 249, 243, 0.88);
          border: 1px solid rgba(140, 111, 71, 0.20);
          box-shadow: 0 2px 10px -6px rgba(24, 23, 21, 0.08);
          transition:
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 220ms ease,
            box-shadow 220ms ease,
            background 220ms ease;
        }
        @media (hover: hover) {
          .dk-service-card:hover {
            transform: translateY(-2px);
            background: rgba(255, 253, 248, 0.98);
            border-color: rgba(140, 111, 71, 0.42);
            box-shadow: 0 10px 24px -14px rgba(24, 23, 21, 0.14);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .dk-service-card,
          .dk-service-card:hover {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Section Header */}
        <Reveal>
          <div className="mb-8 sm:mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <Eyebrow accentColor="#8C6F47">CLIENT SERVICES</Eyebrow>
              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.025em] text-[#181715]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(28px, 3.4vw, 42px)',
                  lineHeight: 1.12,
                }}
              >
                Engineering services built around{' '}
                <span className="italic text-[#7A5E39]">your operations.</span>
              </h2>
            </div>
            <p
              className="m-0 text-[13.5px] sm:text-[14px] text-[#575147] max-w-[380px]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              End-to-end software, web platforms, backend infrastructure, mobile apps, and AI automation.
            </p>
          </div>
        </Reveal>

        {/* Category A: Core Technology Services (Primary) */}
        <div aria-labelledby="core-services-heading" className="mb-10 sm:mb-12">
          <h3 id="core-services-heading" className="sr-only">
            Core Technology Services
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {CORE_SERVICES.map((service, idx) => (
              <Reveal key={service.title} delay={idx * 0.03}>
                <article className="group dk-service-card rounded-xl p-5 sm:p-6 h-full flex flex-col justify-between">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] font-medium tracking-[0.18em] text-[#8C6F47]"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          {service.number}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px w-5 bg-[#8C6F47]/40 transition-all duration-200 group-hover:w-7 group-hover:bg-[#8C6F47]/75"
                        />
                      </div>
                      {service.href && (
                        <Link
                          to={service.href}
                          aria-label={`Learn more about ${service.title}`}
                          className="text-[#8C6F47]/75 group-hover:text-[#7A5E39] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-[13px] leading-none"
                        >
                          ↗
                        </Link>
                      )}
                    </div>

                    <h4
                      className="m-0 mb-2 text-[19px] sm:text-[20px] font-medium text-[#181715] leading-[1.24] tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {service.href ? (
                        <Link
                          to={service.href}
                          className="hover:text-[#7A5E39] transition-colors duration-200"
                        >
                          {service.title}
                        </Link>
                      ) : (
                        service.title
                      )}
                    </h4>

                    <p
                      className="m-0 text-[13.5px] leading-[1.58] text-[#4A453D] line-clamp-2"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Category B: Growth & Experience Services (Compact Editorial Strip) */}
        <div
          aria-labelledby="growth-services-heading"
          className="pt-8 border-t border-[#8C6F47]/20"
        >
          <div className="mb-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <span
                className="text-[10.5px] uppercase tracking-[0.2em] text-[#7A5E39]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                SPECIALIZED COMPLEMENT
              </span>
              <h3
                id="growth-services-heading"
                className="m-0 text-[19px] sm:text-[21px] font-normal text-[#181715] tracking-[-0.015em]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Growth &amp; Experience Services
              </h3>
            </div>
            <p
              className="m-0 text-[12.5px] text-[#575147]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Design, search visibility, Core Web Vitals speed, and ongoing site care.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 lg:gap-6">
            {GROWTH_SERVICES.map((service) => (
              <article
                key={service.title}
                className="pt-3 border-t border-[#181715]/10 flex flex-col"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="text-[10.5px] font-medium tracking-[0.16em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {service.number}
                  </span>
                </div>
                <h4
                  className="m-0 mb-1 text-[14.5px] font-semibold text-[#181715] leading-[1.3] tracking-[-0.01em]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {service.href ? (
                    <Link to={service.href} className="hover:text-[#7A5E39] transition-colors">
                      {service.title}
                    </Link>
                  ) : (
                    service.title
                  )}
                </h4>
                <p
                  className="m-0 text-[12.5px] leading-[1.48] text-[#4A453D]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {service.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
