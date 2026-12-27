import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Globe,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

interface ServiceItem {
  number: string;
  category: string;
  title: string;
  summary: string;
  highlights: [string, string];
  icon: LucideIcon;
  accent: string;
}

const SERVICES: ServiceItem[] = [
  {
    number: '01',
    category: 'CORE OPERATIONS',
    title: 'Custom Business Software',
    summary:
      'Replace messy spreadsheets with one unified system built around your daily workflows, teams, and reporting.',
    highlights: ['ERP & Inventory', 'Role-Based Dashboards'],
    icon: Layers,
    accent: 'rgba(212, 175, 106, 0.22)',
  },
  {
    number: '02',
    category: 'WEB PLATFORMS',
    title: 'Websites & Customer Portals',
    summary:
      'Fast, reliable web apps and client portals where customers can browse, book, track, and pay seamlessly online.',
    highlights: ['Booking & Payments', 'Admin Synced'],
    icon: Globe,
    accent: 'rgba(185, 160, 120, 0.22)',
  },
  {
    number: '03',
    category: 'MOBILE EXPERIENCE',
    title: 'Mobile Apps for Teams & Customers',
    summary:
      'Dependable iOS, Android, and PWA apps engineered for field teams on-site and customers on the move.',
    highlights: ['iOS, Android & PWA', 'Offline Ready'],
    icon: Smartphone,
    accent: 'rgba(164, 134, 210, 0.20)',
  },
  {
    number: '04',
    category: 'AUTOMATION & AI',
    title: 'Automated Workflows & AI Tools',
    summary:
      'Connect your tools and automate repetitive admin work, lead qualification, and follow-ups so teams focus on growth.',
    highlights: ['AI Concierges', 'WhatsApp & CRM'],
    icon: Sparkles,
    accent: 'rgba(223, 192, 142, 0.24)',
  },
  {
    number: '05',
    category: 'INFRASTRUCTURE',
    title: 'Reliable Systems & Integrations',
    summary:
      'Unify your CRM, billing, inventory, and APIs so data stays synchronized automatically with zero manual re-entry.',
    highlights: ['API Architecture', 'Real-Time Sync'],
    icon: Workflow,
    accent: 'rgba(130, 162, 210, 0.20)',
  },
  {
    number: '06',
    category: 'DESIGN & GROWTH',
    title: 'UI/UX Design & Performance',
    summary:
      'Refined, easy-to-use interfaces engineered to load instantaneously and turn visitors into loyal clients.',
    highlights: ['Design Systems', 'Conversion Focused'],
    icon: Palette,
    accent: 'rgba(206, 170, 118, 0.22)',
  },
];

const MINI_STATS = [
  { value: '06', label: 'Core Disciplines' },
  { value: '100%', label: 'Tailor-Built Code' },
  { value: 'End-to-End', label: 'Design to Launch' },
] as const;

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

function ServiceCard({
  service,
  index,
  isLight,
  prefersReducedMotion,
}: {
  service: ServiceItem;
  index: number;
  isLight: boolean;
  prefersReducedMotion: boolean | null;
}) {
  const Icon = service.icon;

  const handleMouseMove = useCallback((e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--cx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--cy', `${e.clientY - rect.top}px`);
  }, []);

  const handleClick = useCallback(() => {
    document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.65,
        delay: prefersReducedMotion ? 0 : (index % 3) * 0.09 + Math.floor(index / 3) * 0.06,
        ease: EASE_OUT_EXPO,
      }}
      className="group relative flex flex-col justify-between rounded-[22px] p-6 sm:p-7 overflow-hidden cursor-pointer transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
      style={{
        background: isLight
          ? 'linear-gradient(160deg, rgba(255,255,255,0.92) 0%, rgba(244,239,229,0.9) 100%)'
          : 'linear-gradient(160deg, rgba(26,28,35,0.88) 0%, rgba(14,15,20,0.96) 100%)',
        border: isLight
          ? '1px solid rgba(155, 126, 72, 0.22)'
          : '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: isLight
          ? '0 18px 42px -24px rgba(25, 24, 21, 0.18)'
          : '0 24px 60px -28px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        transform: 'translateZ(0)',
      }}
    >
      {/* Interactive cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(360px circle at var(--cx, 50%) var(--cy, 25%), ${service.accent}, transparent 68%)`,
        }}
      />

      {/* Metallic hover border glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          boxShadow: 'inset 0 0 0 1px rgba(212, 175, 106, 0.42)',
        }}
      />

      {/* Oversized faint watermark index */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-2 -top-4 text-[92px] sm:text-[108px] font-light leading-none tracking-[-0.04em] transition-all duration-500 group-hover:translate-y-1"
        style={{
          fontFamily: "'Fraunces', serif",
          color: isLight ? 'rgba(155, 126, 72, 0.08)' : 'rgba(212, 175, 106, 0.055)',
        }}
      >
        {service.number}
      </span>

      {/* Top Row: Sculpted Icon Badge + Arrow */}
      <div className="relative z-10 flex items-start justify-between gap-4 mb-7">
        <div
          className="relative w-12 h-12 rounded-[14px] flex items-center justify-center transition-all duration-500 group-hover:scale-105"
          style={{
            background: isLight
              ? 'linear-gradient(145deg, rgba(200,169,110,0.22), rgba(200,169,110,0.06))'
              : 'linear-gradient(145deg, rgba(212,175,106,0.20), rgba(212,175,106,0.04))',
            border: '1px solid rgba(212, 175, 106, 0.34)',
            boxShadow: '0 8px 24px -10px rgba(212, 175, 106, 0.35)',
          }}
        >
          <Icon
            size={21}
            strokeWidth={1.6}
            className={isLight ? 'text-[#8C6B38]' : 'text-[#DFC8A2]'}
          />
        </div>

        <span
          className="inline-flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 group-hover:bg-[#D4AF6A] group-hover:border-[#D4AF6A] group-hover:text-[#0B0C0F]"
          style={{
            border: isLight
              ? '1px solid rgba(25,24,21,0.14)'
              : '1px solid rgba(255,255,255,0.12)',
            color: isLight ? '#575147' : 'rgba(245,240,230,0.65)',
          }}
        >
          <ArrowUpRight
            size={15}
            strokeWidth={1.75}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>

      {/* Category & Title & Summary */}
      <div className="relative z-10 flex-1">
        <div
          className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] mb-2.5"
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            color: isLight ? '#8C6B38' : '#C8A96E',
          }}
        >
          <span>{service.number}</span>
          <span aria-hidden="true" className="opacity-45">
            /
          </span>
          <span>{service.category}</span>
        </div>

        <h3
          className="m-0 font-normal tracking-[-0.02em] transition-colors duration-300"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(1.32rem, 1.8vw, 1.6rem)',
            lineHeight: 1.2,
            color: isLight ? '#141311' : '#F5F2EA',
          }}
        >
          {service.title}
        </h3>

        <p
          className="mt-3 mb-0 text-[13.5px] sm:text-[14.2px] leading-[1.64]"
          style={{
            fontFamily: "'Inter', sans-serif",
            color: isLight ? '#4A463E' : '#A9AAB4',
          }}
        >
          {service.summary}
        </p>
      </div>

      {/* Bottom Deliverable Pills */}
      <div
        className="relative z-10 mt-6 pt-4 flex flex-wrap items-center gap-2 border-t"
        style={{
          borderColor: isLight ? 'rgba(155, 126, 72, 0.16)' : 'rgba(255, 255, 255, 0.07)',
        }}
      >
        {service.highlights.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[10.5px] tracking-[0.04em] font-medium transition-colors duration-300"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              background: isLight
                ? 'rgba(155, 126, 72, 0.10)'
                : 'rgba(212, 175, 106, 0.08)',
              border: isLight
                ? '1px solid rgba(155, 126, 72, 0.22)'
                : '1px solid rgba(212, 175, 106, 0.18)',
              color: isLight ? '#7A5E31' : '#DFC8A2',
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Animated Champagne-Gold Bottom Bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"
        style={{
          background:
            'linear-gradient(90deg, rgba(212,175,106,0) 0%, #DFC8A2 45%, #B98F4E 100%)',
        }}
      />
    </motion.article>
  );
}

export function Stats() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const prefersReducedMotion = useReducedMotion();
  const isLight = theme === 'light';

  useEffect(() => {
    const syncTheme = (e: Event) => {
      const next = (e as CustomEvent<'light' | 'dark'>).detail;
      if (next === 'light' || next === 'dark') {
        setTheme(next);
      }
    };
    window.addEventListener('dk-editorial-theme', syncTheme);
    return () => window.removeEventListener('dk-editorial-theme', syncTheme);
  }, []);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      data-theme={theme}
      className="relative z-[2] -mt-px overflow-x-clip px-[5%] sm:px-[6%] lg:px-[7%] py-20 sm:py-28 lg:py-32"
      style={{
        background: isLight
          ? 'linear-gradient(180deg, #F5F3EE 0%, #EAE6DD 100%)'
          : 'linear-gradient(180deg, #0A0B0E 0%, #0D0F15 48%, #11110F 100%)',
        color: isLight ? '#141311' : '#F5F2EA',
      }}
    >
      {/* Dual Atmospheric Glows (Champagne Gold + Subtle Deep Violet) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 56% 42% at 78% 18%, rgba(204,174,118,0.18), transparent 72%)'
            : 'radial-gradient(ellipse 46% 38% at 16% 24%, rgba(212,175,106,0.12), transparent 70%), radial-gradient(ellipse 48% 36% at 88% 72%, rgba(124,88,180,0.12), transparent 72%)',
        }}
      />

      {/* Fine Architectural Grid with Soft Radial Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: isLight
            ? 'linear-gradient(to right, rgba(25,24,21,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(25,24,21,0.04) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 84% 72% at 50% 46%, black 24%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 84% 72% at 50% 46%, black 24%, transparent 100%)',
        }}
      />

      {/* Seamless bottom blend into WhatWeBuild (#11110F) */}
      {!isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 z-[4]"
          style={{
            background:
              'linear-gradient(180deg, rgba(17, 17, 15, 0) 0%, rgba(17, 17, 15, 0.56) 52%, #11110F 100%)',
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {/* Header Split */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="mb-12 sm:mb-16 lg:mb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end"
        >
          <div className="lg:col-span-7">
            <div
              className="flex items-center gap-3 text-[11px] uppercase tracking-[0.26em] mb-5"
              style={{
                color: isLight ? '#8C6B38' : '#D4AF6A',
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              <span
                aria-hidden="true"
                className="inline-block w-8 h-px"
                style={{
                  background: isLight
                    ? '#8C6B38'
                    : 'linear-gradient(90deg, #D4AF6A, rgba(212,175,106,0.2))',
                }}
              />
              <span>How We Help Your Business</span>
            </div>

            <h2
              id="services-heading"
              className="m-0 font-normal tracking-[-0.03em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(2.3rem, 4.7vw, 4rem)',
                lineHeight: 1.04,
              }}
            >
              Software built to make
              <br className="hidden sm:block" /> your business run{' '}
              <span
                className="italic font-light"
                style={{
                  background: isLight
                    ? 'linear-gradient(120deg, #7A5C2E 0%, #B88E4A 100%)'
                    : 'linear-gradient(120deg, #F6E4BC 0%, #D4AF6A 55%, #A67E43 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                smoother.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6 lg:items-end lg:text-right">
            <p
              className="m-0 text-[15px] sm:text-[15.5px] leading-[1.68] max-w-[420px]"
              style={{
                color: isLight ? '#4A463E' : '#B4B5BE',
                fontFamily: "'Inter', sans-serif",
              }}
            >
              We craft custom software, web platforms, and mobile apps that eliminate manual friction and scale cleanly with your growth.
            </p>

            {/* Refined 3-Stat Strip */}
            <div
              className="flex items-center gap-5 sm:gap-7 pt-4 border-t w-full max-w-[420px] lg:justify-end"
              style={{
                borderColor: isLight
                  ? 'rgba(155, 126, 72, 0.22)'
                  : 'rgba(212, 175, 106, 0.18)',
              }}
            >
              {MINI_STATS.map((stat) => (
                <div key={stat.label} className="text-left lg:text-right">
                  <div
                    className="text-[18px] sm:text-[20px] font-normal leading-none tracking-[-0.02em]"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      color: isLight ? '#8C6B38' : '#DFC8A2',
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    className="mt-1.5 text-[10px] sm:text-[10.5px] uppercase tracking-[0.1em]"
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      color: isLight ? '#6B6355' : 'rgba(245,240,230,0.52)',
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* 2×3 Premium Animated Capability Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {SERVICES.map((service, index) => (
            <ServiceCard
              key={service.number}
              service={service}
              index={index}
              isLight={isLight}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
