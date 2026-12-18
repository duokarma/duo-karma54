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

const GLASS_PANEL_CLASS =
  'rounded-2xl border border-white/70 ring-1 ring-[#8C6F47]/12 shadow-[0_20px_48px_-20px_rgba(48,38,24,0.18),inset_0_1px_0_rgba(255,255,255,0.88),inset_0_-1px_0_rgba(140,111,71,0.12)]';

const GLASS_PANEL_STYLE: React.CSSProperties = {
  background:
    'linear-gradient(160deg, rgba(255, 252, 247, 0.48) 0%, rgba(250, 244, 234, 0.28) 100%)',
  backdropFilter: 'blur(18px) saturate(150%)',
  WebkitBackdropFilter: 'blur(18px) saturate(150%)',
};

const GLASS_CARD_CLASS =
  'group relative overflow-hidden rounded-xl border border-white/78 bg-[#FDFBF6]/[0.46] shadow-[0_10px_26px_-14px_rgba(48,38,24,0.16),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all duration-300 ease-out hover:bg-[#FFFDF9]/[0.68] hover:border-white hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-14px_rgba(48,38,24,0.20),inset_0_1px_0_rgba(255,255,255,0.98)]';

const GLASS_CARD_STYLE: React.CSSProperties = {
  backdropFilter: 'blur(18px) saturate(150%)',
  WebkitBackdropFilter: 'blur(18px) saturate(150%)',
};

export function Stats() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-14 sm:py-16 lg:py-20 border-b border-[#D8CBB8]"
      style={{
        background:
          'linear-gradient(145deg, #EAE0D0 0%, #DDD0BC 38%, #E7DCCB 70%, #F2EAE0 100%)',
      }}
    >
      {/* Layered Champagne, Muted Taupe & Soft Ivory Ambient Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 66% 52% at 20% 34%, rgba(168, 146, 114, 0.36) 0%, rgba(168, 146, 114, 0.12) 48%, transparent 78%)',
            'radial-gradient(ellipse 56% 46% at 78% 22%, rgba(255, 251, 242, 0.68) 0%, rgba(246, 238, 224, 0.22) 52%, transparent 80%)',
            'radial-gradient(ellipse 74% 52% at 66% 84%, rgba(160, 137, 104, 0.32) 0%, rgba(160, 137, 104, 0.10) 50%, transparent 78%)',
            'radial-gradient(ellipse 48% 42% at 48% 55%, rgba(255, 249, 238, 0.42) 0%, transparent 72%)',
          ].join(', '),
        }}
      />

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

        {/* Category A: Single Unified Core Services Panel (3x2 on desktop, 1-column on mobile) */}
        <Reveal delay={0.04}>
          <div
            aria-labelledby="core-services-heading"
            className={`${GLASS_PANEL_CLASS} overflow-hidden`}
            style={GLASS_PANEL_STYLE}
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
                  isLastMobile ? 'border-b-0' : 'border-b border-[#8C6F47]/12',
                  isFirstRowDesktop ? 'lg:border-b lg:border-[#8C6F47]/12' : 'lg:border-b-0',
                  isRightEdgeDesktop ? 'lg:border-r-0' : 'lg:border-r lg:border-[#8C6F47]/12',
                ].join(' ');

                return (
                  <article
                    key={service.title}
                    className={`group relative overflow-hidden flex flex-col p-6 sm:p-7 transition-all duration-300 ease-out hover:bg-white/[0.34] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.92)] ${dividerClasses}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(255, 255, 255, 0.38) 0%, transparent 55%)',
                      }}
                    />
                    <div className="relative z-10 mb-2.5 flex items-center gap-2.5">
                      <span
                        className="text-[11px] font-medium tracking-[0.18em] text-[#8C6F47]"
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {service.number}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-[#8C6F47]/35 transition-all duration-200 group-hover:w-6 group-hover:bg-[#8C6F47]/70"
                      />
                    </div>

                    <h4
                      className="relative z-10 m-0 mb-2 text-[18px] sm:text-[19px] font-medium text-[#181715] leading-[1.25] tracking-[-0.015em]"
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
                      className="relative z-10 m-0 text-[13.5px] leading-[1.58] text-[#4A453D]"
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
            className={`mt-7 sm:mt-8 p-5 sm:p-7 ${GLASS_PANEL_CLASS}`}
            style={GLASS_PANEL_STYLE}
          >
            <div className="mb-5 pb-4 border-b border-[#8C6F47]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
              <div>
                <div className="mb-1.5 flex items-center gap-2.5">
                  <span
                    className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#8C6F47]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    SPECIALIZED COMPLEMENT
                  </span>
                  <span aria-hidden="true" className="h-px w-6 bg-[#8C6F47]/45" />
                </div>
                <h3
                  id="growth-services-heading"
                  className="m-0 text-[22px] sm:text-[25px] font-normal text-[#181715] leading-[1.18] tracking-[-0.02em]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Growth &amp; Experience Services
                </h3>
              </div>
              <p
                className="m-0 text-[13px] text-[#4A453D]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Design, search visibility, Core Web Vitals speed, and ongoing site care.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 lg:gap-4">
              {GROWTH_SERVICES.map((service) => (
                <article
                  key={service.title}
                  className={`${GLASS_CARD_CLASS} p-4 flex flex-col`}
                  style={GLASS_CARD_STYLE}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0%, transparent 55%)',
                    }}
                  />
                  <div className="relative z-10 mb-2.5 flex items-center gap-2">
                    <span
                      className="text-[11px] font-semibold tracking-[0.18em] text-[#8C6F47]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {service.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-[#8C6F47]/20 transition-colors duration-200 group-hover:bg-[#8C6F47]/55"
                    />
                  </div>
                  <h4
                    className="relative z-10 m-0 mb-1.5 text-[16px] font-medium text-[#181715] leading-[1.28] tracking-[-0.015em]"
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
                    className="relative z-10 m-0 text-[12.5px] leading-[1.52] text-[#3F3A33]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {service.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
