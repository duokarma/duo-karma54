import { useRef, useState, useEffect } from 'react';
import {
  m as motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowDown, Moon, Sun } from 'lucide-react';

type SpecPlateKind = 'gymos' | 'pos-barcode' | 'salon-studio';

interface RunwayProject {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  category: string;
  platform: string;
  status: string;
  description: string;
  image?: string;
  imageAlt: string;
  width: number;
  height: number;
  specPlate?: SpecPlateKind;
}

const RUNWAY_PROJECTS: RunwayProject[] = [
  {
    id: 'ten11',
    number: '01',
    title: 'TEN11',
    shortLabel: 'TEN11',
    category: 'Luxury Salon Operating System',
    platform: 'Web Admin Portal',
    status: 'Production',
    description:
      'Salon administration system coordinating customers, staff schedules, product inventory, QR receipts, and daily branch finances.',
    image: '/folio/ten11-1.webp',
    imageAlt: 'TEN11 luxury salon operating system interface screenshot',
    width: 1280,
    height: 860,
  },
  {
    id: 'al-sayab',
    number: '02',
    title: 'AL SAYAB CONCIERGE',
    shortLabel: 'AL SAYAB',
    category: 'WhatsApp Automation & CRM Suite',
    platform: 'Interactive Demo & CRM',
    status: 'Live showcase',
    description:
      'Interactive WhatsApp concierge and 4-stage CRM workspace demonstrating lead qualification, brochures, and pipeline sync.',
    image: '/folio/al-sayab-1.webp',
    imageAlt:
      'AL SAYAB CONCIERGE WhatsApp assistant and 4-stage CRM pipeline screenshot',
    width: 1280,
    height: 860,
  },
  {
    id: 'wow-salon',
    number: '03',
    title: 'WOW SALON',
    shortLabel: 'WOW SALON',
    category: 'Multi-Branch Web & Admin Portal',
    platform: 'Customer Site + Admin Suite',
    status: 'Production',
    description:
      'Luxury grooming website paired with a multi-branch console for appointments, service catalogs, GST billing, and client history.',
    image: '/folio/wow-salon-1.webp',
    imageAlt: 'WOW SALON luxury grooming website homepage screenshot',
    width: 1262,
    height: 708,
  },
  {
    id: 'duokarma-gymos',
    number: '04',
    title: 'DUOKARMA GYMOS',
    shortLabel: 'GYMOS',
    category: 'Offline-First Gym Management OS',
    platform: 'Windows Desktop App (.exe)',
    status: 'Flagship product',
    description:
      'Offline-first gym management operating system built for reliable member tracking, billing, and zero-downtime floor operations.',
    imageAlt: 'DUOKARMA GYMOS architecture and module specification',
    width: 1280,
    height: 800,
    specPlate: 'gymos',
  },
  {
    id: 'alvoun',
    number: '05',
    title: 'ALVOUN',
    shortLabel: 'ALVOUN',
    category: 'Field Sales & Route Operations PWA',
    platform: 'Next.js Installable PWA',
    status: 'Production',
    description:
      'Field sales and route operations progressive web app designed for smooth dispatch, on-the-ground tracking, and daily reporting.',
    image: '/folio/alvoun-1.webp',
    imageAlt: 'ALVOUN field sales and distribution PWA screenshot',
    width: 1280,
    height: 860,
  },
  {
    id: 'pathway',
    number: '06',
    title: 'PATHWAY',
    shortLabel: 'PATHWAY',
    category: 'Education Consultancy & Admin CRM',
    platform: 'Public Website + Admin CRM',
    status: 'Production',
    description:
      'Education consultancy platform and admin CRM streamlining student inquiries, applications, and counselor workflows.',
    image: '/folio/pathway-1.webp',
    imageAlt: 'PATHWAY education consultancy website homepage screenshot',
    width: 1280,
    height: 860,
  },
  {
    id: 'level-up',
    number: '07',
    title: 'LEVEL UP',
    shortLabel: 'LEVEL UP',
    category: 'Pool & Snooker Club Operations',
    platform: 'Real-Time Operations Terminal',
    status: 'Production',
    description:
      'Pool and snooker club operations system managing table timers, bookings, snacks, and shift billing.',
    image: '/folio/levelup-1.webp',
    imageAlt: 'LEVEL UP pool and snooker club operations terminal screenshot',
    width: 1280,
    height: 860,
  },
  {
    id: 'al-bhurani',
    number: '08',
    title: 'AL-BHURANI',
    shortLabel: 'AL-BHURANI',
    category: 'Franchise POS & Barcode Inventory',
    platform: 'POS & Barcode Web App',
    status: 'Production build',
    description:
      'Franchise point-of-sale and barcode inventory platform built for fast checkout and multi-store stock control.',
    imageAlt: 'AL-BHURANI POS and barcode inventory specification',
    width: 1280,
    height: 800,
    specPlate: 'pos-barcode',
  },
  {
    id: 'vj-hair-salon',
    number: '09',
    title: 'VJ HAIR & BEAUTY',
    shortLabel: 'VJ HAIR',
    category: 'Salon Management & Billing Suite',
    platform: 'Web Admin Portal',
    status: 'Production',
    description:
      'Salon management and billing suite handling daily appointments, staff tracking, and quick client checkout.',
    imageAlt: 'VJ HAIR & BEAUTY salon portal specification',
    width: 1280,
    height: 800,
    specPlate: 'salon-studio',
  },
  {
    id: 'evan-e-hakimi',
    number: '10',
    title: 'EVAN-E-HAKIMI',
    shortLabel: 'EVAN-E-HAKIMI',
    category: 'Banquet Venue & Hall Booking Web',
    platform: 'Public Venue Website',
    status: 'Live website',
    description:
      'Banquet venue and hall booking website crafted for clear availability checks and streamlined event inquiries.',
    image: '/folio/hakimi-1.webp',
    imageAlt: 'EVAN-E-HAKIMI and Qadri Hall banquet venue website screenshot',
    width: 1024,
    height: 426,
  },
];

const TOTAL_PROJECTS = RUNWAY_PROJECTS.length;
const TOTAL_LABEL = String(TOTAL_PROJECTS).padStart(2, '0');
const RAIL_ROW_HEIGHT = 28;
const RAIL_ROW_GAP = 6;
const RAIL_STEP = RAIL_ROW_HEIGHT + RAIL_ROW_GAP;
const RAIL_BAR_HEIGHT = 18;

interface ProjectAtmosphere {
  light: string;
  dark: string;
}

const PROJECT_ATMOSPHERES: ProjectAtmosphere[] = [
  // 01 TEN11: Smoked bronze / warm cream-gold
  {
    light: 'radial-gradient(ellipse 68% 60% at 44% 46%, rgba(196, 162, 102, 0.14) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #EAE6DD 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 44% 46%, rgba(196, 152, 92, 0.18) 0%, transparent 74%), linear-gradient(180deg, #0A0B0E 0%, #111318 100%)',
  },
  // 02 AL SAYAB CONCIERGE: Muted emerald-teal
  {
    light: 'radial-gradient(ellipse 68% 60% at 56% 44%, rgba(72, 138, 122, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #E7EEEB 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 56% 44%, rgba(44, 124, 108, 0.18) 0%, transparent 74%), linear-gradient(180deg, #080C0B 0%, #0E1D1A 100%)',
  },
  // 03 WOW SALON: Champagne-gold
  {
    light: 'radial-gradient(ellipse 68% 60% at 48% 42%, rgba(200, 169, 110, 0.15) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #EEE7D9 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 48% 42%, rgba(200, 169, 110, 0.18) 0%, transparent 74%), linear-gradient(180deg, #0B0908 0%, #1D1610 100%)',
  },
  // 04 DUOKARMA GYMOS: Cool steel-blue
  {
    light: 'radial-gradient(ellipse 68% 60% at 54% 48%, rgba(92, 130, 168, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #E7ECF1 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 54% 48%, rgba(74, 116, 158, 0.18) 0%, transparent 74%), linear-gradient(180deg, #090B0E 0%, #111A23 100%)',
  },
  // 05 ALVOUN: Slate-amber
  {
    light: 'radial-gradient(ellipse 68% 60% at 42% 44%, rgba(186, 150, 96, 0.13) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #EDE8DF 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 42% 44%, rgba(176, 138, 86, 0.16) 0%, transparent 74%), linear-gradient(180deg, #0A0A0C 0%, #191510 100%)',
  },
  // 06 PATHWAY: Dusty indigo
  {
    light: 'radial-gradient(ellipse 68% 60% at 58% 46%, rgba(112, 122, 174, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #E9EAF2 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 58% 46%, rgba(92, 104, 164, 0.18) 0%, transparent 74%), linear-gradient(180deg, #080A10 0%, #121624 100%)',
  },
  // 07 LEVEL UP: Muted olive-emerald
  {
    light: 'radial-gradient(ellipse 68% 60% at 46% 48%, rgba(92, 146, 110, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #E8EFE9 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 46% 48%, rgba(68, 132, 92, 0.18) 0%, transparent 74%), linear-gradient(180deg, #080B09 0%, #101C15 100%)',
  },
  // 08 AL-BHURANI: Copper-taupe
  {
    light: 'radial-gradient(ellipse 68% 60% at 52% 44%, rgba(184, 128, 96, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #EFE6E0 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 52% 44%, rgba(176, 112, 78, 0.18) 0%, transparent 74%), linear-gradient(180deg, #0A0908 0%, #1C130F 100%)',
  },
  // 09 VJ HAIR & BEAUTY: Rose-bronze
  {
    light: 'radial-gradient(ellipse 68% 60% at 44% 46%, rgba(178, 124, 140, 0.12) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #F0E8EB 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 44% 46%, rgba(168, 108, 128, 0.18) 0%, transparent 74%), linear-gradient(180deg, #0C080B 0%, #1D1318 100%)',
  },
  // 10 EVAN-E-HAKIMI: Antique gold-sand
  {
    light: 'radial-gradient(ellipse 68% 60% at 54% 44%, rgba(194, 158, 96, 0.14) 0%, transparent 72%), linear-gradient(180deg, #F5F3EE 0%, #EFE8D9 100%)',
    dark: 'radial-gradient(ellipse 64% 58% at 54% 44%, rgba(204, 168, 104, 0.18) 0%, transparent 74%), linear-gradient(180deg, #0B0907 0%, #1F1810 100%)',
  },
];

const GRAIN_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const RUNWAY_STYLES = `
.dk-runway {
  --bg-canvas: #0A0B0E;
  --bg-top-fade: #0A0B0E;
  --bg-bottom-fade: #0A0B0E;
  --surface-card: #111216;
  --bezel-bg: #111216;
  --chrome-bg: #0D0F14;
  --chrome-text: #8E929E;
  --text-primary: #F5F4F0;
  --text-secondary: #A1A1AA;
  --accent-brass: #C8A96E;
  --border-hairline: rgba(200, 169, 110, 0.22);
  --border-active: rgba(200, 169, 110, 0.44);
  --pill-bg: rgba(200, 169, 110, 0.08);
  --pill-text: #DEC491;
  --vignette-edge: rgba(4, 5, 8, 0.52);
  --card-shadow: 0 38px 90px -24px rgba(0, 0, 0, 0.82), 0 12px 32px -12px rgba(0, 0, 0, 0.55);
  --card-shadow-dim: 0 24px 60px -20px rgba(0, 0, 0, 0.65);
  --sheen-color: rgba(255, 248, 232, 0.14);
  --rail-line: rgba(245, 244, 240, 0.18);
  --row-divider: rgba(245, 244, 240, 0.10);
  --sticky-bar: rgba(10, 11, 14, 0.92);
  --grain-opacity: 0.022;
  --toggle-bg: rgba(255, 255, 255, 0.04);
  background: var(--bg-canvas);
  color: var(--text-primary);
}

.dk-runway[data-theme="light"] {
  --bg-canvas: #F5F3EE;
  --bg-top-fade: rgba(245, 243, 238, 0.94);
  --bg-bottom-fade: #F5F3EE;
  --surface-card: #FFFFFF;
  --bezel-bg: #FFFFFF;
  --chrome-bg: #F1EFEA;
  --chrome-text: #62646D;
  --text-primary: #111113;
  --text-secondary: #52525B;
  --accent-brass: #B5945B;
  --border-hairline: rgba(181, 148, 91, 0.28);
  --border-active: rgba(181, 148, 91, 0.58);
  --pill-bg: rgba(181, 148, 91, 0.10);
  --pill-text: #7A5F2E;
  --vignette-edge: transparent;
  --card-shadow: 0 28px 64px -22px rgba(17, 17, 19, 0.16), 0 8px 22px -10px rgba(17, 17, 19, 0.08);
  --card-shadow-dim: 0 18px 40px -18px rgba(17, 17, 19, 0.10);
  --sheen-color: rgba(255, 255, 255, 0.42);
  --rail-line: rgba(17, 17, 19, 0.18);
  --row-divider: rgba(17, 17, 19, 0.10);
  --sticky-bar: rgba(245, 243, 238, 0.94);
  --grain-opacity: 0.02;
  --toggle-bg: rgba(17, 17, 19, 0.04);
}

.dk-rw-card {
  background-color: var(--surface-card);
  border: 1px solid var(--border-active);
  box-shadow: var(--card-shadow);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.dk-rw-card[data-active="false"] {
  border-color: var(--border-hairline);
  box-shadow: var(--card-shadow-dim);
}
`;

/**
 * Coded Obsidian/Brass system specification preview rendered ONLY for projects
 * that do not yet have an uploaded screenshot file in `public/folio/`.
 * Uses verified specs from `folio-projects.ts` — no invented images or giant numerals.
 */
function SystemSpecPanel({ item }: { item: RunwayProject }) {
  const kind = item.specPlate ?? 'salon-studio';
  const isPos = kind === 'pos-barcode';
  const isGym = kind === 'gymos';

  const specs = isPos
    ? [
        { k: 'Scan Input', v: 'USB / Cam' },
        { k: 'Label Size', v: '50×35 mm' },
        { k: 'Receipt', v: '80mm GST' },
      ]
    : isGym
      ? [
          { k: 'Storage', v: 'SQLite WAL' },
          { k: 'Check-In', v: 'QR / RFID' },
          { k: 'Vault', v: 'AES-256' },
        ]
      : [
          { k: 'Booking', v: 'Schedule' },
          { k: 'Billing', v: 'PDF GST' },
          { k: 'Records', v: 'Client Logs' },
        ];

  const modules = isPos
    ? [
        'POS Billing Terminal',
        'CODE128 Barcode Generator',
        'Stock Deduction & Low Alerts',
        'Cash / UPI / Card Accounts',
      ]
    : isGym
      ? [
          'Member Lifecycle & Freeze Rules',
          'Attendance & Trainer Tracking',
          'Ed25519 Offline Licensing',
          'Optional Multi-Device Sync',
        ]
      : [
          'Stylist Schedule & Commissions',
          'Service Catalog & Packages',
          'Repeat-Visit Client History',
          'Daily Expenses & Reports',
        ];

  const barHeights = [38, 62, 48, 80, 68, 92, 58, 84, 72, 88];
  const barcodePattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3];

  return (
    <div className="w-full h-full bg-[#0D0F14] text-[#F5F4F0] p-4 sm:p-5 flex flex-col justify-between gap-3 select-none">
      {/* Verified System Spec Strip */}
      <div className="grid grid-cols-3 gap-2.5 pb-3 border-b border-white/[0.08]">
        {specs.map((s) => (
          <div key={s.k} className="min-w-0">
            <div className="text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-[#9B855B]">
              {s.k}
            </div>
            <div className="mt-0.5 text-[12px] sm:text-[13.5px] font-medium text-[#F5F4F0] truncate">
              {s.v}
            </div>
          </div>
        ))}
      </div>

      {/* Signature Schematic Visual */}
      {isPos ? (
        <div className="rounded-[8px] border border-[#C8A96E]/35 bg-[#F4F1EA] text-[#141418] p-2.5 sm:p-3">
          <div className="flex items-center justify-between text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] mb-1.5">
            <span className="font-semibold" style={{ fontFamily: "'Fraunces', serif" }}>
              AL-BHURANI · Thermal Label
            </span>
            <span className="text-[#6B542E]">50×35 mm</span>
          </div>
          <div className="flex w-full items-stretch justify-between gap-[2px] bg-white px-2.5 py-1.5 h-8 sm:h-11 rounded-[4px]">
            {barcodePattern.map((w, idx) => (
              <span
                key={idx}
                className="bg-[#111318]"
                style={{ width: `${w * 2}px`, flexGrow: idx % 3 === 0 ? 1 : 0 }}
              />
            ))}
          </div>
          <div className="mt-1 text-center text-[9px] tracking-[0.2em] text-[#524632] tabular-nums">
            CODE128 · 8901234567890
          </div>
        </div>
      ) : (
        <div className="rounded-[8px] border border-white/[0.08] bg-[#0A0C10] p-3 flex-1 min-h-0 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            <span>{isGym ? 'Attendance & Membership Flow' : 'Appointments & Billing Flow'}</span>
            <span className="text-[#C8A96E]">Module View</span>
          </div>
          <div className="flex items-end gap-1.5 h-12 sm:h-20 mt-2" aria-hidden="true">
            {barHeights.map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-[2px]"
                style={{
                  height: `${h}%`,
                  background:
                    idx === barHeights.length - 1
                      ? '#C8A96E'
                      : 'linear-gradient(180deg, rgba(200,169,110,0.52) 0%, rgba(200,169,110,0.12) 100%)',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* System Modules List */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 text-[11px] sm:text-[11.5px] text-[#CFCFD6]">
        {modules.map((mod) => (
          <div key={mod} className="flex items-center gap-2 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8A96E]/80 shrink-0" aria-hidden="true" />
            <span className="truncate">{mod}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Framed bezel window shared by all 10 projects (both real screenshots and
 * fallback spec panels for missing uploads). Keeps the top window bar, brass
 * inner edge, 16:10 image crop (`object-cover object-top`), and smooth load fade-in.
 */
function ProjectBezelMedia({
  item,
  eager,
  sheenX,
  sheenOpacity,
}: {
  item: RunwayProject;
  eager: boolean;
  sheenX?: MotionValue<string>;
  sheenOpacity?: MotionValue<number>;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="relative flex flex-col w-full h-full rounded-[12px] overflow-hidden border"
      style={{
        backgroundColor: 'var(--bezel-bg)',
        borderColor: 'var(--row-divider)',
      }}
    >
      {/* Top Window Chrome Bar */}
      <div
        className="h-8 px-3.5 border-b flex items-center justify-between gap-3 shrink-0"
        style={{
          backgroundColor: 'var(--chrome-bg)',
          borderColor: 'var(--row-divider)',
        }}
      >
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-20" />
          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-20" />
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-brass)', opacity: 0.72 }}
          />
        </div>
        <span
          className="text-[10px] tracking-[0.14em] uppercase truncate"
          style={{ color: 'var(--chrome-text)', fontFamily: "'Inter', sans-serif" }}
        >
          {item.platform}
        </span>
        <span className="w-7 shrink-0" aria-hidden="true" />
      </div>

      {/* Inner 16:10 Preview Area (opaque backing prevents card bleed-through) */}
      <div
        className="relative flex-1 min-h-0 w-full overflow-hidden"
        style={{ aspectRatio: '16 / 10', backgroundColor: 'var(--bezel-bg)' }}
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.imageAlt}
            width={item.width}
            height={item.height}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={`w-full h-full object-cover object-top transition-opacity duration-500 ease-out ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <SystemSpecPanel item={item} />
        )}

        {/* Scroll-driven diagonal glass sheen passing across bezel on lock-in */}
        {sheenX && sheenOpacity && (
          <motion.div
            aria-hidden="true"
            style={{
              x: sheenX,
              opacity: sheenOpacity,
              background:
                'linear-gradient(116deg, transparent 28%, var(--sheen-color) 48%, transparent 66%)',
            }}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>
    </div>
  );
}

interface DesktopRunwayCardProps {
  item: RunwayProject;
  index: number;
  progress: MotionValue<number>;
  isActive: boolean;
  onInspect: (index: number) => void;
}

function DesktopRunwayCard({
  item,
  index,
  progress,
  isActive,
  onInspect,
}: DesktopRunwayCardProps) {
  const maxIdx = TOTAL_PROJECTS - 1;

  // Active card: translateZ(0), rotateX(0deg), scale(1), opacity(1)
  // Recessed incoming: tucked cleanly behind active card so its text never bleeds underneath
  // Exiting passed: drifts upward and tilts back smoothly
  const y = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    if (rel >= 0) return -Math.min(rel, 2) * 28;
    return Math.max(rel, -1.6) * 82;
  });

  const z = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    if (rel >= 0) return -Math.min(rel, 1) * 240 - Math.max(0, rel - 1) * 140;
    return -Math.min(-rel, 1) * 180 - Math.max(0, -rel - 1) * 110;
  });

  const rotateX = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    if (rel >= 0) return Math.min(rel, 1) * 14 + Math.max(0, Math.min(rel - 1, 1.2)) * 4;
    return -Math.min(-rel, 1) * 12 - Math.max(0, Math.min(-rel - 1, 0.8)) * 4;
  });

  const scale = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    if (rel >= 0) {
      return Math.max(0.74, 1 - Math.min(rel, 1) * 0.14 - Math.max(0, rel - 1) * 0.09);
    }
    return Math.max(0.82, 1 - Math.min(-rel, 1) * 0.08 - Math.max(0, -rel - 1) * 0.06);
  });

  const opacity = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    if (rel > 1.85 || rel < -1.35) return 0;
    if (rel >= 0) {
      if (rel <= 1) return 1 - rel * 0.68;
      return Math.max(0, 0.32 * (1 - (rel - 1) / 0.85));
    }
    if (rel >= -1) return 1 + rel * 0.82;
    return Math.max(0, 0.18 * (1 - (-rel - 1) / 0.35));
  });

  const metaOpacity = useTransform(progress, (p) => {
    const d = Math.abs(index - p * maxIdx);
    return Math.max(0, 1 - d * 2.15);
  });

  const visibility = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    return rel > 1.9 || rel < -1.4 ? 'hidden' : 'visible';
  });

  const zIndex = useTransform(progress, (p) => {
    const d = Math.abs(index - p * maxIdx);
    if (d < 0.35) return 50;
    return Math.round(36 - Math.min(d, 3) * 10);
  });

  const sheenX = useTransform(progress, (p) => {
    const rel = index - p * maxIdx;
    return `${(-rel * 110).toFixed(1)}%`;
  });
  const sheenOpacity = useTransform(progress, (p) => {
    const d = Math.abs(index - p * maxIdx);
    return Math.max(0, 1 - d * 1.45);
  });

  return (
    <motion.div
      data-active={isActive ? 'true' : 'false'}
      role="group"
      aria-label={`${item.number} ${item.title} — ${item.status}`}
      onClick={() => {
        if (!isActive) onInspect(index);
      }}
      style={{
        y,
        z,
        rotateX,
        scale,
        opacity,
        visibility,
        zIndex,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
      }}
      className={`dk-rw-card absolute inset-0 m-auto w-[600px] xl:w-[680px] h-[clamp(420px,calc(100dvh-250px),560px)] rounded-[18px] overflow-visible flex flex-col select-none ${
        isActive ? 'cursor-default' : 'cursor-pointer'
      }`}
    >
      {/* Top brass hairline rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px z-20 rounded-t-[18px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 8%, var(--accent-brass) 50%, transparent 92%)',
          opacity: isActive ? 0.85 : 0.35,
        }}
      />

      {/* Clipped 16:10 UI Bezel + Window Chrome + Diagonal Glass Sheen */}
      <div
        className="relative p-3 xl:p-3.5 pb-0 flex-1 min-h-0 flex flex-col rounded-t-[18px]"
        style={{ backgroundColor: 'var(--surface-card)' }}
      >
        <ProjectBezelMedia
          item={item}
          eager={index < 2}
          sheenX={sheenX}
          sheenOpacity={sheenOpacity}
        />
      </div>

      {/* Opaque Footer — Title & Status fade gracefully on recessed cards so zero text bleeds */}
      <div
        className="px-5 xl:px-6 py-4 xl:py-4.5 rounded-b-[18px] shrink-0"
        style={{ backgroundColor: 'var(--surface-card)' }}
      >
        <motion.div
          className="flex flex-col gap-1.5"
          style={{
            opacity: metaOpacity,
            transform: 'translateZ(18px)',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3 min-w-0">
              <span
                className="text-[12px] font-medium tracking-[0.12em] shrink-0"
                style={{ color: 'var(--accent-brass)', fontFamily: "'Inter', sans-serif" }}
              >
                {item.number}
              </span>
              <h3
                className="m-0 text-[22px] xl:text-[26px] font-normal tracking-[-0.015em] leading-[1.15] truncate"
                style={{ color: 'var(--text-primary)', fontFamily: "'Fraunces', serif" }}
              >
                {item.title}
              </h3>
            </div>

            <span
              className="shrink-0 px-3 py-1 rounded-full text-[12px] font-medium border whitespace-nowrap"
              style={{
                backgroundColor: 'var(--pill-bg)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--pill-text)',
                fontFamily: "'Inter', sans-serif",
              }}
            >
              {item.status}
            </span>
          </div>

          <p
            className="m-0 text-[13.5px] xl:text-[14.5px] leading-[1.52] max-w-[600px]"
            style={{ color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif" }}
          >
            {item.description}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

interface MobileStackCardProps {
  item: RunwayProject;
  index: number;
  prefersReducedMotion: boolean | null;
  onEnterView: (index: number) => void;
}

function MobileStackCard({
  item,
  index,
  prefersReducedMotion,
  onEnterView,
}: MobileStackCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [10, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.76, 0.94, 1]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onEnterView(index);
        }
      },
      { rootMargin: '-28% 0px -50% 0px', threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, onEnterView]);

  return (
    <div ref={cardRef} style={{ perspective: '900px' }}>
      <motion.article
        data-active="true"
        aria-label={`${item.number} ${item.title} — ${item.status}`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                scale,
                opacity,
                transformOrigin: 'center top',
                willChange: 'transform, opacity',
              }
        }
        className="dk-rw-card relative w-full rounded-[16px] overflow-hidden flex flex-col"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
          style={{
            background:
              'linear-gradient(90deg, transparent 8%, var(--accent-brass) 50%, transparent 92%)',
            opacity: 0.72,
          }}
        />

        <div className="p-2.5 pb-0">
          <ProjectBezelMedia item={item} eager={index === 0} />
        </div>

        <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span
                className="text-[12px] font-medium tracking-[0.12em] shrink-0"
                style={{ color: 'var(--accent-brass)' }}
              >
                {item.number}
              </span>
              <h3
                className="m-0 text-[20px] sm:text-[22px] font-normal tracking-[-0.015em] leading-[1.18]"
                style={{ color: 'var(--text-primary)', fontFamily: "'Fraunces', serif" }}
              >
                {item.title}
              </h3>
            </div>
            <span
              className="shrink-0 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border"
              style={{
                backgroundColor: 'var(--pill-bg)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--pill-text)',
              }}
            >
              {item.status}
            </span>
          </div>

          <p
            className="m-0 text-[14px] sm:text-[14.5px] leading-[1.52]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {item.description}
          </p>
        </div>
      </motion.article>
    </div>
  );
}

export default function SelectedWorkShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    window.dispatchEvent(new CustomEvent('dk-editorial-theme', { detail: next }));
  };

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const barScaleX = useTransform(scrollYProgress, [0, 1], [1 / TOTAL_PROJECTS, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.round(latest * (TOTAL_PROJECTS - 1));
    const clamped = Math.max(0, Math.min(TOTAL_PROJECTS - 1, idx));
    setActiveIndex((prev) => (prev === clamped ? prev : clamped));
  });

  const scrollToProject = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + (index / (TOTAL_PROJECTS - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const activeItem = RUNWAY_PROJECTS[activeIndex] ?? RUNWAY_PROJECTS[0];
  const mobileItem = RUNWAY_PROJECTS[mobileIndex] ?? RUNWAY_PROJECTS[0];
  const isLight = theme === 'light';

  return (
    <section
      id="folio"
      aria-label="Selected work"
      data-theme={theme}
      className="dk-runway relative z-[2] mt-0 overflow-x-clip"
      style={{
        fontFamily: "'Inter', sans-serif",
        borderTop: isLight ? '1px solid rgba(181, 148, 91, 0.25)' : 'none',
      }}
    >
      <style>{RUNWAY_STYLES}</style>

      {/* Subtle matte film-grain texture (2% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          backgroundImage: GRAIN_SVG,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
          opacity: 'var(--grain-opacity)',
        }}
      />

      {/* ── 1. DESKTOP 3D PERSPECTIVE RUNWAY (1024px+) ── */}
      {prefersReducedMotion ? (
        <div className="hidden lg:block relative z-10 px-[5%] py-24">
          <div className="max-w-[1260px] mx-auto">
            <div className="flex items-end justify-between gap-6 mb-14">
              <div>
                <div
                  className="text-[11.5px] uppercase tracking-[0.2em] mb-3"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Featured case studies — 01 / {TOTAL_LABEL}
                </div>
                <h2
                  className="m-0 font-normal tracking-[-0.025em]"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.5rem, 4.4vw, 4rem)',
                    lineHeight: 1.06,
                  }}
                >
                  Selected work
                </h2>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-[12px] font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--toggle-bg)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                {isLight ? <Moon size={14} /> : <Sun size={14} />}
                <span>{isLight ? 'Dark' : 'Light'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-7">
              {RUNWAY_PROJECTS.map((item) => (
                <article
                  key={item.id}
                  data-active="true"
                  className="dk-rw-card rounded-[16px] overflow-hidden flex flex-col"
                >
                  <div className="p-3 pb-0">
                    <ProjectBezelMedia item={item} eager={false} />
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span className="text-[12px]" style={{ color: 'var(--accent-brass)' }}>
                          {item.number}
                        </span>
                        <h3
                          className="m-0 text-[21px] font-normal truncate"
                          style={{ color: 'var(--text-primary)', fontFamily: "'Fraunces', serif" }}
                        >
                          {item.title}
                        </h3>
                      </div>
                      <span
                        className="shrink-0 px-2.5 py-0.5 rounded-full text-[11.5px] border"
                        style={{
                          backgroundColor: 'var(--pill-bg)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--pill-text)',
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p
                      className="m-0 text-[14px] leading-[1.55]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div ref={trackRef} className="hidden lg:block relative z-10 h-[580vh]">
          <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col justify-between px-[5%] pt-[96px] pb-6">
            {/* Cross-fading project-specific multi-layered radial mesh gradients (01–10) */}
            {PROJECT_ATMOSPHERES.map((atm, idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isLight ? atm.light : atm.dark,
                  opacity: activeIndex === idx ? 1 : 0,
                  transition: 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'opacity',
                }}
              />
            ))}

            {/* Subtle soft edge vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 80% 74% at 50% 50%, transparent 50%, var(--vignette-edge) 100%)',
              }}
            />

            {/* Top gradient fade mask so exiting 3D cards dissolve before reaching heading */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[210px] xl:h-[225px] z-[18]"
              style={{
                background:
                  'linear-gradient(180deg, var(--bg-top-fade) 0%, transparent 100%)',
              }}
            />

            {/* Bottom edge fade mask dissolving smoothly into #services */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[145px] z-[18]"
              style={{
                background:
                  'linear-gradient(0deg, var(--bg-bottom-fade) 0%, color-mix(in srgb, var(--bg-bottom-fade) 72%, transparent) 44%, transparent 100%)',
              }}
            />

            {/* Top Header Row */}
            <div className="relative z-30 flex items-start justify-between gap-6">
              <div>
                <div
                  className="text-[11.5px] uppercase tracking-[0.2em] mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Featured case studies — {activeItem.number} / {TOTAL_LABEL}
                </div>
                <h2
                  className="m-0 font-normal tracking-[-0.025em]"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: "'Fraunces', serif",
                    fontSize: 'clamp(2.35rem, 4vw, 3.65rem)',
                    lineHeight: 1.05,
                  }}
                >
                  Selected work
                </h2>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-[12px] font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--toggle-bg)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                {isLight ? <Moon size={14} /> : <Sun size={14} />}
                <span>{isLight ? 'Dark' : 'Light'}</span>
              </button>
            </div>

            {/* Sticky 3D Perspective Runway Stage */}
            <div
              className="relative z-10 flex-1 w-full flex items-center justify-center min-h-0"
              style={{
                perspective: '1400px',
                perspectiveOrigin: '50% 48%',
              }}
            >
              <div
                className="relative w-full h-[clamp(420px,calc(100dvh-250px),560px)] flex items-center justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {RUNWAY_PROJECTS.map((item, idx) => (
                  <DesktopRunwayCard
                    key={item.id}
                    item={item}
                    index={idx}
                    progress={scrollYProgress}
                    isActive={activeIndex === idx}
                    onInspect={scrollToProject}
                  />
                ))}
              </div>

              {/* Compact Right-Edge Vertical Progress Rail (all 10 items, active label expands) */}
              <div
                role="tablist"
                aria-label="Featured projects progress"
                className="flex flex-col items-end absolute right-0 top-1/2 -translate-y-1/2 z-30 pr-5"
                style={{ gap: `${RAIL_ROW_GAP}px` }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[5px] top-1.5 bottom-1.5 w-px border-r border-dashed"
                  style={{ borderColor: 'var(--rail-line)' }}
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[4px] w-[3px] rounded-full"
                  style={{
                    top: `${(RAIL_ROW_HEIGHT - RAIL_BAR_HEIGHT) / 2}px`,
                    height: `${RAIL_BAR_HEIGHT}px`,
                    backgroundColor: 'var(--accent-brass)',
                    transform: `translate3d(0, ${activeIndex * RAIL_STEP}px, 0)`,
                    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />

                {RUNWAY_PROJECTS.map((item, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Jump to ${item.number} ${item.title}`}
                      onClick={() => scrollToProject(idx)}
                      className="relative flex items-center justify-end gap-2 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96E] rounded-sm pr-1.5"
                      style={{ height: `${RAIL_ROW_HEIGHT}px` }}
                    >
                      <span
                        className="text-[10.5px] xl:text-[11px] font-medium tracking-[0.08em] whitespace-nowrap overflow-hidden transition-all duration-300"
                        style={{
                          color: 'var(--text-primary)',
                          opacity: isCurrent ? 1 : 0,
                          maxWidth: isCurrent ? '124px' : '0px',
                          transform: isCurrent ? 'translateX(0)' : 'translateX(6px)',
                        }}
                      >
                        {item.shortLabel}
                      </span>
                      <span
                        className="text-[11.5px] font-medium tabular-nums leading-none transition-colors duration-200 w-[18px] text-right shrink-0"
                        style={{
                          color: isCurrent ? 'var(--accent-brass)' : 'var(--text-secondary)',
                        }}
                      >
                        {item.number}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom-Left Scroll Indicator */}
            <div className="relative z-20 flex flex-col gap-2">
              <div
                className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span>Scroll to explore</span>
                <ArrowDown size={12} style={{ color: 'var(--accent-brass)' }} />
              </div>
              <div
                className="w-36 h-[3px] rounded-full overflow-hidden border"
                style={{ borderColor: 'var(--rail-line)' }}
              >
                <motion.div
                  className="h-full origin-left rounded-full"
                  style={{
                    scaleX: barScaleX,
                    backgroundColor: 'var(--accent-brass)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. MOBILE & TABLET VERTICAL 3D SCROLL STACK (< 1024px) ── */}
      <div className="lg:hidden relative z-10 px-4 sm:px-6 pt-12 pb-10">
        {/* Sticky cross-fading project atmosphere behind mobile vertical stack */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-x-clip"
        >
          <div className="sticky top-0 h-[100dvh] w-full">
            {PROJECT_ATMOSPHERES.map((atm, idx) => (
              <div
                key={idx}
                className="absolute inset-0"
                style={{
                  background: isLight ? atm.light : atm.dark,
                  opacity: mobileIndex === idx ? 1 : 0,
                  transition: 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'opacity',
                }}
              />
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
          style={{
            background:
              'linear-gradient(0deg, var(--bg-bottom-fade) 0%, color-mix(in srgb, var(--bg-bottom-fade) 72%, transparent) 46%, transparent 100%)',
          }}
        />
        <div className="relative z-10 max-w-[640px] mx-auto">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div
                className="text-[11px] uppercase tracking-[0.18em] mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Featured case studies
              </div>
              <h2
                className="m-0 font-normal tracking-[-0.02em]"
                style={{
                  color: 'var(--text-primary)',
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.95rem, 7vw, 2.6rem)',
                  lineHeight: 1.08,
                }}
              >
                Selected work
              </h2>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
              className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border cursor-pointer"
              style={{
                backgroundColor: 'var(--toggle-bg)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {isLight ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>

          {/* Compact Top Step Counter */}
          <div
            className="sticky top-[68px] sm:top-[80px] z-20 mb-4 py-2.5 px-3.5 rounded-full border backdrop-blur-md flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--sticky-bar)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <span
              className="text-[12.5px] font-medium tabular-nums truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {mobileItem.number} / {TOTAL_LABEL} — {mobileItem.shortLabel}
            </span>
            <span className="text-[11.5px] shrink-0" style={{ color: 'var(--accent-brass)' }}>
              {mobileItem.status}
            </span>
          </div>

          <div className="flex flex-col gap-5 sm:gap-6">
            {RUNWAY_PROJECTS.map((item, idx) => (
              <MobileStackCard
                key={item.id}
                item={item}
                index={idx}
                prefersReducedMotion={prefersReducedMotion}
                onEnterView={setMobileIndex}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
