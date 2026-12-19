import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Eyebrow } from './ui/Eyebrow';
import { Reveal } from './ui/Reveal';

interface CoreServiceRow {
  number: string;
  category: string;
  title: string;
  summary: string;
  detail: string;
}

interface GrowthCapability {
  number: string;
  title: string;
  summary: string;
}

const CORE_SERVICES: CoreServiceRow[] = [
  {
    number: '01',
    category: 'CORE SYSTEMS',
    title: 'Custom Software Development',
    summary:
      'Tailor-made business software, custom platforms, and workflow-specific applications engineered around your operational rules.',
    detail: 'Domain Logic · Internal Consoles · Role Control',
  },
  {
    number: '02',
    category: 'WEB PLATFORMS',
    title: 'Web Application Development',
    summary:
      'Responsive SaaS platforms, business web apps, and customer or employee portals connecting teams in one place.',
    detail: 'SaaS Architecture · Portals · Real-Time UI',
  },
  {
    number: '03',
    category: 'ARCHITECTURE',
    title: 'Backend & API Engineering',
    summary:
      'Resilient server architecture, database engineering, REST APIs, authentication, and third-party integrations built to scale.',
    detail: 'PostgreSQL · Auth & RLS · API Pipelines',
  },
  {
    number: '04',
    category: 'MOBILITY',
    title: 'Mobile App Development',
    summary:
      'Dependable Android and iOS applications plus business mobility solutions for field teams and everyday customer access.',
    detail: 'iOS & Android · Field Sync · Offline-Ready',
  },
  {
    number: '05',
    category: 'INTELLIGENCE',
    title: 'AI & Intelligent Automation',
    summary:
      'Practical AI assistants, agents, and intelligent workflow integrations that automate repetitive business processes.',
    detail: 'AI Agents · Automated Triage · Scheduling',
  },
  {
    number: '06',
    category: 'ENTERPRISE',
    title: 'Business Systems & Integrations',
    summary:
      'Unified CRM, ERP, inventory, billing, and reporting platforms connected into one operational system.',
    detail: 'ERP · CRM · Inventory & Billing Sync',
  },
];

const GROWTH_SERVICES: GrowthCapability[] = [
  {
    number: '01',
    title: 'UI/UX & Product Design',
    summary: 'User research, wireframes, prototypes, and reusable design systems.',
  },
  {
    number: '02',
    title: 'Website Design & Development',
    summary: 'Editorial business websites, landing pages, and responsive builds.',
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
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const scrollToInquiry = () => {
    const el = document.getElementById('footer');
    if (!el) return;
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 84;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - (headerHeight + 8));
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden px-[5%] py-20 sm:py-28 lg:py-32 border-b border-white/[0.08]"
      style={{
        background: 'linear-gradient(180deg, #090E1A 0%, #0D1426 52%, #090E1A 100%)',
        color: '#FAF7F2',
      }}
    >
      {/* Subtle Midnight Navy & Champagne Ambient Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse 65% 45% at 18% 20%, rgba(200, 165, 114, 0.06) 0%, transparent 70%)',
            'radial-gradient(ellipse 55% 50% at 85% 75%, rgba(30, 58, 138, 0.14) 0%, transparent 75%)',
          ].join(', '),
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1220px]">
        {/* Section Introduction */}
        <Reveal>
          <div className="mb-14 sm:mb-18 lg:mb-20 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Eyebrow accentColor="#C8A572">WHAT WE DO</Eyebrow>
              <h2
                id="services-heading"
                className="m-0 font-normal tracking-[-0.025em] text-[#FAF7F2]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(30px, 4vw, 52px)',
                  lineHeight: 1.12,
                  maxWidth: 680,
                }}
              >
                Engineering ideas into{' '}
                <span className="italic text-[#DFC8A2]">intelligent systems.</span>
              </h2>
            </div>

            <p
              className="m-0 text-[14px] sm:text-[15px] leading-[1.65] text-[#B8C0CC] max-w-[400px]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              End-to-end software, web platforms, backend infrastructure, mobile apps, and AI automation—engineered around your real-world operations.
            </p>
          </div>
        </Reveal>

        {/* Editorial Service Index: 6 Core Services as Horizontal Rows */}
        <div
          aria-labelledby="core-services-heading"
          className="border-t border-[#D4BE98]/25"
        >
          <h3 id="core-services-heading" className="sr-only">
            Core Engineering Services
          </h3>

          {CORE_SERVICES.map((service, idx) => {
            const isHovered = hoveredIndex === idx;
            const isEven = idx % 2 === 1;

            return (
              <div
                key={service.number}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex((prev) => (prev === idx ? null : prev))}
                onClick={scrollToInquiry}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    scrollToInquiry();
                  }
                }}
                aria-label={`${service.title} — Discuss this capability`}
                className={`group relative cursor-pointer border-b border-white/[0.08] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4BE98] ${
                  isEven ? 'bg-white/[0.012]' : 'bg-transparent'
                }`}
              >
                {/* Subtle Active-Row Illumination */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(212, 190, 152, 0.07) 0%, rgba(30, 41, 59, 0.35) 55%, transparent 100%)',
                  }}
                />

                {/* Thin Champagne-Gold Top Accent Rule on Hover */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 left-0 right-0 h-px transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(212, 190, 152, 0.65) 0%, rgba(212, 190, 152, 0.15) 60%, transparent 100%)',
                  }}
                />

                <div className="relative z-10 py-7 sm:py-9 lg:py-10 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start md:items-center">
                  {/* Col 1: Two-Digit Service Number & Category */}
                  <div className="md:col-span-3 flex items-baseline md:flex-col md:items-start gap-3 md:gap-1.5">
                    <span
                      className="text-[28px] sm:text-[34px] lg:text-[38px] font-normal leading-none tracking-[-0.02em] transition-colors duration-300"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        color: isHovered ? '#D4BE98' : 'rgba(245, 241, 232, 0.38)',
                      }}
                    >
                      {service.number}
                    </span>
                    <span
                      className="text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-300"
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        color: isHovered ? '#C8A572' : '#7E8898',
                      }}
                    >
                      {service.category}
                    </span>
                  </div>

                  {/* Col 2: Service Title + Contextual Technical Detail */}
                  <div className="md:col-span-4">
                    <h4
                      className="m-0 font-normal tracking-[-0.015em] transition-colors duration-300"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        fontSize: 'clamp(21px, 2.1vw, 27px)',
                        lineHeight: 1.2,
                        color: isHovered ? '#E6D2AF' : '#FAF7F2',
                      }}
                    >
                      {service.title}
                    </h4>

                    <div
                      className={`mt-2 text-[11px] tracking-[0.08em] text-[#C8A572]/85 transition-all duration-300 ${
                        isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-0.5 md:opacity-0'
                      }`}
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {service.detail}
                    </div>
                  </div>

                  {/* Col 3: Concise Description */}
                  <div className="md:col-span-4">
                    <p
                      className="m-0 text-[14px] leading-[1.65] text-[#B8C0CC]"
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {service.summary}
                    </p>
                  </div>

                  {/* Col 4: Refined Arrow Indicator */}
                  <div className="hidden md:flex md:col-span-1 justify-end items-center">
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all duration-300 ${
                        isHovered
                          ? 'border-[#D4BE98]/60 text-[#D4BE98] translate-x-1'
                          : 'border-white/[0.1] text-white/35 translate-x-0'
                      }`}
                    >
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Growth & Experience Services — Compact Capabilities Strip */}
        <Reveal delay={0.08}>
          <div
            aria-labelledby="growth-services-heading"
            className="mt-16 sm:mt-20 pt-10 sm:pt-12 border-t border-[#D4BE98]/25"
          >
            <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div
                  className="text-[10.5px] uppercase tracking-[0.22em] text-[#C8A572] mb-2"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  SPECIALIZED COMPLEMENT
                </div>
                <h3
                  id="growth-services-heading"
                  className="m-0 text-[22px] sm:text-[26px] font-normal text-[#FAF7F2] tracking-[-0.02em]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Growth &amp; Experience Services
                </h3>
              </div>
              <p
                className="m-0 text-[13px] text-[#94A3B8]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Design, search visibility, Core Web Vitals speed, and ongoing site care.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-6 lg:gap-y-0">
              {GROWTH_SERVICES.map((item, idx) => (
                <div
                  key={item.number}
                  className={`py-2 sm:pr-6 ${
                    idx > 0 ? 'lg:pl-6 lg:border-l lg:border-white/[0.08]' : ''
                  }`}
                >
                  <div
                    className="text-[11px] tracking-[0.18em] text-[#C8A572]/85 mb-2"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {item.number}
                  </div>
                  <h4
                    className="m-0 mb-1.5 text-[16px] font-normal text-[#FAF7F2] leading-[1.3]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    {item.title}
                  </h4>
                  <p
                    className="m-0 text-[13px] leading-[1.58] text-[#9AA4B4]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
