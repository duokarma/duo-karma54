import { useCallback, useEffect, useState } from 'react';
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
import { CardStack, type CardStackItem } from '@/components/ui/card-stack';

interface ServiceItem extends CardStackItem {
  number: string;
  category: string;
  summary: string;
  highlights: [string, string];
  icon: LucideIcon;
  accent: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'core-operations',
    number: '01',
    category: 'CORE OPERATIONS',
    title: 'Custom Business Software',
    summary:
      'Replace messy spreadsheets with one unified system built around your daily workflows, teams, and reporting.',
    highlights: ['ERP & Inventory', 'Role-Based Dashboards'],
    icon: Layers,
    accent: 'rgba(212, 175, 106, 0.24)',
  },
  {
    id: 'web-platforms',
    number: '02',
    category: 'WEB PLATFORMS',
    title: 'Websites & Customer Portals',
    summary:
      'Fast, reliable web apps and client portals where customers can browse, book, track, and pay seamlessly online.',
    highlights: ['Booking & Payments', 'Admin Synced'],
    icon: Globe,
    accent: 'rgba(185, 160, 120, 0.24)',
  },
  {
    id: 'mobile-experience',
    number: '03',
    category: 'MOBILE EXPERIENCE',
    title: 'Mobile Apps for Teams & Customers',
    summary:
      'Dependable iOS, Android, and PWA apps engineered for field teams on-site and customers on the move.',
    highlights: ['iOS, Android & PWA', 'Offline Ready'],
    icon: Smartphone,
    accent: 'rgba(164, 134, 210, 0.22)',
  },
  {
    id: 'automation-ai',
    number: '04',
    category: 'AUTOMATION & AI',
    title: 'Automated Workflows & AI Tools',
    summary:
      'Connect your tools and automate repetitive admin work, lead qualification, and follow-ups so teams focus on growth.',
    highlights: ['AI Concierges', 'WhatsApp & CRM'],
    icon: Sparkles,
    accent: 'rgba(223, 192, 142, 0.26)',
  },
  {
    id: 'infrastructure',
    number: '05',
    category: 'INFRASTRUCTURE',
    title: 'Reliable Systems & Integrations',
    summary:
      'Unify your CRM, billing, inventory, and APIs so data stays synchronized automatically with zero manual re-entry.',
    highlights: ['API Architecture', 'Real-Time Sync'],
    icon: Workflow,
    accent: 'rgba(130, 162, 210, 0.22)',
  },
  {
    id: 'design-growth',
    number: '06',
    category: 'DESIGN & GROWTH',
    title: 'UI/UX Design & Performance',
    summary:
      'Refined, easy-to-use interfaces engineered to load instantaneously and turn visitors into loyal clients.',
    highlights: ['Design Systems', 'Conversion Focused'],
    icon: Palette,
    accent: 'rgba(206, 170, 118, 0.24)',
  },
];

const MINI_STATS = [
  { value: '06', label: 'Core Disciplines' },
  { value: '100%', label: 'Tailor-Built Code' },
  { value: 'End-to-End', label: 'Design to Launch' },
] as const;

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

function ServiceFanCard({
  service,
  active,
  isLight,
}: {
  service: ServiceItem;
  active: boolean;
  isLight: boolean;
}) {
  const Icon = service.icon;

  return (
    <article
      className="group relative h-full w-full flex flex-col justify-between rounded-[24px] p-6 sm:p-8 overflow-hidden transition-shadow duration-500"
      style={{
        background: isLight
          ? 'linear-gradient(160deg, #FFFFFF 0%, #F4EFE5 100%)'
          : 'linear-gradient(160deg, #1B1E26 0%, #0E0F14 100%)',
        border: active
          ? '1px solid rgba(212, 175, 106, 0.55)'
          : isLight
            ? '1px solid rgba(155, 126, 72, 0.24)'
            : '1px solid rgba(255, 255, 255, 0.10)',
        boxShadow: active
          ? '0 32px 72px -20px rgba(0, 0, 0, 0.85), 0 0 42px -12px rgba(212, 175, 106, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
          : '0 24px 54px -22px rgba(0, 0, 0, 0.82), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* Top ambient card glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: active ? 1 : 0.35,
          background: `radial-gradient(380px circle at 22% 16%, ${service.accent}, transparent 68%)`,
        }}
      />

      {/* Oversized faint watermark index */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-2 -top-5 text-[104px] sm:text-[124px] font-light leading-none tracking-[-0.04em]"
        style={{
          fontFamily: "'Fraunces', serif",
          color: isLight
            ? 'rgba(155, 126, 72, 0.08)'
            : active
              ? 'rgba(212, 175, 106, 0.10)'
              : 'rgba(212, 175, 106, 0.05)',
        }}
      >
        {service.number}
      </span>

      {/* Top Row: Sculpted Icon Badge + Action Arrow */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div
          className="relative w-12 h-12 sm:w-13 sm:h-13 rounded-[14px] flex items-center justify-center"
          style={{
            background: isLight
              ? 'linear-gradient(145deg, rgba(200,169,110,0.22), rgba(200,169,110,0.06))'
              : 'linear-gradient(145deg, rgba(212,175,106,0.24), rgba(212,175,106,0.05))',
            border: '1px solid rgba(212, 175, 106, 0.38)',
            boxShadow: '0 10px 26px -10px rgba(212, 175, 106, 0.35)',
          }}
        >
          <Icon
            size={22}
            strokeWidth={1.6}
            className={isLight ? 'text-[#8C6B38]' : 'text-[#DFC8A2]'}
          />
        </div>

        <span
          className="inline-flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-300"
          style={{
            border: active
              ? '1px solid rgba(212, 175, 106, 0.55)'
              : isLight
                ? '1px solid rgba(25,24,21,0.14)'
                : '1px solid rgba(255,255,255,0.14)',
            background: active ? 'rgba(212, 175, 106, 0.14)' : 'transparent',
            color: active ? '#DFC8A2' : isLight ? '#575147' : 'rgba(245,240,230,0.6)',
          }}
        >
          <ArrowUpRight size={15} strokeWidth={1.75} />
        </span>
      </div>

      {/* Category, Title & Summary */}
      <div className="relative z-10 my-auto py-4">
        <div
          className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] mb-2.5"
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
          className="m-0 font-normal tracking-[-0.02em]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(1.35rem, 2.2vw, 1.8rem)',
            lineHeight: 1.16,
            color: isLight ? '#141311' : '#F5F2EA',
          }}
        >
          {service.title}
        </h3>

        <p
          className="mt-3 mb-0 text-[13.5px] sm:text-[14.5px] leading-[1.62]"
          style={{
            fontFamily: "'Inter', sans-serif",
            color: isLight ? '#4A463E' : '#B4B5BE',
          }}
        >
          {service.summary}
        </p>
      </div>

      {/* Bottom Deliverable Pills */}
      <div
        className="relative z-10 pt-4 flex flex-wrap items-center gap-2 border-t"
        style={{
          borderColor: isLight ? 'rgba(155, 126, 72, 0.16)' : 'rgba(255, 255, 255, 0.08)',
        }}
      >
        {service.highlights.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center px-3 py-1 rounded-full text-[10.5px] tracking-[0.04em] font-medium"
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              background: isLight
                ? 'rgba(155, 126, 72, 0.10)'
                : 'rgba(212, 175, 106, 0.10)',
              border: isLight
                ? '1px solid rgba(155, 126, 72, 0.24)'
                : '1px solid rgba(212, 175, 106, 0.24)',
              color: isLight ? '#7A5E31' : '#DFC8A2',
            }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Glowing Champagne-Gold Bottom Bar on active card */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left transition-transform duration-500 ease-out"
        style={{
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          background:
            'linear-gradient(90deg, rgba(212,175,106,0) 0%, #DFC8A2 45%, #B98F4E 100%)',
        }}
      />
    </article>
  );
}

export function Stats() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const prefersReducedMotion = useReducedMotion();
  const isLight = theme === 'light';

  useEffect(() => {
    const syncTheme = (e: Event) => {
      const next = (e as CustomEvent<'light' | 'dark'>).detail;
      if (next === 'light' || next === 'dark') setTheme(next);
    };
    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener('dk-editorial-theme', syncTheme);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('dk-editorial-theme', syncTheme);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const cardWidth = isMobile ? Math.min(316, viewportWidth - 48) : isTablet ? 400 : 460;
  const cardHeight = isMobile ? 350 : 340;

  const handleCardClick = useCallback((_item: ServiceItem, _idx: number, isActive: boolean) => {
    if (isActive) {
      document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
    }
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
      {/* Dual Atmospheric Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 56% 42% at 78% 18%, rgba(204,174,118,0.18), transparent 72%)'
            : 'radial-gradient(ellipse 46% 38% at 16% 24%, rgba(212,175,106,0.12), transparent 70%), radial-gradient(ellipse 48% 36% at 88% 72%, rgba(124,88,180,0.12), transparent 72%)',
        }}
      />

      {/* Architectural Grid */}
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
          className="mb-10 sm:mb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end"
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

        {/* Interactive 3D Fan CardStack */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT_EXPO }}
        >
          <CardStack
            items={SERVICES}
            initialIndex={0}
            maxVisible={isMobile ? 3 : 5}
            cardWidth={cardWidth}
            cardHeight={cardHeight}
            overlap={isMobile ? 0.8 : isTablet ? 0.56 : 0.48}
            spreadDeg={isMobile ? 10 : isTablet ? 20 : 28}
            depthPx={isMobile ? 90 : 140}
            tiltXDeg={isMobile ? 4 : 10}
            activeLiftPx={isMobile ? 12 : 22}
            autoAdvance
            intervalMs={3200}
            pauseOnHover
            showDots
            showArrows
            onCardClick={handleCardClick}
            renderCard={(item, { active }) => (
              <ServiceFanCard service={item} active={active} isLight={isLight} />
            )}
          />
        </motion.div>
      </div>
    </section>
  );
}
