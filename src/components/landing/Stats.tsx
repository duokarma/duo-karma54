import { Link } from 'react-router-dom';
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
          'linear-gradient(180deg, #F5EFE4 0%, #ECE3D3 50%, #F4EEE2 100%)',
      }}
    >
      <style>{`
        .dk-service-glass {
          position: relative;
          overflow: hidden;
          --glass-angle: 132deg;
          background: linear-gradient(
            var(--glass-angle),
            rgba(255, 253, 249, 0.44) 0%,
            rgba(250, 245, 236, 0.22) 52%,
            rgba(244, 236, 223, 0.30) 100%
          );
          backdrop-filter: blur(22px) saturate(160%);
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.78);
          box-shadow:
            0 20px 44px -24px rgba(24, 23, 21, 0.18),
            0 6px 16px -8px rgba(140, 111, 71, 0.10),
            0 0 0 1px rgba(140, 111, 71, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.94),
            inset 0 -1px 0 rgba(140, 111, 71, 0.08);
          transition:
            transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 300ms ease,
            box-shadow 300ms ease,
            background 300ms ease;
        }
        .dk-service-glass--alt-a {
          --glass-angle: 148deg;
        }
        .dk-service-glass--alt-b {
          --glass-angle: 118deg;
        }
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .dk-service-glass {
            background: rgba(251, 248, 241, 0.88);
          }
        }
        .dk-service-glass::before {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          border-radius: inherit;
          background: linear-gradient(
            var(--glass-angle),
            rgba(255, 255, 255, 0.56) 0%,
            rgba(255, 255, 255, 0.14) 26%,
            transparent 54%
          );
          opacity: 0.78;
          transition: opacity 300ms ease;
        }
        .dk-service-divider {
          height: 1px;
          background: linear-gradient(
            90deg,
            rgba(24, 23, 21, 0.14) 0%,
            rgba(24, 23, 21, 0.06) 65%,
            transparent 100%
          );
        }
        @media (hover: hover) {
          .dk-service-glass:hover {
            transform: translateY(-4px);
            background: linear-gradient(
              var(--glass-angle),
              rgba(255, 253, 249, 0.56) 0%,
              rgba(250, 245, 236, 0.30) 52%,
              rgba(244, 236, 223, 0.38) 100%
            );
            border-color: rgba(255, 255, 255, 0.95);
            box-shadow:
              0 26px 52px -24px rgba(24, 23, 21, 0.22),
              0 10px 22px -10px rgba(140, 111, 71, 0.14),
              0 0 0 1px rgba(140, 111, 71, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.98),
              inset 0 -1px 0 rgba(140, 111, 71, 0.10);
          }
          .dk-service-glass:hover::before {
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .dk-service-glass,
          .dk-service-glass::before,
          .dk-service-glass:hover {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Rich warm champagne & bronze ambient light for visible glass refraction */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-24 left-[2%] w-[560px] h-[560px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(178, 142, 92, 0.32) 0%, rgba(212, 186, 145, 0.12) 48%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[28%] left-[34%] w-[500px] h-[500px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.65) 0%, rgba(227, 211, 185, 0.24) 50%, transparent 74%)',
          }}
        />
        <div
          className="absolute bottom-[-70px] right-[2%] w-[540px] h-[540px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(154, 120, 74, 0.28) 0%, rgba(204, 179, 138, 0.10) 50%, transparent 72%)',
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
          </div>
        </Reveal>

        {/* Category A: Core Technology Services (Primary) */}
        <div aria-labelledby="core-services-heading" className="mb-16 sm:mb-20">
          <div className="mb-7 pb-4 border-b border-[#181715]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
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
            {CORE_SERVICES.map((service, idx) => {
              const angleVariant =
                idx % 3 === 1
                  ? 'dk-service-glass--alt-a'
                  : idx % 3 === 2
                    ? 'dk-service-glass--alt-b'
                    : '';
              return (
              <Reveal key={service.title} delay={idx * 0.04}>
                <article className={`dk-service-glass ${angleVariant} rounded-[24px] p-6 sm:p-7 h-full flex flex-col justify-between`}>
                  <div className="relative z-10">
                    <div className="mb-5">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-full bg-white/50 backdrop-blur-md border border-white/85 shadow-[0_2px_8px_-2px_rgba(24,23,21,0.08),inset_0_1px_0_rgba(255,255,255,0.92)] text-[#6D5230] text-[11px] font-semibold tracking-[0.14em]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {service.number}
                      </span>
                    </div>

                    <h4
                      className="m-0 mb-2.5 text-[20px] sm:text-[21px] font-medium text-[#181715] leading-[1.25] tracking-[-0.015em]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {service.title}
                    </h4>

                    <p
                      className="m-0 mb-5 text-[14px] sm:text-[14.5px] leading-[1.65] text-[#3E3C37]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </div>

                  <div className="relative z-10">
                    <div className="dk-service-divider mb-4" aria-hidden="true" />
                    <ul className="m-0 list-none p-0 space-y-2">
                      {service.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13.5px] text-[#1F1D1A] leading-[1.45]"
                          style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#8C6F47]/90 ring-2 ring-[#8C6F47]/15 shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
              );
            })}
          </div>
        </div>

        {/* Category B: Growth & Experience Services (Specialized / Complementary) */}
        <div
          aria-labelledby="growth-services-heading"
          className="dk-service-glass rounded-[24px] p-6 sm:p-8 lg:p-10"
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
