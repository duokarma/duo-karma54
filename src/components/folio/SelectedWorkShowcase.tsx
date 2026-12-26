import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FOLIO_PROJECTS, type FolioProject } from '@/components/landing/magazine/folio-projects';
import { MemoFolder, type MemoFolderItem } from '@/components/ui/memo-folder';
import { trackSeoEvent } from '@/lib/analytics';

interface ScreenshotMeta {
  alt: string;
  width: number;
  height: number;
  image?: string;
  imagePosition?: 'top' | 'center';
  surface: string;
  lightText: boolean;
  tabSurface?: string;
  tabTextColor?: string;
  tabMetaColor?: string;
  summary: string;
  cardMeta: string;
}

const SCREENSHOT_META: Record<string, ScreenshotMeta> = {
  ten11: {
    alt: 'TEN11 luxury salon operating system interface screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#1C1A17',
    lightText: true,
    tabSurface: '#1C1A17',
    tabTextColor: '#F5F4F0',
    tabMetaColor: 'rgba(245, 244, 240, 0.62)',
    summary: 'Salon admin portal for visits, staff schedules, inventory, and GST billing.',
    cardMeta: 'Salon admin portal',
  },
  alvoun: {
    alt: 'ALVOUN field sales and distribution PWA screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#F2ECE1',
    lightText: false,
    tabSurface: '#F2ECE1',
    tabTextColor: '#1C1A17',
    tabMetaColor: 'rgba(28, 26, 23, 0.62)',
    summary: 'Field sales PWA for routes, billing, stock batches, and dues.',
    cardMeta: 'Field sales PWA',
  },
  pathway: {
    alt: 'PATHWAY education consultancy website homepage screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'top',
    surface: '#CBD0D6',
    lightText: false,
    tabSurface: '#CBD0D6',
    tabTextColor: '#1C1A17',
    tabMetaColor: 'rgba(28, 26, 23, 0.64)',
    summary: 'Consultancy website paired with an internal admissions and visa CRM.',
    cardMeta: 'Website & admissions CRM',
  },
  'level-up': {
    alt: 'LEVEL UP pool and snooker club operations terminal screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#1A211C',
    lightText: true,
    tabSurface: '#1A211C',
    tabTextColor: '#C8A96E',
    tabMetaColor: 'rgba(200, 169, 110, 0.72)',
    summary: 'Operations terminal with live table timers, F&B billing, and role access.',
    cardMeta: 'Club operations terminal',
  },
  'wow-salon': {
    alt: 'WOW SALON About page and reception desk screenshot',
    width: 1262,
    height: 708,
    image: '/folio/wow-salon-2.webp',
    imagePosition: 'top',
    surface: '#F9F8F5',
    lightText: false,
    summary: 'Salon website and branch suite for bookings, catalogs, and GST invoices.',
    cardMeta: 'Website & branch suite',
  },
  'al-bhurani': {
    alt: 'AL-BHURANI POS and barcode inventory project card',
    width: 1280,
    height: 800,
    surface: '#181511',
    lightText: true,
    summary: 'POS billing with barcode scanning, thermal labels, and accounts.',
    cardMeta: 'POS & barcode inventory',
  },
  'duokarma-gymos': {
    alt: 'DuoKarma GymOS desktop dashboard screenshot for Forge Strength Club',
    width: 1600,
    height: 900,
    image: '/folio/gymos-1.jpg',
    imagePosition: 'center',
    surface: '#181512',
    lightText: true,
    summary: 'Offline Windows gym suite with SQLite storage and QR check-in.',
    cardMeta: 'Windows desktop · Flagship',
  },
  'vj-hair-salon': {
    alt: 'VJ HAIR & BEAUTY salon portal project card',
    width: 1280,
    height: 800,
    surface: '#F2EDE4',
    lightText: false,
    summary: 'Salon portal for appointments, client history, payouts, and PDF bills.',
    cardMeta: 'Salon portal & billing',
  },
  'al-sayab': {
    alt: 'AL SAYAB CONCIERGE WhatsApp assistant and 4-stage CRM pipeline screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'top',
    surface: '#10141A',
    lightText: true,
    summary: 'WhatsApp concierge linked to a 4-stage real-estate CRM.',
    cardMeta: 'CRM demo · Live showcase',
  },
  'evan-e-hakimi': {
    alt: 'EVAN-E-HAKIMI and Qadri Hall banquet venue website screenshot',
    width: 1024,
    height: 426,
    imagePosition: 'center',
    surface: '#181511',
    lightText: true,
    summary: 'Dual-hall banquet venue site with availability enquiries and direct calls.',
    cardMeta: 'Venue site · Live website',
  },
};

function toMemoFolderItem(project: FolioProject): MemoFolderItem {
  const meta = SCREENSHOT_META[project.id];
  return {
    id: project.id,
    number: project.number,
    title: project.name,
    category: project.category,
    sector: project.sector,
    platform: project.platform,
    status: project.status,
    description: project.overview,
    summary: meta?.summary,
    cardMeta: meta?.cardMeta,
    engineered: project.engineered,
    features: project.features,
    stack: project.stack,
    accentColor: project.accentColor,
    bg: project.bg,
    surface: meta?.surface,
    lightText: meta?.lightText,
    tabSurface: meta?.tabSurface,
    tabTextColor: meta?.tabTextColor,
    tabMetaColor: meta?.tabMetaColor,
    image: meta?.image ?? project.screenshots[0],
    imageAlt: meta?.alt ?? `${project.name} ${project.category} screenshot`,
    imagePosition: meta?.imagePosition ?? 'top',
    width: meta?.width ?? 1280,
    height: meta?.height ?? 800,
    specKind: project.mockupKind,
    logoUrl: project.logoUrl,
    liveUrl: project.liveUrl,
    demoUrl: project.demoUrl,
  };
}

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const FOLIO_STYLES = `
.dk-folio-archive {
  --fl-bg-start: #050406;
  --fl-bg-end: #08060A;
  --fl-glow-violet: radial-gradient(ellipse 36% 32% at 69% 46%, rgba(124, 82, 184, 0.24) 0%, rgba(82, 52, 130, 0.09) 46%, transparent 74%),
    radial-gradient(ellipse 38% 28% at 96% 86%, rgba(96, 62, 148, 0.20) 0%, rgba(56, 36, 92, 0.06) 52%, transparent 78%),
    radial-gradient(ellipse 32% 24% at 4% 90%, rgba(88, 58, 138, 0.14) 0%, transparent 72%);
  --fl-glow-gold: radial-gradient(ellipse 34% 26% at 62% 84%, rgba(214, 178, 118, 0.14) 0%, rgba(200, 169, 110, 0.04) 48%, transparent 76%);
  --fl-vignette: radial-gradient(ellipse 90% 86% at 50% 48%, transparent 48%, rgba(3, 2, 5, 0.78) 100%);
  --fl-text-primary: #F5F4F0;
  --fl-text-secondary: #A9A6AD;
  --fl-accent: #DFC08E;
  --fl-accent-strong: #F2D6A2;
  --fl-grain: 0.022;
  background: linear-gradient(180deg, #040305 0%, var(--fl-bg-start) 38%, var(--fl-bg-end) 100%);
  color: var(--fl-text-primary);
}
@media (max-width: 1023px) {
  .dk-folio-archive {
    --fl-glow-violet: radial-gradient(ellipse 68% 36% at 50% 66%, rgba(118, 78, 176, 0.20) 0%, rgba(74, 48, 118, 0.07) 48%, transparent 76%);
    --fl-glow-gold: radial-gradient(ellipse 62% 24% at 50% 84%, rgba(214, 178, 118, 0.12) 0%, transparent 74%);
  }
}
`;

const METRICS = [
  { value: '10+', label: 'Projects' },
  { value: '04', label: 'Industries' },
  { value: '03', label: 'Core Disciplines' },
] as const;

export default function SelectedWorkShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [inView, setInView] = useState(false);

  const items = useMemo(() => FOLIO_PROJECTS.map(toMemoFolderItem), []);

  // Notify NexusWidget so its floating greeting stays clear while browsing the archive
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('duokarma:folio-state', {
        detail: { inView, isOpen },
      })
    );
  }, [inView, isOpen]);

  const handleProjectNavigate = useCallback((item: MemoFolderItem, target: string) => {
    trackSeoEvent('project_click', {
      source: 'memo_folder_archive',
      project_id: item.id,
      destination: target,
    });
  }, []);

  const handleInquiryClick = useCallback((item: MemoFolderItem) => {
    trackSeoEvent('contact_click', {
      method: 'cta',
      location: 'memo_folder_project',
      project_id: item.id,
    });
    document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <section
      ref={sectionRef}
      id="folio"
      aria-labelledby="selected-work-heading"
      data-theme="dark"
      className="dk-folio-archive relative z-[2] mt-0 overflow-x-clip px-5 sm:px-6 lg:px-[5%] pt-16 sm:pt-20 lg:pt-24 pb-16 sm:pb-24 lg:pb-28"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{FOLIO_STYLES}</style>

      {/* Subtle violet atmospheric rim glows matching reference obsidian-violet mood */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--fl-glow-violet)' }}
      />

      {/* Focused warm champagne spotlight glow around the pedestal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--fl-glow-gold)' }}
      />

      {/* Oversized faint DUOKARMA watermark behind the right half of the stage (hidden on small screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[3%] top-[22%] hidden lg:flex items-center justify-end select-none"
      >
        <span
          className="whitespace-nowrap font-normal uppercase tracking-[0.08em]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: 'clamp(4.4rem, 7.6vw, 7.6rem)',
            lineHeight: 0.9,
            color: 'rgba(235, 232, 240, 0.068)',
          }}
        >
          DUOKARMA
        </span>
      </div>

      {/* Sleek curved architectural dark obsidian metallic ribbon arc with bright gold specular rim */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 760"
        fill="none"
        preserveAspectRatio="xMaxYMid slice"
        className="pointer-events-none absolute right-0 top-0 h-full w-[78%] hidden lg:block"
      >
        <defs>
          <linearGradient id="dk-folio-arc-fill" x1="18%" y1="10%" x2="90%" y2="85%">
            <stop offset="0%" stopColor="rgba(16, 14, 20, 0.25)" />
            <stop offset="48%" stopColor="rgba(26, 22, 26, 0.72)" />
            <stop offset="100%" stopColor="rgba(8, 7, 10, 0.92)" />
          </linearGradient>
          <linearGradient id="dk-folio-arc-stroke" x1="15%" y1="4%" x2="92%" y2="86%">
            <stop offset="0%" stopColor="rgba(246, 223, 176, 0)" />
            <stop offset="28%" stopColor="rgba(246, 223, 176, 0.85)" />
            <stop offset="52%" stopColor="rgba(200, 169, 110, 0.55)" />
            <stop offset="78%" stopColor="rgba(156, 116, 206, 0.22)" />
            <stop offset="100%" stopColor="rgba(200, 169, 110, 0)" />
          </linearGradient>
          <linearGradient id="dk-folio-arc-violet" x1="0%" y1="40%" x2="100%" y2="60%">
            <stop offset="0%" stopColor="rgba(128, 86, 192, 0)" />
            <stop offset="45%" stopColor="rgba(138, 96, 204, 0.42)" />
            <stop offset="100%" stopColor="rgba(128, 86, 192, 0)" />
          </linearGradient>
        </defs>
        {/* Broad dark metallic ribbon body */}
        <path
          d="M 1060 92 C 660 66, 390 250, 326 520 C 296 646, 322 728, 390 788"
          stroke="url(#dk-folio-arc-fill)"
          strokeWidth="84"
          strokeLinecap="round"
        />
        {/* Crisp upper specular champagne-gold edge highlight */}
        <path
          d="M 1052 54 C 646 28, 366 218, 294 494"
          stroke="url(#dk-folio-arc-stroke)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Subtle violet rim accent beneath the curve */}
        <path
          d="M 520 264 C 420 330, 358 418, 336 516"
          stroke="url(#dk-folio-arc-violet)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Outer fine hairline */}
        <path
          d="M 1060 128 C 680 104, 422 280, 364 536 C 338 650, 364 726, 434 786"
          stroke="rgba(223, 192, 142, 0.14)"
          strokeWidth="1"
        />
      </svg>

      {/* Soft dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--fl-vignette)' }}
      />

      {/* Subtle matte film-grain overlay matching surrounding DuoKarma sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: GRAIN_SVG,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
          opacity: 'var(--fl-grain)',
        }}
      />

      {/* Right-side subtle uppercase discipline tag (desktop horizontal with fine gold underline) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[4%] bottom-[17%] hidden xl:flex flex-col items-end gap-2 z-20 transition-opacity duration-500"
        style={{
          opacity: isOpen ? 0 : 0.82,
        }}
      >
        <span
          className="uppercase font-medium tracking-[0.26em] text-[10px]"
          style={{
            color: 'rgba(223, 192, 142, 0.82)',
            fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          IDEAS • STRATEGY • ENGINEERING
        </span>
        <span
          className="block h-[1px] w-[260px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(200, 169, 110, 0) 0%, rgba(223, 192, 142, 0.52) 55%, rgba(200, 169, 110, 0.14) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px]">
        {/* Stage Layout: On desktop closed/hover, Editorial Column overlays left side cleanly while MemoFolder remains full-width (so 10-card open spread never remounts). On mobile, stacks vertically. */}
        <div className="relative w-full">
          {/* Left Editorial Column */}
          <div
            className={[
              'transition-all duration-500 ease-out',
              isOpen
                ? 'mb-6 lg:mb-4 lg:max-w-[560px]'
                : 'mb-12 lg:mb-0 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:z-20 lg:w-[44%] lg:flex lg:flex-col lg:justify-center',
            ].join(' ')}
            style={{
              opacity: isOpen ? 1 : 1,
            }}
          >
            <div className={isOpen ? '' : 'lg:pointer-events-auto lg:pr-8'}>
              {/* Two-Line Serif Display Headline */}
              <h2
                id="selected-work-heading"
                className="m-0 font-normal tracking-[-0.028em]"
                style={{
                  color: 'var(--fl-text-primary)',
                  fontFamily: "'Fraunces', serif",
                  fontSize: isOpen
                    ? 'clamp(1.75rem, 2.8vw, 2.45rem)'
                    : 'clamp(2.35rem, 4.5vw, 4.15rem)',
                  lineHeight: 1.03,
                  transition: 'font-size 360ms ease',
                }}
              >
                <span className="block">A look inside what</span>
                <span className="block">
                  we&apos;ve{' '}
                  <span style={{ color: 'var(--fl-accent)' }}>engineered.</span>
                </span>
              </h2>

              {/* Supporting Copy & Metrics Strip (hidden in open desktop spread to give the 10-card fan full stage breathing room) */}
              <div
                className={[
                  'overflow-hidden transition-all duration-400 ease-out',
                  isOpen ? 'max-h-0 opacity-0 mt-0 lg:pointer-events-none' : 'max-h-[420px] opacity-100 mt-5 sm:mt-6',
                ].join(' ')}
              >
                <p
                  className="m-0 max-w-[430px] text-[14.5px] sm:text-[15.5px] leading-[1.62]"
                  style={{ color: 'var(--fl-text-secondary)' }}
                >
                  We build digital experiences, intelligent systems and software that help ambitious businesses grow.
                </p>

                {/* 3-Column Metrics Strip */}
                <div className="mt-7 sm:mt-8 flex items-stretch max-w-[420px]">
                  {METRICS.map((metric, idx) => (
                    <div
                      key={metric.label}
                      className={[
                        'flex-1 min-w-0',
                        idx > 0 ? 'pl-4 sm:pl-6 border-l' : 'pr-4 sm:pr-6',
                        idx === 1 ? 'pr-4 sm:pr-6' : '',
                      ].join(' ')}
                      style={
                        idx > 0
                          ? { borderColor: 'rgba(200, 169, 110, 0.25)' }
                          : undefined
                      }
                    >
                      <div
                        className="font-normal tracking-[-0.02em] leading-none"
                        style={{
                          color: 'var(--fl-accent)',
                          fontFamily: "'Fraunces', serif",
                          fontSize: 'clamp(1.55rem, 2.2vw, 2.05rem)',
                        }}
                      >
                        {metric.value}
                      </div>
                      <div
                        className="mt-2 text-[11px] sm:text-[11.5px] leading-snug tracking-[0.04em]"
                        style={{ color: 'rgba(245, 244, 240, 0.64)' }}
                      >
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile subtle discipline tag */}
              <div
                aria-hidden="true"
                className="lg:hidden mt-6 uppercase font-medium tracking-[0.22em] text-[9.5px]"
                style={{
                  color: 'rgba(200, 169, 110, 0.68)',
                  fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                }}
              >
                IDEAS • STRATEGY • ENGINEERING
              </div>
            </div>
          </div>

          {/* Interactive 3D Memo Folder Centerpiece on Sleek Metallic Pedestal */}
          <div className={isOpen ? 'w-full' : 'w-full lg:min-h-[540px] lg:flex lg:items-end'}>
            <MemoFolder
              items={items}
              title="Selected Work"
              subtitle={`${items.length} Projects • Our Digital Craft`}
              theme="dark"
              alignClosed="right"
              showPedestal
              onOpenChange={setIsOpen}
              onProjectNavigate={handleProjectNavigate}
              onInquiryClick={handleInquiryClick}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
