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
  summary?: string;
  cardMeta?: string;
  engineered?: string;
  features?: string[];
  stack?: string[];
  accentColor: string;
  bg?: string;
  surface?: string;
  lightText?: boolean;
  tabSurface?: string;
  tabTextColor?: string;
  tabMetaColor?: string;
  image?: string;
  imageAlt: string;
  imagePosition?: 'top' | 'center';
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
  alignClosed?: 'center' | 'right';
  showPedestal?: boolean;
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

function computeCardHeight(cardWidth: number, isCompact: boolean): number {
  const screenshotHeight = Math.round((cardWidth * 2) / 3); // natural 3:2 framing
  const textArea = isCompact ? 94 : 104;
  return screenshotHeight + textArea;
}

function computeStageMetrics(containerWidth: number): StageMetrics {
  const w = Math.max(300, Math.round(containerWidth));

  if (w < 700) {
    const folderWidth = Math.min(332, Math.max(256, w - 28));
    const folderHeight = Math.round(folderWidth * 0.74);
    const pocketHeight = Math.round(folderHeight * 0.81);
    const cardWidth = Math.min(344, Math.max(256, w - 40));
    const screenshotH = Math.round((cardWidth * 2) / 3);
    const cardHeight = screenshotH + 128;
    return {
      width: w,
      tier: 'mobile',
      cardWidth,
      cardHeight,
      folderWidth,
      folderHeight,
      pocketHeight,
      closedStageHeight: folderHeight + 116,
      openStageHeight: cardHeight + 236,
      selectedStageHeight: Math.max(540, cardHeight + 210),
    };
  }

  if (w < 1060) {
    const folderWidth = 356;
    const folderHeight = 262;
    const pocketHeight = 212;
    const cardWidth = 288;
    const screenshotH = Math.round((cardWidth * 2) / 3);
    const cardHeight = screenshotH + 128;
    return {
      width: w,
      tier: 'tablet',
      cardWidth,
      cardHeight,
      folderWidth,
      folderHeight,
      pocketHeight,
      closedStageHeight: 416,
      openStageHeight: 620,
      selectedStageHeight: 600,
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
 * Honest editorial typographic plate used strictly for private/desktop projects
 * that do not have an uploaded screenshot — avoids fabricated UI mockups,
 * fake charts, or placeholder barcodes.
 */
function resolveCardPalette(item: MemoFolderItem, theme: 'dark' | 'light') {
  const isLightTheme = theme === 'light';
  const surface = item.surface ?? (isLightTheme ? '#FFFFFF' : '#181512');
  const lightText = item.lightText ?? !isLightTheme;
  return {
    surface,
    lightText,
    tabSurface: item.tabSurface ?? surface,
    tabTextColor: item.tabTextColor ?? (lightText ? '#F5F4F0' : '#1C1A17'),
    tabMetaColor:
      item.tabMetaColor ??
      (lightText ? 'rgba(245, 244, 240, 0.58)' : 'rgba(28, 26, 23, 0.56)'),
    title: lightText ? '#F5F4F0' : '#1C1A17',
    body: lightText ? 'rgba(240, 236, 228, 0.74)' : 'rgba(28, 26, 23, 0.70)',
    meta: lightText ? 'rgba(200, 191, 168, 0.68)' : 'rgba(28, 26, 23, 0.56)',
    border: lightText
      ? 'rgba(200, 169, 110, 0.32)'
      : 'rgba(200, 169, 110, 0.42)',
    hoverBorder: 'rgba(200, 169, 110, 0.62)',
    hairline: lightText
      ? 'rgba(200, 169, 110, 0.14)'
      : 'rgba(28, 26, 23, 0.10)',
  };
}

export function ProjectSpecPlate({
  item,
  compact = false,
}: {
  item: MemoFolderItem;
  compact?: boolean;
}) {
  const palette = resolveCardPalette(item, 'dark');
  const note =
    item.id === 'duokarma-gymos'
      ? 'Desktop application'
      : 'Private deployment';
  const plateHeading =
    item.specKind === 'pos-barcode'
      ? 'POS & Barcode'
      : item.specKind === 'gymos'
        ? 'Offline Gym OS'
        : 'Salon Portal';

  return (
    <div
      className={cn(
        'w-full h-full flex flex-col justify-between select-none overflow-hidden',
        compact ? 'p-3' : 'p-4'
      )}
      style={{
        backgroundColor: palette.lightText ? 'rgba(255, 255, 255, 0.03)' : 'rgba(17, 19, 24, 0.035)',
        borderBottom: `1px solid ${palette.hairline}`,
      }}
    >
      <div
        className={cn('leading-snug truncate', compact ? 'text-[9.5px]' : 'text-[10.5px]')}
        style={{ color: palette.meta }}
      >
        {note}
      </div>

      <div className="my-auto py-1">
        <div
          className={cn(
            'font-normal tracking-[-0.02em] leading-[1.08]',
            compact ? 'text-[15.5px]' : 'text-[19px]'
          )}
          style={{
            color: palette.title,
            fontFamily: "'Fraunces', serif",
          }}
        >
          {plateHeading}
        </div>
        <div
          className={cn('mt-1 truncate', compact ? 'text-[9.5px]' : 'text-[10.5px]')}
          style={{ color: palette.body }}
        >
          {item.sector || item.platform}
        </div>
      </div>

      <div
        className={cn('truncate', compact ? 'text-[9px]' : 'text-[10px]')}
        style={{ color: palette.meta }}
      >
        {item.platform}
      </div>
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
  const palette = resolveCardPalette(item, 'dark');

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ backgroundColor: palette.surface }}
    >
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
            'w-full h-full object-cover transition-opacity duration-300 ease-out',
            item.imagePosition === 'center' ? 'object-center' : 'object-top',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      ) : (
        <ProjectSpecPlate item={item} compact={compact} />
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
  const palette = resolveCardPalette(item, theme);
  const summaryText = item.summary ?? item.description;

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

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      tabIndex={placement.isInteractive ? 0 : -1}
      aria-hidden={!placement.isInteractive}
      aria-label={`${item.number} ${item.title} — ${item.category}. Select to inspect project.`}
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
        backgroundColor: palette.surface,
        borderColor: isHovered ? palette.hoverBorder : palette.border,
        boxShadow: isHovered
          ? '0 28px 54px -18px rgba(6, 4, 3, 0.78), 0 6px 16px rgba(6, 4, 3, 0.42)'
          : isSelectedMode
            ? '0 14px 32px -14px rgba(6, 4, 3, 0.56)'
            : isCompact
              ? '0 14px 28px -16px rgba(6, 4, 3, 0.65)'
              : mode === 'hover'
                ? '0 24px 44px -18px rgba(6, 4, 3, 0.74), 0 4px 12px rgba(6, 4, 3, 0.36)'
                : '0 18px 36px -18px rgba(6, 4, 3, 0.68), 0 2px 8px rgba(6, 4, 3, 0.32)',
      }}
      className={cn(
        'group absolute left-1/2 bottom-0 rounded-[12px] border overflow-hidden text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96E] focus-visible:ring-offset-2',
        isLight ? 'focus-visible:ring-offset-[#F5F3EE]' : 'focus-visible:ring-offset-[#0B0908]'
      )}
    >
      {/* Minimal peek edge caption shown only while fanned inside the folder */}
      {isPeek && (
        <div
          className={cn(
            'shrink-0 flex items-center justify-between gap-2',
            isCompact ? 'px-2.5 py-1.5' : 'px-3 py-1.5'
          )}
          style={{
            backgroundColor: palette.tabSurface,
            borderBottom: `1px solid ${palette.hairline}`,
          }}
        >
          <span
            className={cn(
              'truncate font-medium tracking-[0.04em]',
              isCompact ? 'text-[9.5px]' : 'text-[10.5px]'
            )}
            style={{ color: palette.tabTextColor }}
          >
            <span
              className="tabular-nums mr-1.5 font-normal"
              style={{ color: palette.tabMetaColor }}
            >
              {item.number}
            </span>
            {item.title}
          </span>
        </div>
      )}

      {/* Authentic Product Screenshot / Honest Editorial Plate */}
      <div
        className="relative w-full shrink-0 overflow-hidden"
        style={{
          aspectRatio: '3 / 2',
          borderBottom: !isPeek && item.image ? `1px solid ${palette.hairline}` : undefined,
        }}
      >
        <SheetMedia item={item} eager={index < TOTAL_PEEK_SHEETS} compact={isCompact} />
      </div>

      {/* Simplified Editorial Metadata */}
      {!isPeek && (
        <div
          className={cn(
            'flex-1 min-h-0 flex flex-col justify-between',
            isCompact ? 'px-2.5 py-2' : 'px-3 py-2.5'
          )}
        >
          <div className="min-w-0">
            <h3
              className={cn(
                'm-0 font-medium tracking-[-0.02em] leading-[1.18] truncate',
                isCompact ? 'text-[13px]' : 'text-[14.5px]'
              )}
              style={{ color: palette.title }}
            >
              {item.title}
            </h3>

            <p
              className={cn(
                'm-0 mt-1 leading-[1.38] line-clamp-2',
                isCompact ? 'text-[10px]' : 'text-[11px]'
              )}
              style={{ color: palette.body }}
            >
              {summaryText}
            </p>
          </div>

          <div
            className={cn(
              'mt-1.5 truncate',
              isCompact ? 'text-[9.5px]' : 'text-[10px]'
            )}
            style={{ color: palette.meta }}
          >
            {item.cardMeta ?? item.category}
          </div>
        </div>
      )}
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
      {/* Elliptical ground contact shadow reacting to lift & opening (gradient-only for 60/120fps on mobile) */}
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
        className="pointer-events-none absolute -bottom-6 left-[-4%] h-16 w-[108%] rounded-[50%]"
        style={{
          willChange: 'transform, opacity',
          background: isHover
            ? 'radial-gradient(ellipse at center, rgba(6, 4, 3, 0.88) 0%, rgba(18, 14, 10, 0.42) 45%, transparent 72%)'
            : 'radial-gradient(ellipse at center, rgba(6, 4, 3, 0.82) 0%, rgba(12, 10, 8, 0.34) 48%, transparent 72%)',
        }}
      />

      {/* Asymmetric Rounded Back Plate (Warm Espresso Bronze → Obsidian) strictly BEHIND all sheets */}
      <svg
        viewBox="0 0 290 214"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        style={
          canHover
            ? { filter: 'drop-shadow(0 24px 48px rgba(6, 4, 3, 0.72))' }
            : undefined
        }
      >
        <defs>
          <linearGradient id="dk-folder-back" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26211B" />
            <stop offset="46%" stopColor="#171310" />
            <stop offset="100%" stopColor="#0D0B09" />
          </linearGradient>
          <linearGradient id="dk-folder-rim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8A96E" stopOpacity="0.46" />
            <stop offset="50%" stopColor="#E6D2AF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#C8A96E" stopOpacity="0.40" />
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
            'linear-gradient(180deg, rgba(6, 4, 3, 0.82) 0%, rgba(12, 10, 8, 0.30) 60%, transparent 100%)',
        }}
      />

      {/* Subtle stacked paper-edge thickness cues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[10%] flex flex-col gap-[2px] opacity-65"
        style={{ bottom: pocketHeight - 2 }}
      >
        <span className="h-[1px] w-[96%] mx-auto bg-[#E6D2AF]/32 rounded-full" />
        <span className="h-[1px] w-[98%] mx-auto bg-[#C8A96E]/28 rounded-full" />
        <span className="h-[1px] w-full bg-[#C8A96E]/18 rounded-full" />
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
          backgroundColor: '#120F0C',
          border: '1px solid rgba(200, 169, 110, 0.55)',
          boxShadow: isHover
            ? 'inset 0 1px 0 rgba(230, 210, 175, 0.34), inset 0 -1px 0 rgba(6, 4, 3, 0.65), 0 -14px 30px -10px rgba(6, 4, 3, 0.82), 0 28px 60px -14px rgba(0, 0, 0, 0.85), 0 8px 20px -6px rgba(6, 4, 3, 0.65)'
            : 'inset 0 1px 0 rgba(230, 210, 175, 0.24), inset 0 -1px 0 rgba(6, 4, 3, 0.55), 0 -10px 24px -10px rgba(6, 4, 3, 0.72), 0 22px 48px -14px rgba(0, 0, 0, 0.78), 0 6px 16px -6px rgba(6, 4, 3, 0.56)',
        }}
        className={cn(
          'pointer-events-auto absolute inset-x-0 bottom-0 w-full rounded-[20px] overflow-hidden cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96E] focus-visible:ring-offset-4',
          isLight ? 'focus-visible:ring-offset-[#F5F3EE]' : 'focus-visible:ring-offset-[#0B0908]'
        )}
      >
        {/* Anodized Dark Bronze-Charcoal Brushed Metallic Surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: [
              'radial-gradient(88% 52% at 50% -10%, rgba(200, 169, 110, 0.14) 0%, rgba(200, 169, 110, 0.04) 46%, transparent 74%)',
              'linear-gradient(155deg, #1C1916 0%, #15120F 48%, #0F0D0B 100%)',
            ].join(', '),
          }}
        />

        {/* Subtle brushed anodized horizontal satin lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(230, 210, 175, 0.025) 0px, rgba(230, 210, 175, 0.025) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* Ultra-fine matte metallic grain (desktop/fine-pointer only to avoid feTurbulence+mix-blend repaint lag on mobile 3D transforms) */}
        {canHover && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay"
            style={{
              backgroundImage: GRAIN_TEXTURE,
              backgroundRepeat: 'repeat',
              backgroundSize: '180px 180px',
            }}
          />
        )}

        {/* Crisp upper chamfer sheen & grounded dark lower edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(230, 210, 175, 0.08) 0%, transparent 28%, transparent 62%, rgba(6, 4, 3, 0.36) 100%)',
          }}
        />

        {/* Pointer-responsive brushed satin antique-brass light sweep (original motion unchanged) */}
        {!prefersReducedMotion && canHover && (
          <motion.div
            aria-hidden="true"
            style={{
              x: sheenX,
              opacity: sheenOpacity,
              background:
                'linear-gradient(112deg, transparent 20%, rgba(230, 210, 175, 0.12) 40%, rgba(200, 169, 110, 0.30) 50%, rgba(230, 210, 175, 0.10) 60%, transparent 80%)',
            }}
            className="pointer-events-none absolute inset-0 w-[160%] -left-[30%]"
          />
        )}

        {/* Duokarma Geometric Monogram Emblem in Muted Champagne Brass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] right-[20px] flex items-center justify-center opacity-95"
          style={
            canHover
              ? { filter: 'drop-shadow(0 1px 0 rgba(6, 4, 3, 0.72))' }
              : undefined
          }
        >
          <DkMonogram
            fill="#C8A96E"
            className="w-[34px] h-[29px] sm:w-[38px] sm:h-[32px]"
          />
        </div>

        {/* Cover Typography — Crisp Warm Ivory Serif + Warm Sand Subtitle */}
        <div className="absolute inset-x-[22px] bottom-[20px] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div
              className="text-[24px] sm:text-[26px] font-medium tracking-[-0.022em] leading-[1.06] text-[#F5F4F0]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {title}
            </div>
            <div className="mt-1 text-[12.5px] sm:text-[13.5px] font-normal text-[#C8BFA8]/82 truncate">
              {subtitle}
            </div>
          </div>

          <span
            className="shrink-0 inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-medium text-[#C8A96E] whitespace-nowrap pb-0.5 border-b border-transparent transition-colors"
            style={{
              borderBottomColor: isOpen || isSelected ? 'rgba(200, 169, 110, 0.65)' : 'transparent',
            }}
          >
            <span>{statusLabel}</span>
            {!isOpen && !isSelected && (
              <ArrowUpRight size={13} className="text-[#C8A96E]" aria-hidden="true" />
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
        borderColor: isLight ? 'rgba(17, 19, 24, 0.14)' : 'rgba(255, 255, 255, 0.14)',
        boxShadow: isLight
          ? '0 32px 72px -24px rgba(17, 17, 22, 0.24)'
          : '0 40px 90px -24px rgba(0, 0, 0, 0.78)',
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
          borderColor: isLight ? 'rgba(17,19,24,0.08)' : 'rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="text-[11px] font-medium tabular-nums"
              style={{
                color: isLight ? '#52504A' : '#A9ACB6',
              }}
            >
              {item.number} / {String(total).padStart(2, '0')}
            </span>
            <span
              className="text-[11px] truncate"
              style={{ color: isLight ? '#6B665D' : '#858994' }}
            >
              · {item.platform}
            </span>
          </div>

          <span
            className="shrink-0 text-[11px] font-medium whitespace-nowrap"
            style={{
              color: isLight ? '#52504A' : '#C6C8CF',
            }}
          >
            {item.status}
          </span>
        </div>

        <div
          className="relative w-full overflow-hidden rounded-[10px] border"
          style={{
            aspectRatio: item.id === 'evan-e-hakimi' ? '16 / 9' : '3 / 2',
            borderColor: isLight ? 'rgba(17,17,19,0.09)' : 'rgba(255,255,255,0.09)',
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
        </div>

        {/* Action Footer */}
        <div
          className="pt-4 border-t flex flex-col gap-2.5"
          style={{ borderColor: isLight ? 'rgba(181,148,91,0.2)' : 'rgba(255,255,255,0.08)' }}
        >
          <div className="flex items-center gap-2">
            {destination ? (
              isInternalRoute ? (
                <Link
                  to={destination}
                  onClick={() => onNavigate?.(item, destination)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-[12.5px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors whitespace-nowrap"
                >
                  <span>Open Live Showcase</span>
                  <ArrowUpRight size={14} />
                </Link>
              ) : (
                <a
                  href={destination}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNavigate?.(item, destination)}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-[12.5px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors whitespace-nowrap"
                >
                  <span>Visit Project</span>
                  <ArrowUpRight size={14} />
                </a>
              )
            ) : (
              <button
                type="button"
                onClick={() => onInquiry?.(item)}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full text-[12.5px] font-semibold bg-[#C8A96E] hover:bg-[#D8BC84] text-[#111318] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Request Walkthrough</span>
                <ArrowUpRight size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full text-[12px] font-medium border cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: isLight ? 'transparent' : 'rgba(255,255,255,0.04)',
                borderColor: isLight ? 'rgba(17,17,19,0.16)' : 'rgba(255,255,255,0.14)',
                color: isLight ? '#141418' : '#ECEAE4',
              }}
            >
              <ArrowLeft size={13} />
              <span>All {total}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close archive folder"
              className="inline-flex items-center justify-center h-10 px-2.5 rounded-full text-[12px] font-medium cursor-pointer transition-colors whitespace-nowrap"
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

/**
 * Sleek dark circular metallic pedestal ring with a razor-thin warm brass rim
 * highlight and soft grounded drop shadow beneath the closed/fanned deck.
 */
function FolderPedestal({
  width,
  isHover,
  isOpen,
  prefersReducedMotion,
}: {
  width: number;
  isHover: boolean;
  isOpen: boolean;
  prefersReducedMotion: boolean | null;
}) {
  const ringW = Math.round(width * 1.48);
  const ringH = Math.round(ringW * 0.22);

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{
        opacity: isOpen ? 0 : isHover ? 1 : 0.94,
        scale: isOpen ? 0.88 : isHover ? 1.03 : 1,
      }}
      transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 select-none"
      style={{
        bottom: -Math.round(ringH * 0.32),
        width: ringW,
        height: ringH,
        zIndex: 0,
      }}
    >
      {/* Broad soft floor shadow beneath the pedestal */}
      <div
        className="absolute inset-x-[6%] bottom-[-18%] h-[78%] rounded-[50%] blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.92) 0%, rgba(10, 7, 5, 0.56) 52%, transparent 80%)',
        }}
      />

      {/* Outer dark obsidian metallic disc base with bright champagne-brass rim */}
      <div
        className="absolute inset-0 rounded-[50%]"
        style={{
          background:
            'radial-gradient(74% 62% at 50% 42%, #18151A 0%, #0B0A0D 58%, #050406 100%)',
          border: '1px solid rgba(235, 204, 148, 0.56)',
          boxShadow:
            'inset 0 1px 0 rgba(246, 223, 176, 0.42), inset 0 -10px 24px rgba(0, 0, 0, 0.9), 0 18px 46px -10px rgba(0, 0, 0, 0.96), 0 0 36px -12px rgba(214, 178, 118, 0.24)',
        }}
      />

      {/* Razor-thin warm antique-brass inner rim ring */}
      <div
        className="absolute inset-x-[4%] inset-y-[9%] rounded-[50%]"
        style={{
          border: '1px solid rgba(223, 192, 142, 0.24)',
          background:
            'radial-gradient(64% 52% at 50% 48%, rgba(223, 192, 142, 0.08) 0%, rgba(124, 82, 184, 0.03) 55%, transparent 80%)',
        }}
      />

      {/* Crisp champagne-brass specular highlight on the front lip */}
      <div
        className="absolute left-[14%] right-[14%] bottom-0 h-[2px] rounded-full opacity-90"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(246, 223, 176, 0.85) 50%, transparent 100%)',
        }}
      />
    </motion.div>
  );
}

export function MemoFolder({
  items,
  title = 'Selected Work',
  subtitle,
  theme = 'dark',
  className,
  alignClosed = 'center',
  showPedestal = false,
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
  const [isFanned, setIsFanned] = useState(false);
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
  const isSplitDeck = alignClosed === 'right' && metrics.tier === 'tablet' && metrics.width >= 900;
  const desktopClosedOffsetX =
    alignClosed === 'right' && isDesktopSpread
      ? Math.round(Math.min(metrics.width, 1380) * 0.215)
      : isSplitDeck
        ? Math.round(metrics.width * 0.205)
        : 0;

  const mode: MemoFolderMode =
    selectedIndex !== null
      ? 'selected'
      : isOpen
        ? 'open'
        : isFanned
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
    setIsFanned(false);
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
    setIsFanned(false);
    rawSheenOpacity.set(0);
    setPointerNormalized({ x: 0, y: 0 });
    window.requestAnimationFrame(() => {
      folderButtonRef.current?.focus({ preventScroll: true });
    });
  }, [rawSheenOpacity]);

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
    } else if ((!canHover || isDeckViewport) && !isFanned) {
      // First tap on touch/mobile fans out the 3D peek deck
      setIsFanned(true);
      rawSheenX.set(0);
      rawSheenOpacity.set(0.85);
    } else {
      // Second tap (or desktop click) opens the full card reveal
      openFolder();
    }
  }, [selectedIndex, isOpen, canHover, isDeckViewport, isFanned, backToSpread, closeFolder, openFolder, rawSheenX, rawSheenOpacity]);

  const handlePeekCardTap = useCallback(
    (idx: number) => {
      setActiveCarouselIndex(idx);
      setIsFanned(false);
      setIsOpen(true);
      setSelectedIndex(idx);
      setHoveredSheet(null);
      rawSheenOpacity.set(0);
    },
    [rawSheenOpacity]
  );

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
    if (!isOpen && selectedIndex === null && !isFanned) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedIndex !== null) {
          backToSpread();
        } else if (isOpen) {
          closeFolder();
        } else if (isFanned) {
          setIsFanned(false);
          rawSheenOpacity.set(0);
        }
      } else if (e.key === 'ArrowRight') {
        if (selectedIndex !== null) stepSelected(1);
        else if (isDeckViewport && isOpen) stepCarousel(1);
      } else if (e.key === 'ArrowLeft') {
        if (selectedIndex !== null) stepSelected(-1);
        else if (isDeckViewport && isOpen) stepCarousel(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isFanned, selectedIndex, isDeckViewport, backToSpread, closeFolder, stepSelected, stepCarousel, rawSheenOpacity]);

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
            {items.map((item, idx) => {
              const palette = resolveCardPalette(item, theme);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProject(idx)}
                  className="rounded-[12px] border overflow-hidden text-left flex flex-col cursor-pointer transition-colors"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                >
                  <div
                    className="w-full shrink-0 overflow-hidden"
                    style={{
                      aspectRatio: '3 / 2',
                      borderBottom: item.image ? `1px solid ${palette.hairline}` : undefined,
                    }}
                  >
                    <SheetMedia item={item} eager={idx < 4} />
                  </div>
                  <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
                    <div>
                      <h3
                        className="m-0 text-[15px] font-medium tracking-[-0.02em] truncate"
                        style={{ color: palette.title }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="m-0 mt-1 text-[11.5px] leading-[1.4] line-clamp-2"
                        style={{ color: palette.body }}
                      >
                        {item.summary ?? item.description}
                      </p>
                    </div>
                    <div
                      className="truncate text-[10.5px]"
                      style={{ color: palette.meta }}
                    >
                      {item.cardMeta ?? item.category}
                    </div>
                  </div>
                </button>
              );
            })}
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
          {/* Shared flat stacking context: Pedestal (0) < FolderBack (1) < Sheets (6..28 / 75) < FolderFront (35) */}
          <motion.div
            initial={false}
            animate={{ x: mode === 'closed' || mode === 'hover' ? desktopClosedOffsetX : 0 }}
            transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
            onMouseEnter={() => {
              if (!isOpen && canHover) {
                setIsFanned(true);
                rawSheenX.set(0);
                rawSheenOpacity.set(0.85);
              }
            }}
            onMouseLeave={() => {
              if (!isOpen && canHover) {
                setIsFanned(false);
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
            {/* Layer 0: Sleek dark circular metallic pedestal ring with brass rim */}
            {showPedestal && (
              <FolderPedestal
                width={metrics.folderWidth}
                isHover={mode === 'hover'}
                isOpen={isOpen || selectedIndex !== null}
                prefersReducedMotion={prefersReducedMotion}
              />
            )}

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
          </motion.div>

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
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center justify-end w-full"
                style={{
                  minHeight: metrics.closedStageHeight + (metrics.tier === 'mobile' ? 76 : 92),
                }}
              >
                <motion.div
                  initial={false}
                  animate={{ x: isSplitDeck ? desktopClosedOffsetX : 0 }}
                  transition={prefersReducedMotion ? REDUCED_TRANSITION : FOLDER_SPRING}
                  className="relative flex items-end justify-center"
                  style={{
                    width: metrics.folderWidth,
                    height: metrics.folderHeight + 14,
                  }}
                  onMouseEnter={() => {
                    if (!isOpen && canHover) {
                      setIsFanned(true);
                      rawSheenX.set(0);
                      rawSheenOpacity.set(0.85);
                    }
                  }}
                  onMouseLeave={() => {
                    if (!isOpen && canHover) {
                      setIsFanned(false);
                      rawSheenOpacity.set(0);
                      setPointerNormalized({ x: 0, y: 0 });
                    }
                  }}
                >
                  {showPedestal && (
                    <FolderPedestal
                      width={metrics.folderWidth}
                      isHover={isFanned}
                      isOpen={isOpen}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  )}
                  <FolderBack
                    mode={isFanned ? 'hover' : 'closed'}
                    width={metrics.folderWidth}
                    height={metrics.folderHeight}
                    pocketHeight={metrics.pocketHeight}
                    prefersReducedMotion={prefersReducedMotion}
                    perspective={DECK_PERSPECTIVE}
                  />

                  {/* Symmetrical peek sheets strictly between back plate (1) and front cover (35) */}
                  {items.slice(0, TOTAL_PEEK_SHEETS).map((item, idx) => {
                    const mobileSheetW = Math.round(metrics.folderWidth * 0.54);
                    const mobileSheetH = Math.round(mobileSheetW * 1.08);
                    const slot = TOTAL_PEEK_SHEETS - 1 - idx; // 3 = front-right (01), 0 = rear-left (04)
                    const norm = (slot - (TOTAL_PEEK_SHEETS - 1) / 2) / ((TOTAL_PEEK_SHEETS - 1) / 2);
                    const scale = isFanned
                      ? idx === 0
                        ? 1.0
                        : 0.96
                      : idx === 0
                        ? 0.98
                        : idx < 3
                          ? 0.955
                          : 0.93;
                    const peekPx = isFanned
                      ? (metrics.tier === 'mobile' ? 112 : 132) + (1 - norm * norm) * 20
                      : 44 + (1 - norm * norm) * 12;
                    const maxAngle = isFanned ? 13.5 : 8.5;
                    const maxSafeHalf = Math.max(
                      28,
                      Math.round((metrics.width - mobileSheetW * scale) / 2 - 28)
                    );
                    const targetSpread = isFanned
                      ? Math.round(metrics.folderWidth * 0.25)
                      : Math.round(metrics.folderWidth * 0.175);
                    const halfSpread = Math.min(targetSpread, maxSafeHalf);
                    const mobilePlacement: SheetPlacement = {
                      x: norm * halfSpread,
                      y: -(metrics.pocketHeight + peekPx - mobileSheetH * scale),
                      z: 0,
                      rotateX: 0,
                      rotateY: 0,
                      rotateZ: norm * maxAngle,
                      scale,
                      opacity: 1,
                      zIndex: LAYER_Z.peekBase + slot * 3,
                      isInteractive: isFanned,
                    };
                    return (
                      <MemoSheet
                        key={item.id}
                        item={item}
                        index={idx}
                        mode={isFanned ? 'hover' : 'closed'}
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
                        onSelect={handlePeekCardTap}
                        onHoverStart={() => {}}
                        onHoverEnd={() => {}}
                      />
                    );
                  })}

                  <FolderFront
                    mode={isFanned ? 'hover' : 'closed'}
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
                    perspective={DECK_PERSPECTIVE}
                  />
                </motion.div>

                {/* Subtle static tap hint for touch devices */}
                <p
                  className="m-0 mt-10 text-[11px] uppercase tracking-[0.18em] text-center select-none"
                  style={{
                    color: 'rgba(200, 169, 110, 0.72)',
                    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                    transform: isSplitDeck ? `translateX(${desktopClosedOffsetX}px)` : undefined,
                  }}
                >
                  {isFanned ? 'Tap a card or deck to open' : 'Tap to fan • Tap again to open'}
                </p>
              </motion.div>
            ) : selectedIndex !== null ? (
              <motion.div
                key="deck-selected"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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

                    const palette = resolveCardPalette(item, theme);
                    const summaryText = item.summary ?? item.description;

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
                          backgroundColor: palette.surface,
                          borderColor: diff === 0 ? palette.hoverBorder : palette.border,
                          boxShadow:
                            diff === 0
                              ? '0 26px 52px -18px rgba(0, 0, 0, 0.72)'
                              : '0 16px 32px -16px rgba(0, 0, 0, 0.48)',
                        }}
                        className="absolute rounded-[14px] border overflow-hidden text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC8A2]"
                      >
                        <div
                          className="w-full shrink-0 overflow-hidden"
                          style={{
                            aspectRatio: '3 / 2',
                            borderBottom: item.image ? `1px solid ${palette.hairline}` : undefined,
                          }}
                        >
                          <SheetMedia item={item} eager={absDiff <= 1} />
                        </div>

                        <div className="flex-1 min-h-0 px-3.5 py-3 flex flex-col justify-between">
                          <div>
                            <h3
                              className="m-0 text-[17px] font-medium tracking-[-0.02em] leading-[1.18] truncate"
                              style={{ color: palette.title }}
                            >
                              {item.title}
                            </h3>
                            <p
                              className="m-0 mt-1 text-[12px] leading-[1.42] line-clamp-2"
                              style={{ color: palette.body }}
                            >
                              {summaryText}
                            </p>
                          </div>

                          <div
                            className="pt-1.5 truncate text-[11px]"
                            style={{ color: palette.meta }}
                          >
                            {item.cardMeta ?? item.category}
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
                <div className="mt-6 relative flex justify-center w-full">
                  <button
                    type="button"
                    onClick={closeFolder}
                    aria-label="Close Selected Work archive folder"
                    className="relative w-full max-w-[260px] rounded-[18px] border px-4 py-3.5 text-left cursor-pointer transition-colors"
                    style={{
                      background:
                        'radial-gradient(92% 52% at 50% -10%, rgba(200, 169, 110, 0.14) 0%, transparent 72%), linear-gradient(155deg, #1C1916 0%, #14110E 54%, #0F0D0B 100%)',
                      borderColor: 'rgba(200, 169, 110, 0.48)',
                      boxShadow:
                        'inset 0 1px 0 rgba(230, 210, 175, 0.24), inset 0 -1px 0 rgba(6, 4, 3, 0.55), 0 18px 36px -14px rgba(0, 0, 0, 0.72)',
                    }}
                  >
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-medium text-[#F5F4F0]" style={{ fontFamily: "'Fraunces', serif" }}>
                          {title}
                        </div>
                        <div className="text-[10.5px] text-[#C8BFA8]/80">
                          Swipe to browse • {total}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#C8A96E] border-b border-[#C8A96E]/60 pb-0.5">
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
