import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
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

const SURFACE_PANEL_CLASS =
  'rounded-[14px] bg-white border border-[rgba(23,22,20,0.09)] shadow-[0_1px_2px_rgba(23,22,20,0.03)] overflow-hidden';

function ServiceCellHoverDecor({ showArrow = true }: { showArrow?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-[#7A7265]/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />
      {showArrow && (
        <ArrowUpRight
          aria-hidden="true"
          size={15}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-5 right-5 text-[#7A7265] opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
        />
      )}
    </>
  );
}

export function Stats() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-16 sm:py-20 lg:py-24 border-b border-[rgba(23,22,20,0.08)]"
      style={{ backgroundColor: '#F6F4EF' }}
    >
      {/* Ultra-Subtle Matte Paper Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {/* Section Header */}
        <Reveal>
          <div className="mb-10 sm:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <Eyebrow accentColor="#7A7265">CLIENT SERVICES</Eyebrow>
              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.025em] text-[#171614]"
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
              className="m-0 text-[13.5px] sm:text-[14px] text-[#45413B] max-w-[390px] leading-[1.55]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              End-to-end software, web platforms, backend infrastructure, mobile apps, and AI automation.
            </p>
          </div>
        </Reveal>

        {/* Category A: Single Unified Core Services Panel (3x2 on desktop, 1-column on mobile) */}
        <Reveal delay={0.04}>
          <div
            aria-labelledby="core-services-heading"
            className={SURFACE_PANEL_CLASS}
          >
            <h3 id="core-services-heading" className="sr-only">
              Core Technology Services
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3">
              {CORE_SERVICES.map((service, idx) => {
                const isLastMobile = idx === CORE_SERVICES.length - 1;
                const isFirstRowDesktop = idx < 3;
                const isRightEdgeDesktop = idx % 3 === 2;

                const dividerClasses = [
                  isLastMobile ? 'border-b-0' : 'border-b border-[rgba(23,22,20,0.08)]',
                  isFirstRowDesktop ? 'lg:border-b lg:border-[rgba(23,22,20,0.08)]' : 'lg:border-b-0',
                  isRightEdgeDesktop ? 'lg:border-r-0' : 'lg:border-r lg:border-[rgba(23,22,20,0.08)]',
                ].join(' ');

                return (
                  <article
                    key={service.title}
                    className={`group relative overflow-hidden flex flex-col p-6 sm:p-8 transition-colors duration-200 hover:bg-[#FAF9F6] ${dividerClasses}`}
                  >
                    <ServiceCellHoverDecor />

                    <div className="relative z-10 mb-3 flex items-center gap-2.5 pr-6">
                      <span
                        className="text-[11px] font-medium tracking-[0.18em] text-[#7A7265]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {service.number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-[#7A7265]/40 transition-all duration-200 group-hover:w-6 group-hover:bg-[#7A7265]"
                      />
                    </div>

                    <h4
                      className="relative z-10 m-0 mb-2 text-[18px] sm:text-[19px] font-medium text-[#171614] leading-[1.25] tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {service.href ? (
                        <Link
                          to={service.href}
                          className="after:absolute after:inset-0 hover:text-[#7A5E39] transition-colors duration-200 focus-visible:outline-none"
                        >
                          {service.title}
                        </Link>
                      ) : (
                        service.title
                      )}
                    </h4>

                    <p
                      className="relative z-10 m-0 text-[13.5px] leading-[1.6] text-[#45413B]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Category B: Growth & Experience Services */}
        <Reveal delay={0.08}>
          <div
            aria-labelledby="growth-services-heading"
            className={`mt-12 sm:mt-14 lg:mt-16 ${SURFACE_PANEL_CLASS}`}
          >
            <div className="px-6 py-5 sm:px-8 sm:py-6 border-b border-[rgba(23,22,20,0.08)] flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
              <div>
                <div className="mb-1.5 flex items-center gap-2.5">
                  <span
                    className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#7A7265]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    SPECIALIZED COMPLEMENT
                  </span>
                  <span aria-hidden="true" className="h-px w-6 bg-[#7A7265]/45" />
                </div>
                <h3
                  id="growth-services-heading"
                  className="m-0 text-[22px] sm:text-[25px] font-normal text-[#171614] leading-[1.18] tracking-[-0.02em]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Growth &amp; Experience Services
                </h3>
              </div>
              <p
                className="m-0 text-[13px] text-[#45413B]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Design, search visibility, Core Web Vitals speed, and ongoing site care.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              {GROWTH_SERVICES.map((service, idx) => {
                const isLastMobile = idx === GROWTH_SERVICES.length - 1;
                const isRightEdgeDesktop = idx === GROWTH_SERVICES.length - 1;
                const isRightEdgeSm = idx % 2 === 1;
                const isLastRowSm = idx >= 4;

                const dividerClasses = [
                  isLastMobile ? 'border-b-0' : 'border-b border-[rgba(23,22,20,0.08)]',
                  isLastRowSm ? 'sm:border-b-0' : 'sm:border-b sm:border-[rgba(23,22,20,0.08)]',
                  isRightEdgeSm ? 'sm:border-r-0' : 'sm:border-r sm:border-[rgba(23,22,20,0.08)]',
                  'lg:border-b-0',
                  isRightEdgeDesktop ? 'lg:border-r-0' : 'lg:border-r lg:border-[rgba(23,22,20,0.08)]',
                ].join(' ');

                return (
                  <article
                    key={service.title}
                    className={`group relative overflow-hidden p-5 sm:p-6 flex flex-col transition-colors duration-200 hover:bg-[#FAF9F6] ${dividerClasses}`}
                  >
                    <ServiceCellHoverDecor />

                    <div className="relative z-10 mb-3 flex items-center gap-2 pr-5">
                      <span
                        className="text-[11px] font-medium tracking-[0.18em] text-[#7A7265]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {service.number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 bg-[#7A7265]/25 transition-colors duration-200 group-hover:bg-[#7A7265]/60"
                      />
                    </div>
                    <h4
                      className="relative z-10 m-0 mb-2 text-[16px] font-medium text-[#171614] leading-[1.28] tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {service.href ? (
                        <Link
                          to={service.href}
                          className="after:absolute after:inset-0 hover:text-[#7A5E39] transition-colors duration-200 focus-visible:outline-none"
                        >
                          {service.title}
                        </Link>
                      ) : (
                        service.title
                      )}
                    </h4>
                    <p
                      className="relative z-10 m-0 text-[13px] leading-[1.55] text-[#45413B]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
