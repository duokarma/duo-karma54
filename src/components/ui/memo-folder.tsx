import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  m as motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Transition,
} from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DkMonogram } from '@/components/shared/DkMonogram';

export type MemoSheetSpecKind = 'pos-barcode' | 'gymos' | 'salon-studio';

export interface MemoFolderItem {
  id: string;
  number: string;
  title: string;
  category: string;
  sector?: string;
  platform: string;
  status: string;
  description: string;
  engineered?: string;
  features?: string[];
  stack?: string[];
  accentColor: string;
  bg?: string;
  image?: string;
  imageAlt: string;
  width?: number;
  height?: number;
  specKind?: MemoSheetSpecKind;
  logoUrl?: string;
  liveUrl?: string;
  demoUrl?: string;
}

export type MemoFolderMode = 'closed' | 'hover' | 'open' | 'selected';
export type ViewportTier = 'desktop' | 'compact-desktop' | 'tablet' | 'mobile';

export interface StageMetrics {
  width: number;
  tier: ViewportTier;
  cardWidth: number;
  cardHeight: number;
  folderWidth: number;
  folderHeight: number;
  pocketHeight: number;
  openStageHeight: number;
  selectedStageHeight: number;
  closedStageHeight: number;
}

export interface SheetPlacement {
  x: number;
  y: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isInteractive: boolean;
}

export interface MemoFolderProps {
  items: MemoFolderItem[];
  title?: string;
  subtitle?: string;
  theme?: 'dark' | 'light';
  className?: string;
  onOpenChange?: (isOpen: boolean) => void;
  onProjectNavigate?: (item: MemoFolderItem, target: string) => void;
  onInquiryClick?: (item: MemoFolderItem) => void;
}

const TOTAL_PEEK_SHEETS = 4;

const SHEET_PERSPECTIVE = 1450;
const DECK_PERSPECTIVE = 1150;

const LAYER_Z = {
  back: 1,
  hiddenSheets: 6,
  peekBase: 12,
  row0Base: 16,
  row1Base: 26,
  front: 35,
  hovered: 75,
  selectedBackdrop: 90,
} as const;

const FOLDER_SPRING: Transition = {
  type: 'spring',
  stiffness: 240,
  damping: 26,
  mass: 0.9,
};

const SHEET_OPEN_SPRING: Transition = {
  type: 'spring',
  stiffness: 190,
  damping: 25,
  mass: 0.86,
};

const SHEET_HOVER_SPRING: Transition = {
  type: 'spring',
  stiffness: 290,
  damping: 28,
  mass: 0.7,
};

const REDUCED_TRANSITION: Transition = {
  duration: 0.16,
  ease: 'easeOut',
};

const GRAIN_TEXTURE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const PEEK_SURFACE_TONES = [
  // Front-most peek (01 TEN11): Midnight Obsidian-Navy with Champagne hairline
  { bg: '#0E1726', rim: 'rgba(226, 201, 149, 0.56)', headerBg: '#09101C', lightText: true },
  // Second peek (02 ALVOUN): Cool Platinum-Ivory paper sheet
  { bg: '#EEF1F5', rim: 'rgba(200, 169, 110, 0.38)', headerBg: '#E4E8EE', lightText: false },
  // Third peek (03 PATHWAY): Crisp Alabaster Pearl linen sheet
  { bg: '#F7F8FA', rim: 'rgba(23, 38, 59, 0.20)', headerBg: '#EDF0F4', lightText: false },
  // Fourth peek (04 LEVEL UP): Deep Sapphire Slate back sheet
  { bg: '#152236', rim: 'rgba(212, 217, 225, 0.30)', headerBg: '#0F1A2B', lightText: true },
];

function computeCardHeight(cardWidth: number, isCompact: boolean): number {
  const inset = isCompact ? 12 : 16;
  const screenshotHeight = Math.round(((cardWidth - inset) * 10) / 16);
  const chromeAndMeta = isCompact ? 116 : 138;
  return Math.max(Math.round(cardWidth * 1.15), screenshotHeight + chromeAndMeta);
}

function computeStageMetrics(containerWidth: number): StageMetrics {
  const w = Math.max(300, Math.round(containerWidth));

  if (w < 700) {
    const folderWidth = Math.min(332, Math.max(256, w - 28));
    const folderHeight = Math.round(folderWidth * 0.74);
    const pocketHeight = Math.round(folderHeight * 0.81);
    const cardWidth = Math.min(344, Math.max(256, w - 40));
    const screenshotH = Math.round(((cardWidth - 20) * 10) / 16);
    const cardHeight = Math.max(Math.round(cardWidth * 1.16), screenshotH + 174);
    return {
      width: w,
      tier: 'mobile',
      cardWidth,
      cardHeight,
      folderWidth,
      folderHeight,
      pocketHeight,
      closedStageHeight: folderHeight + 116,
      openStageHeight: cardHeight + 250,
      selectedStageHeight: Math.max(560, cardHeight + 220),
    };
  }

  if (w < 1060) {
    const folderWidth = 356;
    const folderHeight = 262;
    const pocketHeight = 212;
    const cardWidth = 282;
    const screenshotH = Math.round(((cardWidth - 20) * 10) / 16);
    const cardHeight = Math.max(352, screenshotH + 176);
    return {
      width: w,
      tier: 'tablet',
      cardWidth,
      cardHeight,
      folderWidth,
      folderHeight,
      pocketHeight,
      closedStageHeight: 416,
      openStageHeight: 656,
      selectedStageHeight: 620,
    };
  }

  if (w < 1200) {
    const folderWidth = 376;
    const folderHeight = 276;
    const pocketHeight = 224;
    const gap = 14;
    const tiltPad = 32;
    const rawCardW = Math.floor((w - tiltPad * 2 - gap * 4) / 5);
    const cardWidth = Math.max(182, Math.min(208, rawCardW));
    const cardHeight = computeCardHeight(cardWidth, true);
    const row1Base = pocketHeight - 36; // sits cleanly above the open tilted front cover
    const rowGap = 28;
    const row0Base = row1Base + cardHeight + rowGap;
    return {
      width: w,
      tier: 'compact-desktop',
      cardWidth,
      cardHeight,
      folderWidth,
      folderHeight,
      pocketHeight,
      closedStageHeight: 468,
      openStageHeight: row0Base + cardHeight + 66,
      selectedStageHeight: 710,
    };
  }

  const folderWidth = 408;
  const folderHeight = 298;
  const pocketHeight = 242;
  const gap = 18;
  const tiltPad = 40;
  const usableW = Math.min(w, 1380) - tiltPad * 2;
  const rawCardW = Math.floor((usableW - gap * 4) / 5);
  const cardWidth = Math.max(210, Math.min(244, rawCardW));
  const cardHeight = computeCardHeight(cardWidth, false);
  const row1Base = pocketHeight - 40; // sits cleanly above the open tilted front cover
  const rowGap = 32;
  const row0Base = row1Base + cardHeight + rowGap;
  return {
    width: w,
    tier: 'desktop',
    cardWidth,
    cardHeight,
    folderWidth,
    folderHeight,
    pocketHeight,
    closedStageHeight: 520,
    openStageHeight: row0Base + cardHeight + 70,
    selectedStageHeight: 740,
  };
}

/**
 * Pure spatial choreography engine positioning all 10 projects across closed,
 * hover, symmetrical 3D fanned open, and selected-focus states.
 * All sibling sheets share a single flat stacking context strictly between the
 * folder back plate (`LAYER_Z.back`) and front cover (`LAYER_Z.front`), so
 * individual `rotateX`/`rotateY` perspective tilts never slice through each other.
 */
export function place(
  index: number,
  total: number,
  mode: MemoFolderMode,
  metrics: StageMetrics,
  options: {
    selectedIndex: number | null;
    hoveredIndex: number | null;
    mobileIndex: number;
    pointerX: number;
    pointerY: number;
  }
): SheetPlacement {
  const { selectedIndex, hoveredIndex, pointerX, pointerY } = options;

  // ── 1. CLOSED & HOVER PEEK (symmetrical 4-card fan anchored inside the folder pocket) ──
  if (mode === 'closed' || mode === 'hover') {
    const isHover = mode === 'hover';
    const isPeekSheet = index < TOTAL_PEEK_SHEETS;

    if (!isPeekSheet) {
      // Keep non-peek sheets cleanly tucked inside the front pocket until opened
      const stackDepth = index - TOTAL_PEEK_SHEETS;
      const tuckedScale = Math.min(0.82, (metrics.pocketHeight - 28) / metrics.cardHeight);
      const tuckedY = isHover ? -16 : -6;
      return {
        x: 0,
        y: tuckedY,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: Math.max(0.68, tuckedScale - stackDepth * 0.01),
        opacity: 0,
        zIndex: Math.max(LAYER_Z.back + 1, LAYER_Z.hiddenSheets - Math.min(stackDepth, 4)),
        isInteractive: false,
      };
    }

    // Visual order LEFT → RIGHT: 04 (rear-left), 03 (inner-left), 02 (inner-right), 01 (front-right).
    // Because every sheet's dot, number, and title sit on the left of its header bar,
    // ascending left-to-right z-index keeps every peek sheet's identity unobstructed.
    const slot = TOTAL_PEEK_SHEETS - 1 - index; // 3 = front-right (01), 0 = rear-left (04)
    const norm = (slot - (TOTAL_PEEK_SHEETS - 1) / 2) / ((TOTAL_PEEK_SHEETS - 1) / 2); // -1, -1/3, +1/3, +1
    const isCompactDesktop = metrics.tier === 'compact-desktop';

    const scale = isHover
      ? index === 0
        ? 1.0
        : 0.97
      : index === 0
        ? 0.985
        : index < 3
          ? 0.96
          : 0.935;

    const halfSpread = isHover
      ? Math.round(metrics.folderWidth * 0.295)
      : Math.round(metrics.folderWidth * 0.21);
    const maxAngle = isHover ? 16.5 : 9.5;
    const basePeek = isHover ? (isCompactDesktop ? 148 : 162) : 56;
    const archLift = isHover ? (isCompactDesktop ? 22 : 26) : 14;
    const peekPx = basePeek + (1 - norm * norm) * archLift;

    // Anchor top edge strictly `peekPx` above the folder mouth (`pocketHeight`)
    const baseY = -(metrics.pocketHeight + peekPx - metrics.cardHeight * scale);
    const parallaxFactor = 1 - index * 0.14;

    return {
      x: norm * halfSpread + (isHover ? pointerX * 10 * parallaxFactor : 0),
      y: baseY + (isHover ? pointerY * 6 * parallaxFactor : 0),
      z: 0,
      rotateX: isHover ? -pointerY * 4 : 0,
      rotateY: isHover ? norm * 4.5 + pointerX * 5 : 0,
      rotateZ: norm * maxAngle + (isHover ? pointerX * 1.4 * parallaxFactor : 0),
      scale,
      opacity: 1,
      zIndex: LAYER_Z.peekBase + slot * 3, // 12, 15, 18, 21 — always > back (1) and < front (35)
      isInteractive: false,
    };
  }

  // ── 2. DESKTOP & COMPACT DESKTOP: ALL 10 SHEETS IN TWO SYMMETRICAL 3D ARCS ──
  const colsPerRow = Math.ceil(total / 2); // 5 per arc for 10 projects
  const row = Math.floor(index / colsPerRow); // 0 = upper arc (01–05), 1 = lower arc (06–10)
  const col = index % colsPerRow; // 0 = far LEFT, 4 = far RIGHT
  const t = col - (colsPerRow - 1) / 2; // -2, -1, 0, +1, +2
  const normT = t / ((colsPerRow - 1) / 2); // -1 (left) .. +1 (right)

  const isCompact = metrics.tier === 'compact-desktop';
  const maxFanDeg = isCompact ? 3.5 : 4.2;
  const tiltPad = Math.ceil(Math.sin(((maxFanDeg + 0.5) * Math.PI) / 180) * metrics.cardHeight) + (isCompact ? 14 : 18);
  const maxContainerSpan = isCompact ? metrics.width - tiltPad * 2 : Math.min(metrics.width, 1380) - tiltPad * 2;
  const usableSpan = Math.max(0, maxContainerSpan - metrics.cardWidth);
  const maxHalfSpan = usableSpan / 2;
  const x = normT * maxHalfSpan;

  const row1BaseY = -(metrics.pocketHeight - (isCompact ? 36 : 40));
  const rowGap = isCompact ? 28 : 32;
  const row0BaseY = row1BaseY - metrics.cardHeight - rowGap;
  const arcDrop = isCompact ? 12 : 16;
  const baseY = (row === 0 ? row0BaseY : row1BaseY) + normT * normT * arcDrop;

  const isHovered = hoveredIndex === index;
  const centerPriority = Math.round(2 - Math.abs(t)); // 0 (outer), 1 (mid), 2 (center)

  if (mode === 'selected') {
    const isPicked = selectedIndex === index;
    if (isPicked) {
      return {
        x: 0,
        y: -(metrics.openStageHeight * 0.42),
        z: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 0.96,
        opacity: 0,
        zIndex: LAYER_Z.selectedBackdrop,
        isInteractive: false,
      };
    }

    // Dimmed symmetrical archive fan tucked low behind the focused project card
    const spreadX = normT * (maxHalfSpan * 0.88);
    const tuckedY = (row === 0 ? -156 : -84) + normT * normT * 16;
    return {
      x: spreadX,
      y: tuckedY,
      z: 0,
      rotateX: 8,
      rotateY: -normT * 7,
      rotateZ: normT * 5.5,
      scale: isCompact ? 0.58 : 0.62,
      opacity: 0.24,
      zIndex: (row === 1 ? LAYER_Z.row1Base - 4 : LAYER_Z.row0Base - 4) + centerPriority,
      isInteractive: true,
    };
  }

  // Open mode — crisp symmetrical 3D fan where all 10 cards are cleanly spaced and readable
  const fanZ = normT * (row === 0 ? maxFanDeg : maxFanDeg * 0.78);
  const turnY = -normT * (row === 0 ? 6.5 : 5.5);
  const tiltX = row === 0 ? 3 : 1.5;

  if (isHovered) {
    return {
      x,
      y: baseY - 12,
      z: 0,
      rotateX: 0,
      rotateY: 0,
      rotateZ: 0,
      scale: isCompact ? 1.06 : 1.045,
      opacity: 1,
      zIndex: LAYER_Z.hovered,
      isInteractive: true,
    };
  }

  return {
    x,
    y: baseY,
    z: 0,
    rotateX: tiltX,
    rotateY: turnY,
    rotateZ: fanZ,
    scale: hoveredIndex !== null ? 0.98 : 1,
    opacity: hoveredIndex !== null ? 0.88 : 1,
    zIndex: (row === 1 ? LAYER_Z.row1Base : LAYER_Z.row0Base) + centerPriority,
    isInteractive: true,
  };
}

/**
 * Coded Obsidian/Brass system schematic preview used exclusively for projects
 * without an uploaded screenshot in `public/folio/` (uses real verified specs).
 */
export function ProjectSpecPlate({
  kind,
  compact = false,
}: {
  kind: MemoSheetSpecKind;
  compact?: boolean;
}) {
  const isPos = kind === 'pos-barcode';
  const isGym = kind === 'gymos';

  const specs = isPos
    ? [
        { k: 'Scan', v: 'USB / Cam' },
        { k: 'Label', v: '50×35mm' },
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
          { k: 'Records', v: 'Clients' },
        ];

  const barHeights = [40, 64, 50, 82, 66, 94, 56, 86, 70, 90];
  const barcodePattern = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 2, 1, 3];

  return (
    <div
      className={cn(
        'w-full h-full bg-[#0C0E13] text-[#F5F4F0] flex flex-col justify-between select-none overflow-hidden',
        compact ? 'p-2 gap-1.5' : 'p-3.5 sm:p-4 gap-2.5'
      )}
    >
      <div className="grid grid-cols-3 gap-1.5 pb-1.5 border-b border-white/[0.08]">
        {specs.map((s) => (
          <div key={s.k} className="min-w-0">
            <div
              className={cn(
                'uppercase tracking-[0.12em] text-[#A88E5E] truncate',
                compact ? 'text-[7px]' : 'text-[9px]'
              )}
            >
              {s.k}
            </div>
            <div
              className={cn(
                'font-medium text-[#F5F4F0] truncate leading-tight',
                compact ? 'text-[8.5px]' : 'text-[11.5px]'
              )}
            >
              {s.v}
            </div>
          </div>
        ))}
      </div>

      {isPos ? (
        <div
          className={cn(
            'rounded-[5px] border border-[#C8A96E]/35 bg-[#F4F1EA] text-[#141418] flex-1 min-h-0 flex flex-col justify-center',
            compact ? 'p-1.5' : 'p-2.5'
          )}
        >
          <div className="flex w-full items-stretch justify-between gap-[1.5px] bg-white px-1.5 py-1 rounded-[3px] flex-1 max-h-12">
            {barcodePattern.map((w, idx) => (
              <span
                key={idx}
                className="bg-[#111318]"
                style={{ width: `${compact ? w : w * 1.8}px`, flexGrow: idx % 3 === 0 ? 1 : 0 }}
              />
            ))}
          </div>
          {!compact && (
            <div className="mt-1.5 text-center text-[9px] tracking-[0.22em] text-[#524632] tabular-nums">
              CODE128 · 8901234567890
            </div>
          )}
        </div>
      ) : (
        <div
          className={cn(
            'rounded-[5px] border border-white/[0.08] bg-[#090B0F] flex-1 min-h-0 flex flex-col justify-end',
            compact ? 'p-1.5' : 'p-2.5'
          )}
        >
          {!compact && (
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.14em] text-[#9DA3AF] mb-2">
              <span>{isGym ? 'Attendance & Membership Flow' : 'Appointments & Billing Flow'}</span>
              <span className="text-[#C8A96E]">Module View</span>
            </div>
          )}
          <div
            className={cn('flex items-end gap-[3px]', compact ? 'h-full min-h-[28px]' : 'h-16')}
            aria-hidden="true"
          >
            {barHeights.map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-[2px]"
                style={{
                  height: `${h}%`,
                  background:
                    idx === barHeights.length - 1
                      ? '#C8A96E'
                      : 'linear-gradient(180deg, rgba(200,169,110,0.58) 0%, rgba(200,169,110,0.14) 100%)',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SheetMedia({
  item,
  eager = false,
  compact = false,
}: {
  item: MemoFolderItem;
  eager?: boolean;
  compact?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0E1015]">
      {item.image ? (
        <img
          src={item.image}
          alt={item.imageAlt}
          width={item.width ?? 1280}
          height={item.height ?? 800}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={cn(
            'w-full h-full object-cover object-top transition-opacity duration-500 ease-out',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      ) : (
        <ProjectSpecPlate kind={item.specKind ?? 'salon-studio'} compact={compact} />
      )}
    </div>
  );
}

export interface MemoSheetProps {
  item: MemoFolderItem;
  index: number;
  mode: MemoFolderMode;
  placement: SheetPlacement;
  width: number;
  height: number;
  theme: 'dark' | 'light';
  isCompact: boolean;
  isHovered: boolean;
  staggerOpen: boolean;
  total: number;
  perspective?: number;
  prefersReducedMotion: boolean | null;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  onSelect: (index: number) => void;
  onHoverStart: (index: number) => void;
  onHoverEnd: () => void;
}

export function MemoSheet({
  item,
  index,
  mode,
  placement,
  width,
  height,
  theme,
  isCompact,
  isHovered,
  staggerOpen,
  total,
  perspective = SHEET_PERSPECTIVE,
  prefersReducedMotion,
  buttonRef,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: MemoSheetProps) {
  const isPeek = mode === 'closed' || mode === 'hover';
  const isSelectedMode = mode === 'selected';
  const isLight = theme === 'light';
  const peekTone = PEEK_SURFACE_TONES[Math.min(index, PEEK_SURFACE_TONES.length - 1)];

  // Only stagger on the initial emergence into open mode (never when un-hovering a card)
  const openDelay = staggerOpen && mode === 'open' ? index * 0.042 : 0;
  const closeDelay = mode === 'closed' ? Math.max(0, total - 1 - index) * 0.015 : 0;

  const transition: Transition = prefersReducedMotion
    ? REDUCED_TRANSITION
    : isHovered || mode === 'hover'
      ? SHEET_HOVER_SPRING
      : {
          ...SHEET_OPEN_SPRING,
          delay: openDelay || closeDelay,
        };

  const useLightText = isPeek ? peekTone.lightText : !isLight;

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      tabIndex={placement.isInteractive ? 0 : -1}
      aria-hidden={!placement.isInteractive}
      aria-label={`${item.number} ${item.title} — ${item.category}. ${item.status}. Select to inspect project.`}
      onClick={(e) => {
        if (!placement.isInteractive) return;
        e.stopPropagation();
        onSelect(index);
      }}
      onMouseEnter={() => {
        if (mode === 'open') onHoverStart(index);
      }}
      onMouseLeave={() => {
        if (mode === 'open') onHoverEnd();
      }}
      onFocus={() => {
        if (mode === 'open') onHoverStart(index);
      }}
      onBlur={() => {
        if (mode === 'open') onHoverEnd();
      }}
      initial={false}
      animate={{
        x: placement.x,
        y: placement.y,
        rotateX: prefersReducedMotion ? 0 : placement.rotateX,
        rotateY: prefersReducedMotion ? 0 : placement.rotateY,
        rotateZ: prefersReducedMotion ? 0 : placement.rotateZ,
        scale: placement.scale,
        opacity: placement.opacity,
      }}
      transition={transition}
      style={{
        width,
        height,
        zIndex: placement.zIndex,
        marginLeft: -width / 2,
        transformPerspective: perspective,
        transformOrigin: '50% 100%',
        willChange: 'transform, opacity',
        pointerEvents: placement.isInteractive ? 'auto' : 'none',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        backgroundColor: isPeek
          ? peekTone.bg
          : isLight
            ? '#FFFFFF'
            : '#0E1524',
        borderColor: isHovered
          ? 'rgba(226, 201, 149, 0.88)'
          : isPeek
            ? peekTone.rim
            : isLight
              ? 'rgba(181, 148, 91, 0.34)'
              : 'rgba(200, 169, 110, 0.30)',
        boxShadow: isHovered
          ? '0 36px 68px -18px rgba(4, 8, 16, 0.84), 0 0 0 1px rgba(226, 201, 149, 0.34), inset 0 1px 0 rgba(226, 201, 149, 0.28)'
          : isSelectedMode
            ? '0 16px 36px -14px rgba(4, 8, 16, 0.55)'
            : mode === 'hover'
              ? '0 30px 58px -18px rgba(4, 8, 16, 0.82), 0 6px 18px rgba(4, 8, 16, 0.45), inset 0 1px 0 rgba(226, 201, 149, 0.22)'
              : '0 22px 44px -18px rgba(4, 8, 16, 0.78), 0 4px 12px rgba(4, 8, 16, 0.42), inset 0 1px 0 rgba(212, 217, 225, 0.14)',
      }}
      className={cn(
        'group absolute left-1/2 bottom-0 rounded-[14px] border overflow-hidden text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC8A2] focus-visible:ring-offset-2',
        isLight ? 'focus-visible:ring-offset-[#F5F3EE]' : 'focus-visible:ring-offset-[#0A0B0E]'
      )}
    >
      {/* Top Archival Chrome Bar — gives physical index cue in both peek and spread states */}
      <div
        className={cn(
          'shrink-0 flex items-center justify-between gap-1.5 border-b',
          isCompact ? 'px-2 py-1.5' : 'px-2.5 py-2'
        )}
        style={{
          borderColor: isPeek
            ? useLightText
              ? 'rgba(212, 217, 225, 0.10)'
              : 'rgba(10, 18, 32, 0.10)'
            : useLightText
              ? 'rgba(212, 217, 225, 0.09)'
              : 'rgba(181, 148, 91, 0.20)',
          backgroundColor: isPeek
            ? peekTone.headerBg
            : useLightText
              ? '#09101B'
              : '#F7F4ED',
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={cn(
              'tabular-nums font-medium tracking-[0.12em] shrink-0',
              isCompact ? 'text-[9px]' : 'text-[10px]'
            )}
            style={{
              color: useLightText ? '#E2C995' : '#6E5731',
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            {item.number}
          </span>
          {isPeek && (
            <span
              className={cn(
                'truncate font-medium tracking-[-0.01em]',
                isCompact ? 'text-[9.5px]' : 'text-[11px]'
              )}
              style={{
                color: useLightText ? '#F2F5FA' : '#0A1220',
              }}
            >
              {item.title}
            </span>
          )}
        </div>

        <span
          className={cn(
            'truncate uppercase tracking-[0.09em] shrink-0',
            isCompact ? 'text-[7.5px] max-w-[116px]' : 'text-[8.5px] max-w-[122px]'
          )}
          style={{
            color: useLightText
              ? 'rgba(212, 217, 225, 0.70)'
              : 'rgba(10, 18, 32, 0.62)',
          }}
        >
          {item.status}
        </span>
      </div>

      {/* Real Screenshot / Verified Schematic Window */}
      <div
        className={cn(
          'relative w-full shrink-0 overflow-hidden',
          isCompact ? 'p-1.5 pb-0' : 'p-2 pb-0'
        )}
      >
        <div
          className="relative w-full overflow-hidden rounded-[8px] border"
          style={{
            aspectRatio: '16 / 10',
            borderColor: isLight ? 'rgba(17,17,19,0.08)' : 'rgba(255,255,255,0.09)',
          }}
        >
          <SheetMedia item={item} eager={index < TOTAL_PEEK_SHEETS} compact={isCompact} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-white/[0.08]"
          />
        </div>
      </div>

      {/* Readable Miniature Project Dossier Metadata */}
      <div
        className={cn(
          'flex-1 min-h-0 flex flex-col justify-between',
          isCompact ? 'px-2 py-2' : 'px-2.5 py-2.5'
        )}
      >
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <h3
              className={cn(
                'm-0 font-normal tracking-[-0.015em] leading-[1.15] truncate',
                isCompact ? 'text-[13px]' : 'text-[15px]'
              )}
              style={{
                color: useLightText ? '#F5F2EA' : '#141418',
                fontFamily: "'Fraunces', serif",
              }}
            >
              {item.title}
            </h3>
            <ArrowUpRight
              size={isCompact ? 12 : 13}
              aria-hidden="true"
              className="shrink-0 mt-0.5 text-[#C8A96E] opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            />
          </div>

          <div
            className={cn(
              'mt-0.5 truncate font-medium',
              isCompact ? 'text-[9.5px]' : 'text-[10.5px]'
            )}
            style={{
              color: useLightText ? '#CDB07A' : '#7A5F2E',
            }}
          >
            {item.category}
          </div>

          {!isPeek && (
            <p
              className={cn(
                'm-0 mt-1.5 leading-[1.36]',
                isCompact ? 'text-[10px] line-clamp-2' : 'text-[11px] line-clamp-2'
              )}
              style={{
                color: isLight ? '#52504A' : '#A9A9B2',
              }}
            >
              {item.description}
            </p>
          )}
        </div>

        {!isPeek && (
          <div
            className={cn(
              'mt-1.5 pt-1.5 border-t border-white/[0.06] flex items-center justify-between gap-2',
              isCompact ? 'text-[8.5px]' : 'text-[9.5px]'
            )}
          >
            <span
              className="truncate"
              style={{ color: isLight ? '#6B665D' : '#8A8C96' }}
            >
              {item.platform}
            </span>
            <span
              className="shrink-0 font-medium tracking-[0.04em] transition-colors"
              style={{ color: isLight ? '#7A5F2E' : '#DFC8A2' }}
            >
              Inspect
            </span>
          </div>
        )}
      </div>

      {/* Subtle gold top hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 10%, rgba(223,200,162,0.55) 50%, transparent 90%)',
          opacity: isHovered ? 1 : 0.45,
        }}
      />
    </motion.button>
  );
}

/**
 * Folder back plate rendered strictly BEHIND every project sheet (`LAYER_Z.back`).
 * Moves in exact lockstep with `FolderFront` without creating a competing
 * `preserve-3d` context against sibling project sheets.
 */
function FolderBack({
  mode,
  width,
  height,
  pocketHeight,
  prefersReducedMotion,
  pointerX = 0,
  pointerY = 0,
  canHover = false,
  perspective = SHEET_PERSPECTIVE,
  compactDocked = false,
}: {
  mode: MemoFolderMode;
  width: number;
  height: number;
  pocketHeight: number;
  prefersReducedMotion: boolean | null;
  pointerX?: number;
  pointerY?: number;
  canHover?: boolean;
  perspective?: number;
  compactDocked?: boolean;
}) {
  const isOpen = mode === 'open';
  const isSelected = mode === 'selected';
  const isHover = mode === 'hover';

  const assemblyRotateX =
    !prefersReducedMotion && isHover && canHover ? -pointerY * 5.5 : 0;
  const assemblyRotateY =
    !prefersReducedMotion && isHover && canHover ? pointerX * 6.5 : 0;

  const shellScale = compactDocked ? 0.72 : isOpen ? 0.68 : isSelected ? 0.64 : isHover ? 1.024 : 1;
  const shellY = isOpen || isSelected ? 10 : isHover ? -6 : 0;

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        scale: shellScale,
        y: shellY,
        rotateX: assemblyRotateX,
        rotateY: assemblyRotateY,
      }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
      className="pointer-events-none absolute inset-x-0 bottom-[14px] mx-auto select-none"
      style={{
        width,
        height,
        zIndex: LAYER_Z.back,
        transformPerspective: perspective,
        transformOrigin: '50% 100%',
        willChange: 'transform',
      }}
    >
      {/* Elliptical ground contact shadow reacting to lift & opening */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isOpen ? 0.76 : isHover ? 1 : 0.88,
          scaleX: isOpen ? 1.18 : isHover ? 1.1 : 1,
          scaleY: isHover ? 1.18 : 1,
          y: isHover ? 8 : 0,
        }}
        transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
        className="pointer-events-none absolute -bottom-4 left-[3%] h-11 w-[94%] rounded-[50%] blur-2xl"
        style={{
          background: isHover
            ? 'radial-gradient(ellipse at center, rgba(4, 8, 18, 0.96) 0%, rgba(10, 18, 32, 0.48) 58%, transparent 100%)'
            : 'radial-gradient(ellipse at center, rgba(4, 8, 16, 0.88) 0%, rgba(8, 11, 18, 0.34) 68%, transparent 100%)',
        }}
      />

      {/* Asymmetric Rounded Back Plate (Midnight Navy → Obsidian) strictly BEHIND all sheets */}
      <svg
        viewBox="0 0 290 214"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        style={{
          filter: 'drop-shadow(0 26px 52px rgba(4, 8, 16, 0.72))',
        }}
      >
        <defs>
          <linearGradient id="dk-folder-back" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1B2B44" />
            <stop offset="44%" stopColor="#0E1728" />
            <stop offset="100%" stopColor="#080B12" />
          </linearGradient>
          <linearGradient id="dk-folder-rim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E2C995" stopOpacity="0.48" />
            <stop offset="40%" stopColor="#D4D9E1" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#C8A96E" stopOpacity="0.38" />
          </linearGradient>
        </defs>
        <path
          d="M24 0H84C98 0 104 22 122 22H266C279.255 22 290 32.7452 290 46V190C290 203.255 279.255 214 266 214H24C10.7452 214 0 203.255 0 190V24C0 10.7452 10.7452 0 24 0Z"
          fill="url(#dk-folder-back)"
        />
        <path
          d="M1 24C1 11.2975 11.2975 1 24 1H84C97.1 1 103.4 23 122 23H266C278.703 23 289 33.2975 289 46V190C289 202.703 278.703 213 266 213H24C11.2975 213 1 202.703 1 190V24Z"
          stroke="url(#dk-folder-rim)"
          strokeWidth="1"
        />
      </svg>

      {/* Recessed Interior Cavity Shadow (between back plate and sheets) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[6%] rounded-t-[14px]"
        style={{
          bottom: pocketHeight - 10,
          height: 24,
          background:
            'linear-gradient(180deg, rgba(4, 8, 16, 0.80) 0%, rgba(8, 11, 18, 0.28) 60%, transparent 100%)',
        }}
      />

      {/* Subtle stacked paper-edge thickness cues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[10%] flex flex-col gap-[2px] opacity-65"
        style={{ bottom: pocketHeight - 2 }}
      >
        <span className="h-[1px] w-[96%] mx-auto bg-[#D4D9E1]/38 rounded-full" />
        <span className="h-[1px] w-[98%] mx-auto bg-[#C8A96E]/32 rounded-full" />
        <span className="h-[1px] w-full bg-[#E2C995]/22 rounded-full" />
      </div>
    </motion.div>
  );
}

/**
 * Hinged metallic front cover rendered strictly IN FRONT of tucked/emerging
 * sheets (`LAYER_Z.front`) so lower sheet edges always tuck cleanly inside.
 */
function FolderFront({
  mode,
  width,
  height,
  pocketHeight,
  title,
  subtitle,
  itemCount,
  isLight,
  prefersReducedMotion,
  folderButtonRef,
  onPrimaryAction,
  onPointerMove,
  onPointerLeave,
  sheenX,
  sheenOpacity,
  pointerX = 0,
  pointerY = 0,
  canHover = false,
  perspective = SHEET_PERSPECTIVE,
  compactDocked = false,
}: {
  mode: MemoFolderMode;
  width: number;
  height: number;
  pocketHeight: number;
  title: string;
  subtitle: string;
  itemCount: number;
  isLight: boolean;
  prefersReducedMotion: boolean | null;
  folderButtonRef: React.RefObject<HTMLButtonElement | null>;
  onPrimaryAction: () => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerLeave: () => void;
  sheenX: ReturnType<typeof useSpring>;
  sheenOpacity: ReturnType<typeof useSpring>;
  pointerX?: number;
  pointerY?: number;
  canHover?: boolean;
  perspective?: number;
  compactDocked?: boolean;
}) {
  const isOpen = mode === 'open';
  const isSelected = mode === 'selected';
  const isHover = mode === 'hover';

  const pocketRotateX = prefersReducedMotion
    ? 0
    : isOpen
      ? -38
      : isSelected
        ? -24
        : isHover
          ? -18
          : 0;

  const assemblyRotateX =
    !prefersReducedMotion && isHover && canHover ? -pointerY * 5.5 : 0;
  const assemblyRotateY =
    !prefersReducedMotion && isHover && canHover ? pointerX * 6.5 : 0;

  const statusLabel = isSelected
    ? 'Put back'
    : isOpen
      ? 'Close'
      : `${itemCount} items`;

  const actionAria = isSelected
    ? 'Return selected project to the 10-project spread'
    : isOpen
      ? 'Close Selected Work archive folder'
      : `Open Selected Work archive folder containing ${itemCount} projects`;

  const shellScale = compactDocked ? 0.72 : isOpen ? 0.68 : isSelected ? 0.64 : isHover ? 1.024 : 1;
  const shellY = isOpen || isSelected ? 10 : isHover ? -6 : 0;

  return (
    <motion.div
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      initial={false}
      animate={{
        scale: shellScale,
        y: shellY,
        rotateX: assemblyRotateX,
        rotateY: assemblyRotateY,
      }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
      className="pointer-events-none absolute inset-x-0 bottom-[14px] mx-auto select-none"
      style={{
        width,
        height,
        zIndex: LAYER_Z.front,
        transformPerspective: perspective,
        transformOrigin: '50% 100%',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      {/* Hinged Front Metallic Pocket Button */}
      <motion.button
        ref={folderButtonRef}
        type="button"
        aria-expanded={isOpen || isSelected}
        aria-label={actionAria}
        onClick={onPrimaryAction}
        initial={false}
        animate={{ rotateX: pocketRotateX }}
        whileTap={!isOpen && !canHover && !prefersReducedMotion ? { scale: 0.975, y: 2 } : undefined}
        transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
        style={{
          height: pocketHeight,
          transformOrigin: '50% 100%',
          transformPerspective: perspective,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          willChange: 'transform',
          backgroundColor: '#080B12',
          boxShadow: isHover
            ? 'inset 0 1px 0 rgba(226, 201, 149, 0.78), inset 0 2px 0 rgba(212, 217, 225, 0.22), inset 0 0 0 1px rgba(200, 169, 110, 0.28), 0 -14px 30px -10px rgba(4, 8, 16, 0.85), 0 24px 52px -16px rgba(4, 8, 16, 0.82)'
            : 'inset 0 1px 0 rgba(226, 201, 149, 0.56), inset 0 2px 0 rgba(212, 217, 225, 0.16), inset 0 0 0 1px rgba(200, 169, 110, 0.18), 0 -10px 24px -10px rgba(4, 8, 16, 0.78), 0 18px 42px -16px rgba(4, 8, 16, 0.72)',
        }}
        className={cn(
          'pointer-events-auto absolute inset-x-0 bottom-0 w-full rounded-[24px] overflow-hidden cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C995] focus-visible:ring-offset-4',
          isLight ? 'focus-visible:ring-offset-[#F5F3EE]' : 'focus-visible:ring-offset-[#080B12]'
        )}
      >
        {/* DuoKarma Satin Midnight-Navy → Obsidian Surface with Refined Champagne-Gold Upper Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: [
              'radial-gradient(92% 48% at 50% -14%, rgba(226, 201, 149, 0.34) 0%, rgba(200, 169, 110, 0.16) 44%, transparent 74%)',
              'radial-gradient(64% 56% at 10% -2%, rgba(212, 217, 225, 0.22) 0%, rgba(23, 38, 59, 0.28) 46%, transparent 78%)',
              'radial-gradient(96% 86% at 92% 6%, rgba(23, 38, 59, 0.80) 0%, rgba(10, 18, 32, 0.42) 52%, transparent 80%)',
              'linear-gradient(180deg, #132136 0%, #0A1220 44%, #080B12 100%)',
            ].join(', '),
          }}
        />

        {/* Subtle brushed anodized horizontal satin lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.38]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(212, 217, 225, 0.03) 0px, rgba(212, 217, 225, 0.03) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* Fine satin grain texture (replaces brownish leather overlay) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.10] mix-blend-overlay"
          style={{
            backgroundImage: GRAIN_TEXTURE,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
          }}
        />

        {/* Crisp upper chamfer sheen & grounded dark lower third */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(226, 201, 149, 0.14) 0%, rgba(212, 217, 225, 0.04) 22%, transparent 48%, rgba(4, 7, 13, 0.44) 100%)',
          }}
        />

        {/* Pointer-responsive brushed satin champagne/platinum light sweep */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              x: sheenX,
              opacity: sheenOpacity,
              background:
                'linear-gradient(112deg, transparent 20%, rgba(212, 217, 225, 0.12) 40%, rgba(226, 201, 149, 0.30) 50%, rgba(212, 217, 225, 0.10) 60%, transparent 80%)',
            }}
            className="pointer-events-none absolute inset-0 w-[160%] -left-[30%]"
          />
        )}

        {/* Signature dashed saddle-stitching perimeter in subtle champagne thread */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8px] rounded-[17px] border border-dashed"
          style={{ borderColor: isHover ? 'rgba(226, 201, 149, 0.36)' : 'rgba(226, 201, 149, 0.22)' }}
        />

        {/* Foil-stamped DK Monogram Emblem — clean satin champagne-gold */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] right-[20px] flex items-center justify-center opacity-95"
          style={{
            filter:
              'brightness(1.06) saturate(0.92) drop-shadow(0 1px 0 rgba(4, 8, 16, 0.72)) drop-shadow(0 0 14px rgba(226, 201, 149, 0.18))',
          }}
        >
          <DkMonogram className="w-[34px] h-[29px] sm:w-[38px] sm:h-[32px]" />
        </div>

        {/* Cover Typography — crisp platinum-white contrast on obsidian-navy */}
        <div className="absolute inset-x-[22px] bottom-[20px] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div
              className="text-[24px] sm:text-[26px] font-medium tracking-[-0.025em] leading-[1.06] text-[#F5F7FB]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {title}
            </div>
            <div className="mt-1 text-[12.5px] sm:text-[13.5px] font-normal text-[#D4D9E1]/76 truncate">
              {subtitle}
            </div>
          </div>

          <span
            className="shrink-0 inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-medium text-[#E2C995] whitespace-nowrap pb-0.5 border-b border-transparent transition-colors"
            style={{
              borderBottomColor: isOpen || isSelected ? 'rgba(226, 201, 149, 0.65)' : 'transparent',
            }}
          >
            <span>{statusLabel}</span>
            {!isOpen && !isSelected && (
              <ArrowUpRight size={13} className="text-[#E2C995]" aria-hidden="true" />
            )}
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
}

/**
 * Expanded Focused Project View — displayed when the user clicks any sheet.
 * Preserves existing links (`demoUrl` / `liveUrl`) and offers clean stepping
 * across all 10 projects plus Back to Spread & Close Folder actions.
 */
function FocusedProjectCard({
  item,
  index,
  total,
  isLight,
  prefersReducedMotion,
  onPrev,
  onNext,
  onBack,
  onClose,
  onNavigate,
  onInquiry,
  isCompactViewport = false,
}: {
  item: MemoFolderItem;
  index: number;
  total: number;
  isLight: boolean;
  prefersReducedMotion: boolean | null;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
  onClose: () => void;
  onNavigate?: (item: MemoFolderItem, target: string) => void;
  onInquiry?: (item: MemoFolderItem) => void;
  isCompactViewport?: boolean;
}) {
  const destination = item.demoUrl || item.liveUrl;
  const isInternalRoute = Boolean(item.demoUrl && item.demoUrl.startsWith('/'));

  return (
    <motion.div
      role="region"
      aria-label={`${item.number} ${item.title} project details`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: 34 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 24 }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
      className={cn(
        'relative z-[95] w-full max-w-[900px] mx-auto rounded-[20px] border overflow-hidden',
        isCompactViewport ? 'flex flex-col' : 'grid grid-cols-1 md:grid-cols-12'
      )}
      style={{
        backgroundColor: isLight ? '#FFFFFF' : '#12141A',
        borderColor: isLight ? 'rgba(181, 148, 91, 0.48)' : 'rgba(218, 186, 126, 0.44)',
        boxShadow: isLight
          ? '0 40px 90px -24px rgba(17, 17, 22, 0.28), 0 8px 24px -10px rgba(17, 17, 22, 0.12)'
          : '0 48px 110px -24px rgba(0, 0, 0, 0.86), 0 0 0 1px rgba(218, 186, 126, 0.16), inset 0 1px 0 rgba(255, 245, 224, 0.16)',
      }}
    >
      {/* Left / Top Preview Stage */}
      <div
        className={cn(
          'relative flex flex-col justify-between border-b md:border-b-0 md:border-r p-3.5 sm:p-5',
          isCompactViewport ? 'w-full' : 'md:col-span-7'
        )}
        style={{
          backgroundColor: isLight ? '#F5F2EA' : '#0D0F14',
          borderColor: isLight ? 'rgba(181,148,91,0.22)' : 'rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="text-[11px] font-medium tabular-nums tracking-[0.14em]"
              style={{
                color: isLight ? '#7A5F2E' : '#DFC8A2',
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {item.number} / {String(total).padStart(2, '0')}
            </span>
            <span
              className="text-[11px] uppercase tracking-[0.12em] truncate"
              style={{ color: isLight ? '#6B665D' : '#8E929E' }}
            >
              · {item.platform}
            </span>
          </div>

          <span
            className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap"
            style={{
              backgroundColor: isLight ? 'rgba(181,148,91,0.12)' : 'rgba(200,169,110,0.10)',
              borderColor: isLight ? 'rgba(181,148,91,0.34)' : 'rgba(200,169,110,0.28)',
              color: isLight ? '#7A5F2E' : '#DEC491',
            }}
          >
            {item.status}
          </span>
        </div>

        <div
          className="relative w-full overflow-hidden rounded-[12px] border"
          style={{
            aspectRatio: '16 / 10',
            borderColor: isLight ? 'rgba(17,17,19,0.10)' : 'rgba(255,255,255,0.10)',
          }}
        >
          <SheetMedia item={item} eager />
        </div>

        {/* Prev / Next Navigation Bar beneath preview */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous project"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer transition-colors"
              style={{
                backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                borderColor: isLight ? 'rgba(17,17,19,0.12)' : 'rgba(255,255,255,0.14)',
                color: isLight ? '#141418' : '#F5F2EA',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer transition-colors"
              style={{
                backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                borderColor: isLight ? 'rgba(17,17,19,0.12)' : 'rgba(255,255,255,0.14)',
                color: isLight ? '#141418' : '#F5F2EA',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <span
            className="text-[11px] hidden sm:inline"
            style={{ color: isLight ? '#6B665D' : '#858994' }}
          >
            {index + 1} of {total} · Use arrows or Esc
          </span>
        </div>
      </div>

      {/* Right / Bottom Editorial Dossier Details */}
      <div
        className={cn(
          'flex flex-col justify-between p-5 sm:p-6 gap-5',
          isCompactViewport ? 'w-full' : 'md:col-span-5'
        )}
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {item.logoUrl && (
                <img
                  src={item.logoUrl}
                  alt={`${item.title} logo`}
                  width={36}
                  height={36}
                  loading="lazy"
                  className="w-9 h-9 rounded-[8px] object-cover border shrink-0 bg-white"
                  style={{ borderColor: isLight ? 'rgba(17,17,19,0.1)' : 'rgba(255,255,255,0.14)' }}
                />
              )}
              <div className="min-w-0">
                <h3
                  className="m-0 text-[24px] sm:text-[26px] font-normal tracking-[-0.02em] leading-[1.08]"
                  style={{
                    color: isLight ? '#141418' : '#FAF6EE',
                    fontFamily: "'Fraunces', serif",
                  }}
                >
                  {item.title}
                </h3>
                <div
                  className="mt-1 text-[12px] font-medium"
                  style={{ color: isLight ? '#7A5F2E' : '#CDB07A' }}
                >
                  {item.category}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onBack}
              aria-label="Back to all 10 projects"
              className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer transition-colors"
              style={{
                backgroundColor: isLight ? 'rgba(17,17,19,0.04)' : 'rgba(255,255,255,0.05)',
                borderColor: isLight ? 'rgba(17,17,19,0.12)' : 'rgba(255,255,255,0.12)',
                color: isLight ? '#141418' : '#E5E3DC',
              }}
            >
              <X size={16} />
            </button>
          </div>

          <p
            className="m-0 text-[13.5px] sm:text-[14px] leading-[1.58]"
            style={{ color: isLight ? '#3B3935' : '#C6C8CF' }}
          >
            {item.description}
          </p>

          {item.features && item.features.length > 0 && (
            <ul className="m-0 p-0 list-none space-y-1.5">
              {item.features.slice(0, 3).map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-[12px] leading-[1.45]"
                  style={{ color: isLight ? '#4F4C46' : '#A9ACB6' }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-[6px] shrink-0"
                    style={{ backgroundColor: '#C8A96E' }}
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          )}

          {item.stack && item.stack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {item.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium border"
                  style={{
                    backgroundColor: isLight ? '#F5F2EA' : 'rgba(255,255,255,0.04)',
                    borderColor: isLight ? 'rgba(181,148,91,0.22)' : 'rgba(255,255,255,0.09)',
                    color: isLight ? '#47433D' : '#CFCFD6',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div
          className="pt-4 border-t flex flex-col gap-2.5"
          style={{ borderColor: isLight ? 'rgba(181,148,91,0.2)' : 'rgba(255,255,255,0.08)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {destination ? (
              isInternalRoute ? (
                <Link
                  to={destination}
                  onClick={() => onNavigate?.(item, destination)}
                  className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-[13px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors"
                >
                  <span>Open Live Showcase</span>
                  <ArrowUpRight size={15} />
                </Link>
              ) : (
                <a
                  href={destination}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNavigate?.(item, destination)}
                  className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-[13px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors"
                >
                  <span>Visit Project</span>
                  <ArrowUpRight size={15} />
                </a>
              )
            ) : (
              <button
                type="button"
                onClick={() => onInquiry?.(item)}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full text-[13px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors cursor-pointer"
              >
                <span>Request Walkthrough</span>
                <ArrowUpRight size={15} />
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-[12.5px] font-medium border cursor-pointer transition-colors"
              style={{
                backgroundColor: isLight ? 'transparent' : 'rgba(255,255,255,0.04)',
                borderColor: isLight ? 'rgba(17,17,19,0.16)' : 'rgba(255,255,255,0.14)',
                color: isLight ? '#141418' : '#ECEAE4',
              }}
            >
              <ArrowLeft size={14} />
              <span>All {total}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close archive folder"
              className="inline-flex items-center justify-center h-10 px-3 rounded-full text-[12px] font-medium cursor-pointer transition-colors whitespace-nowrap"
              style={{ color: isLight ? '#6B665D' : '#9DA0AA' }}
            >
              Close
            </button>
          </div>

          {!destination && (
            <span
              className="text-[11px]"
              style={{ color: isLight ? '#6B665D' : '#858994' }}
            >
              Private production deployment — reach out for a guided technical walkthrough.
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function MemoFolder({
  items,
  title = 'Selected Work',
  subtitle,
  theme = 'dark',
  className,
  onOpenChange,
  onProjectNavigate,
  onInquiryClick,
}: MemoFolderProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const folderButtonRef = useRef<HTMLButtonElement | null>(null);
  const sheetRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastSelectedRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const prevModeRef = useRef<MemoFolderMode>('closed');

  const [containerWidth, setContainerWidth] = useState(1240);
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredSheet, setHoveredSheet] = useState<number | null>(null);
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [canHover, setCanHover] = useState(true);
  const [pointerNormalized, setPointerNormalized] = useState({ x: 0, y: 0 });

  // Pointer-driven metallic sheen motion values (no React re-render loop)
  const rawSheenX = useMotionValue(-140);
  const rawSheenOpacity = useMotionValue(0);
  const sheenX = useSpring(rawSheenX, { stiffness: 160, damping: 24 });
  const sheenOpacity = useSpring(rawSheenOpacity, { stiffness: 160, damping: 24 });

  const total = items.length;
  const resolvedSubtitle = subtitle ?? `${total} Projects · Our Digital Craft`;
  const isLight = theme === 'light';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setContainerWidth(el.clientWidth || window.innerWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure, { passive: true });
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = useMemo(() => computeStageMetrics(containerWidth), [containerWidth]);
  const isDeckViewport = metrics.tier === 'mobile' || metrics.tier === 'tablet';
  const isDesktopSpread = !isDeckViewport;

  const mode: MemoFolderMode =
    selectedIndex !== null
      ? 'selected'
      : isOpen
        ? 'open'
        : isHovered && canHover
          ? 'hover'
          : 'closed';

  // Only trigger staggered emergence on closed/hover -> open transitions
  const staggerOpen =
    mode === 'open' && (prevModeRef.current === 'closed' || prevModeRef.current === 'hover');

  useEffect(() => {
    prevModeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

  const openFolder = useCallback(() => {
    setIsOpen(true);
    setIsHovered(false);
    setSelectedIndex(null);
    setHoveredSheet(null);
    window.requestAnimationFrame(() => {
      stageRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    });
  }, [prefersReducedMotion]);

  const closeFolder = useCallback(() => {
    setSelectedIndex(null);
    setIsOpen(false);
    setHoveredSheet(null);
    setIsHovered(false);
    setPointerNormalized({ x: 0, y: 0 });
    window.requestAnimationFrame(() => {
      folderButtonRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const backToSpread = useCallback(() => {
    const prevIdx = lastSelectedRef.current;
    setSelectedIndex(null);
    setHoveredSheet(null);
    if (prevIdx !== null && isDesktopSpread) {
      window.requestAnimationFrame(() => {
        sheetRefs.current[prevIdx]?.focus({ preventScroll: true });
      });
    }
  }, [isDesktopSpread]);

  const handleFolderPrimaryAction = useCallback(() => {
    if (selectedIndex !== null) {
      backToSpread();
    } else if (isOpen) {
      closeFolder();
    } else {
      openFolder();
    }
  }, [selectedIndex, isOpen, backToSpread, closeFolder, openFolder]);

  const handleSelectProject = useCallback((idx: number) => {
    lastSelectedRef.current = idx;
    setActiveCarouselIndex(idx);
    setSelectedIndex(idx);
    setHoveredSheet(null);
  }, []);

  const stepSelected = useCallback(
    (delta: number) => {
      setSelectedIndex((prev) => {
        const base = prev ?? activeCarouselIndex;
        const next = (base + delta + total) % total;
        lastSelectedRef.current = next;
        setActiveCarouselIndex(next);
        return next;
      });
    },
    [activeCarouselIndex, total]
  );

  const stepCarousel = useCallback(
    (delta: number) => {
      setActiveCarouselIndex((prev) => (prev + delta + total) % total);
    },
    [total]
  );

  // Keyboard navigation: Escape steps back/closes; Arrows cycle active/selected projects
  useEffect(() => {
    if (!isOpen && selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedIndex !== null) {
          backToSpread();
        } else {
          closeFolder();
        }
      } else if (e.key === 'ArrowRight') {
        if (selectedIndex !== null) stepSelected(1);
        else if (isDeckViewport) stepCarousel(1);
      } else if (e.key === 'ArrowLeft') {
        if (selectedIndex !== null) stepSelected(-1);
        else if (isDeckViewport) stepCarousel(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, selectedIndex, isDeckViewport, backToSpread, closeFolder, stepSelected, stepCarousel]);

  const handleFolderPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canHover || prefersReducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      rawSheenX.set(nx * 130);
      rawSheenOpacity.set(0.95);
      if (mode === 'closed' || mode === 'hover') {
        setPointerNormalized({
          x: Math.max(-1, Math.min(1, nx)),
          y: Math.max(-1, Math.min(1, ny)),
        });
      }
    },
    [canHover, prefersReducedMotion, mode, rawSheenX, rawSheenOpacity]
  );

  const handleFolderPointerLeave = useCallback(() => {
    rawSheenOpacity.set(0);
    setPointerNormalized({ x: 0, y: 0 });
  }, [rawSheenOpacity]);

  // Swipe handlers for mobile/tablet 3D card stack (domAnimation-safe, no Framer drag dependency)
  const handleDeckPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleDeckPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) stepCarousel(1);
        else stepCarousel(-1);
      }
    },
    [stepCarousel]
  );

  const activeItem =
    selectedIndex !== null ? items[selectedIndex] ?? items[0] : items[activeCarouselIndex] ?? items[0];

  // Live polite announcement for screen readers
  const liveAnnouncement =
    selectedIndex !== null
      ? `Viewing project ${activeItem.number} of ${total}: ${activeItem.title}`
      : isOpen
        ? `Archive open showing all ${total} projects.`
        : `Archive closed. ${total} projects available.`;

  // ── Reduced Motion Open View: accessible zero-flight grid + focused card ──
  if (prefersReducedMotion && isOpen) {
    return (
      <div ref={stageRef} className={cn('w-full', className)}>
        <div className="sr-only" aria-live="polite">
          {liveAnnouncement}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 text-[12.5px]" style={{ color: isLight ? '#52504A' : '#A9ACB6' }}>
            <Layers size={15} className="text-[#C8A96E]" aria-hidden="true" />
            <span>Showing all {total} projects</span>
          </div>
          <button
            type="button"
            onClick={closeFolder}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-[12.5px] font-medium border cursor-pointer"
            style={{
              backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
              borderColor: isLight ? 'rgba(181,148,91,0.34)' : 'rgba(200,169,110,0.32)',
              color: isLight ? '#141418' : '#F5F2EA',
            }}
          >
            <X size={14} />
            <span>Close archive</span>
          </button>
        </div>

        {selectedIndex !== null ? (
          <FocusedProjectCard
            item={activeItem}
            index={selectedIndex}
            total={total}
            isLight={isLight}
            prefersReducedMotion={prefersReducedMotion}
            onPrev={() => stepSelected(-1)}
            onNext={() => stepSelected(1)}
            onBack={backToSpread}
            onClose={closeFolder}
            onNavigate={onProjectNavigate}
            onInquiry={onInquiryClick}
            isCompactViewport={isDeckViewport}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectProject(idx)}
                className="rounded-[14px] border overflow-hidden text-left flex flex-col cursor-pointer transition-colors"
                style={{
                  backgroundColor: isLight ? '#FFFFFF' : '#13151B',
                  borderColor: isLight ? 'rgba(181,148,91,0.28)' : 'rgba(200,169,110,0.26)',
                }}
              >
                <div className="p-2 pb-0">
                  <div className="rounded-[8px] overflow-hidden border border-white/[0.08]" style={{ aspectRatio: '16 / 10' }}>
                    <SheetMedia item={item} eager={idx < 4} />
                  </div>
                </div>
                <div className="p-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] tabular-nums text-[#C8A96E]">{item.number}</span>
                    <span className="text-[10px]" style={{ color: isLight ? '#6B665D' : '#8E929E' }}>
                      {item.status}
                    </span>
                  </div>
                  <h3
                    className="m-0 text-[16px] font-normal truncate"
                    style={{ color: isLight ? '#141418' : '#F5F2EA', fontFamily: "'Fraunces', serif" }}
                  >
                    {item.title}
                  </h3>
                  <div className="text-[11px] truncate" style={{ color: isLight ? '#7A5F2E' : '#CDB07A' }}>
                    {item.category}
                  </div>
                  <p className="m-0 mt-1 text-[11.5px] line-clamp-2" style={{ color: isLight ? '#52504A' : '#A9A9B2' }}>
                    {item.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={stageRef} className={cn('relative w-full', className)}>
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Top Subtle Open Archive Control Bar (visible when expanded) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-[98] flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-6"
          >
            <div className="flex items-center gap-2.5 text-[12px] sm:text-[12.5px]">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium tabular-nums"
                style={{
                  backgroundColor: isLight ? 'rgba(181,148,91,0.10)' : 'rgba(200,169,110,0.09)',
                  borderColor: isLight ? 'rgba(181,148,91,0.28)' : 'rgba(200,169,110,0.26)',
                  color: isLight ? '#7A5F2E' : '#DEC491',
                }}
              >
                <Layers size={12.5} aria-hidden="true" />
                <span>
                  {selectedIndex !== null
                    ? `${activeItem.number} / ${String(total).padStart(2, '0')} — ${activeItem.title}`
                    : `${total} Projects · Open Archive`}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedIndex !== null && (
                <button
                  type="button"
                  onClick={backToSpread}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-[12px] font-medium border cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                    borderColor: isLight ? 'rgba(17,17,19,0.14)' : 'rgba(255,255,255,0.14)',
                    color: isLight ? '#141418' : '#ECEAE4',
                  }}
                >
                  <ArrowLeft size={13} />
                  <span>Back to all {total}</span>
                </button>
              )}
              <button
                type="button"
                onClick={closeFolder}
                aria-label="Close archive folder"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full text-[12px] font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor: isLight ? '#141418' : 'rgba(200,169,110,0.12)',
                  borderColor: isLight ? '#141418' : 'rgba(200,169,110,0.34)',
                  color: isLight ? '#FAF6EE' : '#F3E3C2',
                }}
              >
                <X size={13.5} />
                <span>Close</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── DESKTOP & COMPACT DESKTOP 3D SYMMETRICAL SPREAD ── */}
      {isDesktopSpread && (
        <div
          className="relative w-full flex flex-col items-center justify-end transition-[min-height] duration-500 ease-out"
          style={{
            minHeight:
              mode === 'selected'
                ? metrics.selectedStageHeight
                : mode === 'open'
                  ? metrics.openStageHeight
                  : metrics.closedStageHeight,
          }}
        >
          {/* Shared flat stacking context: FolderBack (1) < Sheets (6..28 / 75) < FolderFront (35) */}
          <div
            onMouseEnter={() => {
              if (!isOpen && canHover) {
                setIsHovered(true);
                rawSheenX.set(0);
                rawSheenOpacity.set(0.85);
              }
            }}
            onMouseLeave={() => {
              if (!isOpen) {
                setIsHovered(false);
                rawSheenOpacity.set(0);
                setPointerNormalized({ x: 0, y: 0 });
              }
            }}
            onPointerMove={handleFolderPointerMove}
            className="relative flex flex-col items-center justify-end"
            style={{
              width: metrics.folderWidth,
              height: metrics.folderHeight + 14,
            }}
          >
            {/* Layer 1: Folder Back Plate strictly behind all project sheets */}
            <FolderBack
              mode={mode}
              width={metrics.folderWidth}
              height={metrics.folderHeight}
              pocketHeight={metrics.pocketHeight}
              prefersReducedMotion={prefersReducedMotion}
              pointerX={pointerNormalized.x}
              pointerY={pointerNormalized.y}
              canHover={canHover}
            />

            {/* Layer 2: All 10 Sheets anchored to folder bottom (no z-index trap wrapper) */}
            {items.map((item, idx) => {
              const placement = place(idx, total, mode, metrics, {
                selectedIndex,
                hoveredIndex: hoveredSheet,
                mobileIndex: activeCarouselIndex,
                pointerX: pointerNormalized.x,
                pointerY: pointerNormalized.y,
              });
              return (
                <MemoSheet
                  key={item.id}
                  item={item}
                  index={idx}
                  mode={mode}
                  placement={placement}
                  width={metrics.cardWidth}
                  height={metrics.cardHeight}
                  theme={theme}
                  isCompact={metrics.tier === 'compact-desktop'}
                  isHovered={hoveredSheet === idx}
                  staggerOpen={staggerOpen}
                  total={total}
                  prefersReducedMotion={prefersReducedMotion}
                  buttonRef={(el) => {
                    sheetRefs.current[idx] = el;
                  }}
                  onSelect={handleSelectProject}
                  onHoverStart={setHoveredSheet}
                  onHoverEnd={() => setHoveredSheet(null)}
                />
              );
            })}

            {/* Layer 3: Hinged Front Metallic Cover strictly in front of tucked/lower sheets */}
            <FolderFront
              mode={mode}
              width={metrics.folderWidth}
              height={metrics.folderHeight}
              pocketHeight={metrics.pocketHeight}
              title={title}
              subtitle={resolvedSubtitle}
              itemCount={total}
              isLight={isLight}
              prefersReducedMotion={prefersReducedMotion}
              folderButtonRef={folderButtonRef}
              onPrimaryAction={handleFolderPrimaryAction}
              onPointerMove={handleFolderPointerMove}
              onPointerLeave={handleFolderPointerLeave}
              sheenX={sheenX}
              sheenOpacity={sheenOpacity}
              pointerX={pointerNormalized.x}
              pointerY={pointerNormalized.y}
              canHover={canHover}
            />
          </div>

          {/* Focused Selected Project Hero Overlay inside the Stage */}
          <AnimatePresence mode="wait">
            {selectedIndex !== null && (
              <div
                className="absolute inset-x-0 top-2 sm:top-4 z-[95] px-2 flex justify-center pointer-events-none"
                style={{ perspective: '1200px' }}
              >
                <div className="w-full max-w-[900px] pointer-events-auto">
                  <FocusedProjectCard
                    key={activeItem.id}
                    item={activeItem}
                    index={selectedIndex}
                    total={total}
                    isLight={isLight}
                    prefersReducedMotion={prefersReducedMotion}
                    onPrev={() => stepSelected(-1)}
                    onNext={() => stepSelected(1)}
                    onBack={backToSpread}
                    onClose={closeFolder}
                    onNavigate={onProjectNavigate}
                    onInquiry={onInquiryClick}
                  />
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── MOBILE & TABLET DEDICATED TOUCH EXPERIENCE ── */}
      {isDeckViewport && (
        <div className="relative w-full flex flex-col items-center">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.div
                key="deck-closed"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center justify-end"
                style={{
                  minHeight: metrics.closedStageHeight,
                }}
              >
                <div
                  className="relative flex items-end justify-center"
                  style={{
                    width: metrics.folderWidth,
                    height: metrics.folderHeight + 14,
                  }}
                >
                  <FolderBack
                    mode="closed"
                    width={metrics.folderWidth}
                    height={metrics.folderHeight}
                    pocketHeight={metrics.pocketHeight}
                    prefersReducedMotion={prefersReducedMotion}
                    perspective={DECK_PERSPECTIVE}
                  />

                  {/* Symmetrical peek sheets strictly between back plate (1) and front cover (35) */}
                  {items.slice(0, TOTAL_PEEK_SHEETS).map((item, idx) => {
                    const mobileSheetW = Math.round(metrics.folderWidth * 0.58);
                    const mobileSheetH = Math.round(mobileSheetW * 1.08);
                    const slot = TOTAL_PEEK_SHEETS - 1 - idx; // 3 = front-right (01), 0 = rear-left (04)
                    const norm = (slot - (TOTAL_PEEK_SHEETS - 1) / 2) / ((TOTAL_PEEK_SHEETS - 1) / 2);
                    const scale = idx === 0 ? 0.98 : idx < 3 ? 0.955 : 0.93;
                    const peekPx = 42 + (1 - norm * norm) * 12;
                    const halfSpread = Math.min(
                      Math.round(metrics.folderWidth * 0.19),
                      Math.max(36, Math.round((metrics.width - mobileSheetW) / 2 - 22))
                    );
                    const mobilePlacement: SheetPlacement = {
                      x: norm * halfSpread,
                      y: -(metrics.pocketHeight + peekPx - mobileSheetH * scale),
                      z: 0,
                      rotateX: 0,
                      rotateY: 0,
                      rotateZ: norm * 8.5,
                      scale,
                      opacity: 1,
                      zIndex: LAYER_Z.peekBase + slot * 3,
                      isInteractive: false,
                    };
                    return (
                      <MemoSheet
                        key={item.id}
                        item={item}
                        index={idx}
                        mode="closed"
                        placement={mobilePlacement}
                        width={mobileSheetW}
                        height={mobileSheetH}
                        theme={theme}
                        isCompact
                        isHovered={false}
                        staggerOpen={false}
                        total={total}
                        perspective={DECK_PERSPECTIVE}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelect={handleSelectProject}
                        onHoverStart={() => {}}
                        onHoverEnd={() => {}}
                      />
                    );
                  })}

                  <FolderFront
                    mode="closed"
                    width={metrics.folderWidth}
                    height={metrics.folderHeight}
                    pocketHeight={metrics.pocketHeight}
                    title={title}
                    subtitle={resolvedSubtitle}
                    itemCount={total}
                    isLight={isLight}
                    prefersReducedMotion={prefersReducedMotion}
                    folderButtonRef={folderButtonRef}
                    onPrimaryAction={openFolder}
                    onPointerMove={handleFolderPointerMove}
                    onPointerLeave={handleFolderPointerLeave}
                    sheenX={sheenX}
                    sheenOpacity={sheenOpacity}
                    perspective={DECK_PERSPECTIVE}
                  />
                </div>
              </motion.div>
            ) : selectedIndex !== null ? (
              <motion.div
                key="deck-selected"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <FocusedProjectCard
                  item={activeItem}
                  index={selectedIndex}
                  total={total}
                  isLight={isLight}
                  prefersReducedMotion={prefersReducedMotion}
                  onPrev={() => stepSelected(-1)}
                  onNext={() => stepSelected(1)}
                  onBack={backToSpread}
                  onClose={closeFolder}
                  onNavigate={onProjectNavigate}
                  onInquiry={onInquiryClick}
                  isCompactViewport
                />
              </motion.div>
            ) : (
              <motion.div
                key="deck-open"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-full flex flex-col items-center"
              >
                {/* Touch-Friendly 3D Swipeable Stack (Tablet shows 5 fanned, Mobile shows focused + peeking sides) */}
                <div
                  onPointerDown={handleDeckPointerDown}
                  onPointerUp={handleDeckPointerUp}
                  onPointerCancel={() => {
                    swipeStartRef.current = null;
                  }}
                  role="region"
                  aria-roledescription="carousel"
                  aria-label={`All ${total} DuoKarma projects`}
                  className="relative w-full overflow-x-clip flex items-center justify-center touch-pan-y select-none"
                  style={{
                    height: metrics.cardHeight + 40,
                  }}
                >
                  {items.map((item, idx) => {
                    // Wrap distance shortest path around the 10-card deck (-5..+5)
                    let diff = idx - activeCarouselIndex;
                    if (diff > total / 2) diff -= total;
                    if (diff < -total / 2) diff += total;

                    const absDiff = Math.abs(diff);
                    const maxVisible = metrics.tier === 'tablet' ? 2 : 1;
                    const visible = absDiff <= maxVisible;
                    const stepX =
                      metrics.tier === 'tablet'
                        ? Math.round(Math.min(metrics.width * 0.24, 210))
                        : Math.round(Math.min(metrics.width * 0.62, metrics.cardWidth * 0.84));
                    const x = diff * stepX;
                    const y = absDiff * 14;
                    const rotateY = -diff * (metrics.tier === 'tablet' ? 14 : 18);
                    const rotateZ = diff * (metrics.tier === 'tablet' ? 4.5 : 4);
                    const scale = diff === 0 ? 1 : absDiff === 1 ? 0.88 : 0.78;
                    const opacity = !visible ? 0 : diff === 0 ? 1 : absDiff === 1 ? 0.64 : 0.36;

                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        tabIndex={diff === 0 ? 0 : -1}
                        aria-hidden={!visible}
                        aria-label={`${item.number} ${item.title} — ${item.category}. ${diff === 0 ? 'Tap to inspect project details.' : 'Tap to bring card forward.'}`}
                        onClick={() => {
                          if (diff === 0) handleSelectProject(idx);
                          else setActiveCarouselIndex(idx);
                        }}
                        initial={false}
                        animate={{
                          x,
                          y,
                          rotateY: prefersReducedMotion ? 0 : rotateY,
                          rotateZ: prefersReducedMotion ? 0 : rotateZ,
                          scale,
                          opacity,
                        }}
                        transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
                        style={{
                          width: metrics.cardWidth,
                          height: metrics.cardHeight,
                          zIndex: 40 - absDiff * 8,
                          transformPerspective: DECK_PERSPECTIVE,
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          pointerEvents: visible ? 'auto' : 'none',
                          willChange: 'transform, opacity',
                          backgroundColor: isLight ? '#FFFFFF' : '#13151B',
                          borderColor:
                            diff === 0
                              ? 'rgba(218, 186, 126, 0.72)'
                              : isLight
                                ? 'rgba(181,148,91,0.28)'
                                : 'rgba(200,169,110,0.24)',
                          boxShadow:
                            diff === 0
                              ? '0 30px 60px -18px rgba(0, 0, 0, 0.76), inset 0 1px 0 rgba(255, 245, 224, 0.18)'
                              : '0 18px 34px -16px rgba(0, 0, 0, 0.52)',
                        }}
                        className="absolute rounded-[16px] border overflow-hidden text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC8A2]"
                      >
                        <div
                          className="shrink-0 px-3 py-2 flex items-center justify-between gap-2 border-b"
                          style={{
                            backgroundColor: isLight ? '#F7F4ED' : '#0E1015',
                            borderColor: isLight ? 'rgba(181,148,91,0.2)' : 'rgba(255,255,255,0.08)',
                          }}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="text-[10.5px] font-medium tabular-nums tracking-[0.12em]"
                              style={{
                                color: isLight ? '#7A5F2E' : '#DFC8A2',
                                fontFamily: "'IBM Plex Mono', monospace",
                              }}
                            >
                              {item.number} / {String(total).padStart(2, '0')}
                            </span>
                          </div>
                          <span
                            className="text-[10px] truncate"
                            style={{ color: isLight ? '#6B665D' : '#9DA0AA' }}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="p-2.5 pb-0 shrink-0">
                          <div
                            className="w-full rounded-[9px] overflow-hidden border"
                            style={{
                              aspectRatio: '16 / 10',
                              borderColor: isLight ? 'rgba(17,17,19,0.08)' : 'rgba(255,255,255,0.09)',
                            }}
                          >
                            <SheetMedia item={item} eager={absDiff <= 1} />
                          </div>
                        </div>

                        <div className="flex-1 min-h-0 px-3 py-2.5 flex flex-col justify-between">
                          <div>
                            <h3
                              className="m-0 text-[18px] font-normal tracking-[-0.015em] leading-[1.15] truncate"
                              style={{
                                color: isLight ? '#141418' : '#FAF6EE',
                                fontFamily: "'Fraunces', serif",
                              }}
                            >
                              {item.title}
                            </h3>
                            <div
                              className="mt-0.5 text-[11px] font-medium truncate"
                              style={{ color: isLight ? '#7A5F2E' : '#CDB07A' }}
                            >
                              {item.category}
                            </div>
                            <p
                              className="m-0 mt-1.5 text-[12px] leading-[1.42] line-clamp-2"
                              style={{ color: isLight ? '#52504A' : '#A9ACB6' }}
                            >
                              {item.description}
                            </p>
                          </div>

                          <div className="pt-1.5 flex items-center justify-between gap-2 text-[11px] font-medium">
                            <span className="truncate" style={{ color: isLight ? '#6B665D' : '#8A8C96' }}>
                              {item.platform}
                            </span>
                            <span className="shrink-0 inline-flex items-center gap-1 text-[#C8A96E]">
                              Inspect <ArrowUpRight size={12} />
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Touch Controls & All-10 Project Selector Strip */}
                <div className="mt-3 w-full max-w-[440px] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => stepCarousel(-1)}
                    aria-label="Previous project"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                      borderColor: isLight ? 'rgba(17,17,19,0.14)' : 'rgba(255,255,255,0.14)',
                      color: isLight ? '#141418' : '#F5F2EA',
                    }}
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectProject(activeCarouselIndex)}
                    className="flex-1 min-h-[44px] px-4 rounded-full bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span className="truncate">Open {items[activeCarouselIndex]?.title}</span>
                    <ArrowUpRight size={14} className="shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => stepCarousel(1)}
                    aria-label="Next project"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: isLight ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                      borderColor: isLight ? 'rgba(17,17,19,0.14)' : 'rgba(255,255,255,0.14)',
                      color: isLight ? '#141418' : '#F5F2EA',
                    }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                {/* Docked Mini Open Archive Folder Control */}
                <div
                  className="mt-6 relative flex justify-center overflow-hidden"
                  style={{ height: 112, perspective: '1000px' }}
                >
                  <button
                    type="button"
                    onClick={closeFolder}
                    aria-label="Close Selected Work archive folder"
                    className="relative w-[240px] h-[102px] rounded-t-[18px] border border-b-0 flex flex-col justify-end px-4 pb-3.5 text-left cursor-pointer"
                    style={{
                      background:
                        'radial-gradient(92% 52% at 50% -10%, rgba(226, 201, 149, 0.30) 0%, rgba(200, 169, 110, 0.12) 48%, transparent 78%), radial-gradient(88% 82% at 90% 10%, rgba(23, 38, 59, 0.72) 0%, transparent 72%), linear-gradient(180deg, #132136 0%, #0A1220 52%, #080B12 100%)',
                      borderColor: 'rgba(226, 201, 149, 0.34)',
                      boxShadow: 'inset 0 1px 0 rgba(226, 201, 149, 0.45), 0 -10px 28px rgba(4, 8, 16, 0.56)',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[6px] bottom-0 rounded-t-[12px] border border-b-0 border-dashed border-[#E2C995]/25"
                    />
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-medium text-[#F5F7FB]" style={{ fontFamily: "'Fraunces', serif" }}>
                          {title}
                        </div>
                        <div className="text-[10.5px] text-[#D4D9E1]/75">
                          Swipe to browse · {total}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#E2C995] border-b border-[#E2C995]/60 pb-0.5">
                        Close
                      </span>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
