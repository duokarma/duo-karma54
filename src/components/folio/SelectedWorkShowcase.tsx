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
    surface: '#EDE6D6',
    lightText: false,
    tabSurface: '#EDE6D6',
    tabTextColor: '#221C15',
    tabMetaColor: '#221C15',
    summary: 'Salon admin portal for visits, staff schedules, inventory, and GST billing.',
    cardMeta: 'Salon admin portal',
  },
  alvoun: {
    alt: 'ALVOUN field sales and distribution PWA screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#B9AB92',
    lightText: false,
    tabSurface: '#B9AB92',
    tabTextColor: '#221C15',
    tabMetaColor: '#221C15',
    summary: 'Field sales PWA for routes, billing, stock batches, and dues.',
    cardMeta: 'Field sales PWA',
  },
  pathway: {
    alt: 'PATHWAY education consultancy website homepage screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'top',
    surface: '#EDE6D6',
    lightText: false,
    tabSurface: '#EDE6D6',
    tabTextColor: '#221C15',
    tabMetaColor: '#221C15',
    summary: 'Consultancy website paired with an internal admissions and visa CRM.',
    cardMeta: 'Website & admissions CRM',
  },
  'level-up': {
    alt: 'LEVEL UP pool and snooker club operations terminal screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#5B5A43',
    lightText: true,
    tabSurface: '#5B5A43',
    tabTextColor: '#F4EEDF',
    tabMetaColor: '#F4EEDF',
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

const FOLIO_STYLES = `
.dk-folio-archive {
  --fl-bg: #0A0B0E;
  --fl-text-primary: #F2EFE8;
  --fl-text-secondary: #A6A198;
  --fl-accent: #C8A96E;
  --fl-rule: rgba(242, 239, 232, 0.15);
  background: var(--fl-bg);
  color: var(--fl-text-primary);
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
      tabIndex={-1}
      aria-labelledby="selected-work-heading"
      data-theme="dark"
      className="dk-folio-archive relative z-[2] -mt-px overflow-x-clip px-5 sm:px-8 lg:px-[5%] pt-16 sm:pt-20 lg:pt-24 pb-16 sm:pb-20 lg:pb-16 min-h-[720px] flex flex-col justify-center"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{FOLIO_STYLES}</style>

      {/* Seamless top-edge blend from Hero (#040305) into #0A0B0E */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 sm:h-32 z-0"
        style={{
          background: 'linear-gradient(180deg, #040305 0%, rgba(10, 11, 14, 0) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1400px]">
        {/* Stage Layout: On desktop closed/hover, Editorial Column overlays left side cleanly while MemoFolder remains full-width (so 10-card open spread never remounts). On mobile, stacks vertically. */}
        <div className="relative w-full">
          {/* Left Editorial Column */}
          <div
            className={[
              'transition-all duration-500 ease-out',
              isOpen
                ? 'mb-6 lg:mb-4 lg:max-w-[560px]'
                : 'mb-12 lg:mb-0 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:z-20 lg:w-[54%] lg:flex lg:flex-col lg:justify-center',
            ].join(' ')}
          >
            <div className={isOpen ? '' : 'lg:pointer-events-auto lg:pr-8'}>
              {/* Two-Line Cormorant Garamond Display Headline */}
              <h2
                id="selected-work-heading"
                className="m-0 font-normal tracking-[-0.015em]"
                style={{
                  color: 'var(--fl-text-primary)',
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: isOpen
                    ? 'clamp(1.9rem, 3vw, 2.75rem)'
                    : 'clamp(2.5rem, 4.3vw, 5.25rem)',
                  lineHeight: 1.04,
                  transition: 'font-size 360ms ease',
                }}
              >
                <span className="block lg:whitespace-nowrap">A look inside what</span>
                <span className="block lg:whitespace-nowrap">
                  we&apos;ve{' '}
                  <span style={{ color: 'var(--fl-accent)' }}>engineered.</span>
                </span>
              </h2>

              {/* Supporting Copy & Metrics Strip (hidden in open desktop spread to give the 10-card fan full stage breathing room) */}
              <div
                className={[
                  'overflow-hidden transition-all duration-400 ease-out',
                  isOpen ? 'max-h-0 opacity-0 mt-0 lg:pointer-events-none' : 'max-h-[420px] opacity-100 mt-6 sm:mt-7',
                ].join(' ')}
              >
                <p
                  className="m-0 mb-8 max-w-[470px] text-[15px] sm:text-[16px] leading-[1.75]"
                  style={{ color: 'var(--fl-text-secondary)' }}
                >
                  We build digital experiences, intelligent systems and software that help ambitious businesses grow.
                </p>

                {/* 3-Column Metrics Strip with top rules */}
                <div className="flex items-stretch gap-4 sm:gap-[22px] max-w-[554px]">
                  {METRICS.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex-1 min-w-0 max-w-[170px] border-t pt-[14px]"
                      style={{ borderColor: 'var(--fl-rule)' }}
                    >
                      <div
                        className="font-normal leading-none"
                        style={{
                          color: 'var(--fl-text-primary)',
                          fontFamily: "'Cormorant Garamond', serif",
                          fontSize: 'clamp(2.1rem, 3.2vw, 2.875rem)',
                        }}
                      >
                        {metric.value}
                      </div>
                      <div
                        className="mt-2 text-[12px] sm:text-[13px] leading-snug"
                        style={{ color: 'var(--fl-text-secondary)' }}
                      >
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 3D Memo Folder Centerpiece */}
          <div className={isOpen ? 'w-full' : 'w-full lg:min-h-[540px] lg:flex lg:items-end'}>
            <MemoFolder
              items={items}
              title="Selected Work"
              subtitle={`${items.length} Projects • Our Digital Craft`}
              theme="dark"
              alignClosed="right"
              showPedestal={false}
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
