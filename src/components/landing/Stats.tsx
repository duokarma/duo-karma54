import { useEffect, useState } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { CardStack, type CardStackItem } from '@/components/ui/card-stack';

interface ServiceItem extends CardStackItem {
  number: string;
  category: string;
  summary: string;
  highlights: [string, string];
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
    accent: 'rgba(206, 170, 118, 0.24)',
  },
];

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

function ServiceFanCard({
  service,
  active,
  offset,
  isLight,
}: {
  service: ServiceItem;
  active: boolean;
  offset: number;
  isLight: boolean;
}) {
  const depth = Math.abs(offset);
  const scrimOpacity = isLight ? Math.min(0.28, depth * 0.12) : Math.min(0.54, depth * 0.24);

  return (
    <article
      className="group relative h-full w-full flex flex-col justify-between rounded-[20px] p-6 sm:p-8 overflow-hidden transition-[border-color,box-shadow] duration-500"
      style={{
        background: isLight
          ? 'linear-gradient(165deg, #FFFFFF 0%, #F4F0E7 58%, #EAE3D5 100%)'
          : 'linear-gradient(165deg, #1A1B20 0%, #121317 52%, #0C0D10 100%)',
        border: active
          ? isLight
            ? '1px solid rgba(155, 126, 72, 0.45)'
            : '1px solid rgba(212, 175, 106, 0.42)'
          : isLight
            ? '1px solid rgba(155, 126, 72, 0.18)'
            : '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: active
          ? isLight
            ? '0 34px 70px -18px rgba(24, 20, 14, 0.28), 0 12px 24px -10px rgba(24, 20, 14, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
            : '0 40px 80px -20px rgba(0, 0, 0, 0.95), 0 18px 36px -14px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(212, 175, 106, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.11)'
          : isLight
            ? '0 22px 44px -18px rgba(24, 20, 14, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)'
            : '0 26px 52px -18px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* Subtle tactile grain texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Restrained directional top-edge sheen on active card only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 transition-opacity duration-500"
        style={{
          opacity: active ? 1 : 0,
          background: isLight
            ? 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 100%)'
            : 'linear-gradient(180deg, rgba(212,175,106,0.09) 0%, rgba(212,175,106,0) 100%)',
        }}
      />

      {/* Engraved index numeral inside card bounds with smooth vertical fade */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-6 top-5 text-[52px] sm:text-[64px] font-light leading-none tracking-[-0.04em]"
        style={{
          fontFamily: "'Fraunces', serif",
          color: isLight
            ? active
              ? 'rgba(130, 102, 54, 0.22)'
              : 'rgba(130, 102, 54, 0.12)'
            : active
              ? 'rgba(212, 175, 106, 0.22)'
              : 'rgba(212, 175, 106, 0.08)',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.12) 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.12) 100%)',
        }}
      >
        {service.number}
      </span>

      {/* Top Metadata Row */}
      <div
        className="relative z-10 flex items-center gap-2.5 pb-4 border-b text-[10px] uppercase tracking-[0.22em]"
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          color: isLight ? '#8C6B38' : '#C8A96E',
          borderColor: isLight ? 'rgba(155, 126, 72, 0.16)' : 'rgba(255, 255, 255, 0.07)',
        }}
      >
        <span className="font-medium">{service.number}</span>
        <span aria-hidden="true" className="opacity-35">
          /
        </span>
        <span className={isLight ? 'text-[#6A6254]' : 'text-[#9E9DA5]'}>{service.category}</span>
      </div>

      {/* Title & Summary */}
      <div className="relative z-10 my-auto py-4 pr-10">
        <h3
          className="m-0 font-normal tracking-[-0.02em]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(1.32rem, 2.05vw, 1.72rem)',
            lineHeight: 1.16,
            color: isLight ? '#141311' : '#F4F1E8',
          }}
        >
          {service.title}
        </h3>

        <p
          className="mt-3 mb-0 text-[13.5px] sm:text-[14px] leading-[1.62]"
          style={{
            fontFamily: "'Inter', sans-serif",
            color: isLight ? '#4A463E' : '#A7A8B1',
          }}
        >
          {service.summary}
        </p>
      </div>

      {/* Bottom Typographic Deliverables */}
      <div
        className="relative z-10 pt-4 flex items-center justify-between gap-3 border-t text-[10.5px] tracking-[0.06em]"
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          borderColor: isLight ? 'rgba(155, 126, 72, 0.16)' : 'rgba(255, 255, 255, 0.07)',
          color: isLight ? '#7A5E31' : '#C9B38A',
        }}
      >
        <span className="truncate">{service.highlights[0]}</span>
        <span className="truncate text-right">{service.highlights[1]}</span>
      </div>

      {/* Progressive Depth Shading Scrim for cards behind the active card */}
      {depth > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-500"
          style={{
            background: isLight ? '#E6DFD2' : '#050608',
            opacity: scrimOpacity,
          }}
        />
      )}

      {/* Subtle gold bottom hairline accent on active card */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-0 h-px origin-center transition-transform duration-500 ease-out"
        style={{
          transform: active ? 'scaleX(1)' : 'scaleX(0)',
          background:
            'linear-gradient(90deg, rgba(212,175,106,0) 0%, rgba(212,175,106,0.75) 50%, rgba(212,175,106,0) 100%)',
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
  const isWide = viewportWidth >= 1280;
  const cardWidth = isMobile
    ? Math.min(300, viewportWidth - 64)
    : isTablet
      ? 356
      : isWide
        ? 416
        : 380;
  const cardHeight = isMobile ? 332 : 318;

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
      {/* Restrained Atmospheric Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 56% 42% at 78% 18%, rgba(204,174,118,0.16), transparent 72%)'
            : 'radial-gradient(ellipse 52% 40% at 50% 58%, rgba(212,175,106,0.06), transparent 72%)',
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
              className="m-0 text-[14.5px] sm:text-[15.5px] font-light leading-[1.75] tracking-[0.015em] max-w-[420px]"
              style={{
                color: isLight ? '#4A463E' : '#C8C6BE',
                fontFamily: "'Montserrat', sans-serif",
              }}
            >
              We craft custom software, web platforms, and mobile apps that eliminate manual friction and scale cleanly with your growth.
            </p>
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
            maxVisible={viewportWidth < 768 ? 3 : 5}
            cardWidth={cardWidth}
            cardHeight={cardHeight}
            overlap={isMobile ? 0.84 : isTablet ? 0.62 : isWide ? 0.56 : 0.6}
            spreadDeg={isMobile ? 8 : isTablet ? 14 : 18}
            depthPx={isMobile ? 70 : 120}
            tiltXDeg={isMobile ? 3 : 6}
            activeLiftPx={isMobile ? 10 : 16}
            autoAdvance
            intervalMs={3200}
            pauseOnHover
            showDots
            showArrows
            renderCard={(item, { active, offset }) => (
              <ServiceFanCard service={item} active={active} offset={offset} isLight={isLight} />
            )}
          />
        </motion.div>
      </div>
    </section>
  );
}
