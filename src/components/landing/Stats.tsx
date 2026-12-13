import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface ServiceOffering {
  number: string;
  title: string;
  summary: string;
  items: string[];
  href?: string;
}

const CORE_SERVICES: ServiceOffering[] = [
  {
    number: '01',
    title: 'Custom Software Development',
    summary:
      'Software engineered from the ground up around your operational rules rather than forcing teams into rigid templates.',
    items: [
      'Tailor-made business software',
      'Custom platforms and applications',
      'Workflow-specific solutions',
    ],
    href: '/services/custom-software',
  },
  {
    number: '02',
    title: 'Web Application Development',
    summary:
      'Responsive, high-reliability web platforms connecting customers, staff, and leadership in one place.',
    items: [
      'SaaS platforms',
      'Business web applications',
      'Customer and employee portals',
    ],
    href: '/services/admin-dashboards',
  },
  {
    number: '03',
    title: 'Backend & API Engineering',
    summary:
      'Resilient server architecture, clean data models, and secure integrations built for long-term scale.',
    items: [
      'Backend architecture',
      'Database engineering',
      'REST APIs and third-party integrations',
      'Authentication and infrastructure',
    ],
    href: '/services/custom-software',
  },
  {
    number: '04',
    title: 'Mobile App Development',
    summary:
      'Dependable mobile experiences built for field teams, operations staff, and everyday customer access.',
    items: [
      'Android applications',
      'iOS applications',
      'Business mobility solutions',
    ],
    href: '/services/custom-software',
  },
  {
    number: '05',
    title: 'AI & Intelligent Automation',
    summary:
      'Practical AI assistants and automated backend workflows that reduce manual coordination.',
    items: [
      'AI assistants and agents',
      'Business process automation',
      'Intelligent workflows',
      'AI integrations',
    ],
    href: '/services/ai-automation',
  },
  {
    number: '06',
    title: 'Business Systems & Integrations',
    summary:
      'Unified internal platforms connecting sales pipelines, inventory, billing, and operational reporting.',
    items: [
      'CRM and ERP systems',
      'Inventory and billing systems',
      'Business reporting',
      'Connected business platforms',
    ],
    href: '/services/erp-crm-systems',
  },
];

const GROWTH_SERVICES: ServiceOffering[] = [
  {
    number: '01',
    title: 'UI/UX & Product Design',
    summary: 'Clear, research-backed interfaces and reusable design systems.',
    items: [
      'User research',
      'Wireframes and prototypes',
      'Interface and design systems',
    ],
  },
  {
    number: '02',
    title: 'Website Design & Development',
    summary: 'Editorial business websites and conversion-focused landing pages.',
    items: [
      'Business websites',
      'Landing pages',
      'Responsive website development',
    ],
    href: '/services/custom-software',
  },
  {
    number: '03',
    title: 'SEO & Search Visibility',
    summary: 'Clean technical foundations and structured content built for Google growth.',
    items: [
      'Technical SEO',
      'On-page SEO',
      'Search optimization',
    ],
  },
  {
    number: '04',
    title: 'Performance Optimization',
    summary: 'Faster initial rendering, leaner bundles, and healthier Core Web Vitals.',
    items: [
      'Core Web Vitals',
      'Website speed optimization',
      'Technical performance improvements',
    ],
  },
  {
    number: '05',
    title: 'Website Maintenance & Support',
    summary: 'Reliable post-launch care to keep production sites fast, secure, and current.',
    items: [
      'Website updates',
      'Bug fixes',
      'Monitoring and ongoing maintenance',
    ],
  },
];

export function Stats() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-20 sm:py-24 lg:py-32 border-b border-[#E5DDD0]"
      style={{
        background:
          'linear-gradient(180deg, #F8F5EE 0%, #F4EFE4 52%, #F7F3EA 100%)',
      }}
    >
      <style>{`
        .dk-service-glass {
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.84) 0%,
            rgba(251, 248, 241, 0.72) 55%,
            rgba(244, 238, 226, 0.76) 100%
          );
          backdrop-filter: blur(22px) saturate(145%);
          -webkit-backdrop-filter: blur(22px) saturate(145%);
          border: 1px solid rgba(140, 111, 71, 0.16);
          box-shadow:
            0 18px 40px -24px rgba(24, 23, 21, 0.16),
            0 1px 0 rgba(255, 255, 255, 0.9) inset;
          transition:
            transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 280ms ease,
            box-shadow 280ms ease;
        }
        @media (hover: hover) {
          .dk-service-glass:hover {
            transform: translateY(-4px);
            border-color: rgba(140, 111, 71, 0.36);
            box-shadow:
              0 26px 52px -24px rgba(24, 23, 21, 0.2),
              0 1px 0 rgba(255, 255, 255, 0.95) inset;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .dk-service-glass,
          .dk-service-glass:hover {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Subtle warm champagne ambient light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[6%] w-[520px] h-[520px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(163, 132, 87, 0.085) 0%, rgba(212, 190, 152, 0.03) 48%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-[-80px] right-[4%] w-[480px] h-[480px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(140, 111, 71, 0.075) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Section Header */}
        <Reveal>
          <div className="mb-14 sm:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <Eyebrow accentColor="#8C6F47">CLIENT SERVICES</Eyebrow>
              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.025em] text-[#181715]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(30px, 3.8vw, 48px)',
                  lineHeight: 1.12,
                }}
              >
                Engineering services built around{' '}
                <span className="italic text-[#7A5E39]">your operations.</span>
              </h2>
            </div>

            <div className="lg:col-span-5">
              <p
                className="m-0 text-[15px] sm:text-[16px] leading-[1.68] text-[#4B4A46]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Separate from our nine standalone industry products below, DuoKarma partners directly with businesses to design, engineer, and scale custom technology.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Category A: Core Technology Services (Primary) */}
        <div aria-labelledby="core-services-heading" className="mb-16 sm:mb-20">
          <div className="mb-7 pb-4 border-b border-[#181715]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span
                className="block text-[11px] uppercase tracking-[0.2em] text-[#7A5E39] mb-1.5"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                01 · PRIMARY DISCIPLINE
              </span>
              <h3
                id="core-services-heading"
                className="m-0 text-[24px] sm:text-[28px] font-normal text-[#181715] tracking-[-0.02em]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Core Technology Services
              </h3>
            </div>
            <p
              className="m-0 text-[13.5px] sm:text-[14px] text-[#575147] max-w-[420px]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              End-to-end software, web platforms, backend infrastructure, mobile apps, and AI automation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {CORE_SERVICES.map((service, idx) => (
              <Reveal key={service.title} delay={idx * 0.04}>
                <article className="dk-service-glass rounded-[22px] p-6 sm:p-7 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#8C6F47]/10 border border-[#8C6F47]/25 text-[#7A5E39] text-[11px] font-semibold tracking-[0.14em]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {service.number}
                      </span>
                      {service.href && (
                        <Link
                          to={service.href}
                          aria-label={`Learn more about ${service.title}`}
                          className="inline-flex items-center gap-1 text-[11.5px] uppercase tracking-[0.12em] text-[#7A5E39] hover:text-[#181715] transition-colors"
                          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                        >
                          <span>Details</span>
                          <ArrowUpRight size={13} />
                        </Link>
                      )}
                    </div>

                    <h4
                      className="m-0 mb-2.5 text-[20px] sm:text-[21px] font-medium text-[#181715] leading-[1.25] tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {service.title}
                    </h4>

                    <p
                      className="m-0 mb-5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#4B4A46]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </div>

                  <ul className="m-0 pt-4 border-t border-[#181715]/[0.08] list-none p-0 space-y-2">
                    {service.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13.5px] text-[#24221F] leading-[1.45]"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#8C6F47] shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Category B: Growth & Experience Services (Specialized / Complementary) */}
        <div
          aria-labelledby="growth-services-heading"
          className="rounded-[24px] border border-[#181715]/10 bg-white/45 backdrop-blur-md p-6 sm:p-8 lg:p-10"
        >
          <div className="mb-8 pb-4 border-b border-[#181715]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span
                className="block text-[11px] uppercase tracking-[0.2em] text-[#7A5E39] mb-1.5"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                02 · SPECIALIZED COMPLEMENT
              </span>
              <h3
                id="growth-services-heading"
                className="m-0 text-[21px] sm:text-[24px] font-normal text-[#181715] tracking-[-0.015em]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                Growth &amp; Experience Services
              </h3>
            </div>
            <p
              className="m-0 text-[13.5px] text-[#575147] max-w-[420px]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Design, search visibility, Core Web Vitals speed, and ongoing site care that support your core product.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-7">
            {GROWTH_SERVICES.map((service) => (
              <article key={service.title} className="flex flex-col justify-between">
                <div>
                  <div
                    className="text-[11px] font-medium tracking-[0.16em] text-[#8C6F47] mb-2"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {service.number}
                  </div>
                  <h4
                    className="m-0 mb-2 text-[16.5px] font-semibold text-[#181715] leading-[1.3]"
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
                    className="m-0 mb-3.5 text-[13.5px] leading-[1.58] text-[#575147]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {service.summary}
                  </p>
                </div>

                <ul className="m-0 p-0 list-none space-y-1.5 pt-3 border-t border-[#181715]/[0.08]">
                  {service.items.map((item) => (
                    <li
                      key={item}
                      className="text-[12.5px] text-[#2C2A26] leading-[1.45]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      · {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
