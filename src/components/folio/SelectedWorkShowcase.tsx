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
  summary: string;
  cardMeta: string;
}

const SCREENSHOT_META: Record<string, ScreenshotMeta> = {
  ten11: {
    alt: 'TEN11 luxury salon operating system interface screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#111216',
    lightText: true,
    summary: 'Salon admin portal for visits, staff schedules, inventory, and GST billing.',
    cardMeta: 'Salon admin portal',
  },
  alvoun: {
    alt: 'ALVOUN field sales and distribution PWA screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#F4F0E8',
    lightText: false,
    summary: 'Field sales PWA for routes, billing, stock batches, and dues.',
    cardMeta: 'Field sales PWA',
  },
  pathway: {
    alt: 'PATHWAY education consultancy website homepage screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'top',
    surface: '#F7F6F2',
    lightText: false,
    summary: 'Consultancy website paired with an internal admissions and visa CRM.',
    cardMeta: 'Website & admissions CRM',
  },
  'level-up': {
    alt: 'LEVEL UP pool and snooker club operations terminal screenshot',
    width: 1280,
    height: 860,
    imagePosition: 'center',
    surface: '#0E1612',
    lightText: true,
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
    alt: 'DUOKARMA GYMOS offline desktop application project card',
    width: 1280,
    height: 800,
    surface: '#12171F',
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
  --fl-bg: #080B12;
  --fl-glow: radial-gradient(ellipse 56% 48% at 50% 60%, rgba(23, 38, 59, 0.56) 0%, rgba(200, 169, 110, 0.08) 40%, transparent 74%);
  --fl-vignette: radial-gradient(ellipse 84% 78% at 50% 50%, transparent 50%, rgba(4, 7, 13, 0.62) 100%);
  --fl-text-primary: #F5F7FB;
  --fl-text-secondary: #A9B2C0;
  --fl-accent: #C8A96E;
  --fl-grain: 0.02;
  background-color: var(--fl-bg);
  color: var(--fl-text-primary);
}
`;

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
      className="dk-folio-archive relative z-[2] mt-0 overflow-x-clip px-4 sm:px-6 lg:px-[5%] pt-16 sm:pt-20 lg:pt-24 pb-16 sm:pb-24"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{FOLIO_STYLES}</style>

      {/* Restrained warm bronze-champagne ambient studio illumination behind the folder */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'var(--fl-glow)' }}
      />

      {/* Soft dark vignette in obsidian mode */}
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

      <div className="relative z-10 mx-auto max-w-[1400px]">
        {/* Editorial Header */}
        <div className="mb-8 sm:mb-10 lg:mb-12">
          <h2
            id="selected-work-heading"
            className="m-0 font-normal tracking-[-0.025em]"
            style={{
              color: 'var(--fl-text-primary)',
              fontFamily: "'Fraunces', serif",
              fontSize: 'clamp(2.15rem, 4.2vw, 3.65rem)',
              lineHeight: 1.05,
            }}
          >
            A look inside what we've engineered.
          </h2>
        </div>

        {/* Interactive 3D Memo Folder Centerpiece */}
        <MemoFolder
          items={items}
          title="Selected Work"
          subtitle={`${items.length} Projects · Our Digital Craft`}
          theme="dark"
          onOpenChange={setIsOpen}
          onProjectNavigate={handleProjectNavigate}
          onInquiryClick={handleInquiryClick}
        />
      </div>
    </section>
  );
}
