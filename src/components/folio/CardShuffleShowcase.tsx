import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';

const TOTAL = FOLIO_PROJECTS.length;

// Scoped glass material styles with graceful @supports fallback for backdrop-filter
const GLASS_STYLES = `
.dk-glass-card {
  position: absolute;
  inset: 0;
  margin: auto;
  border-radius: 24px;
  background: linear-gradient(145deg, rgba(20, 32, 52, 0.88) 0%, rgba(11, 19, 34, 0.92) 100%);
  border: 1px solid rgba(220, 230, 245, 0.18);
  box-shadow:
    0 24px 70px rgba(0, 0, 0, 0.34),
    0 8px 24px rgba(0, 0, 0, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 -1px 0 rgba(200, 169, 110, 0.14);
}

.dk-glass-card--stack {
  background: linear-gradient(145deg, rgba(24, 38, 62, 0.72) 0%, rgba(12, 20, 36, 0.80) 100%);
  border-color: rgba(220, 230, 245, 0.14);
  box-shadow:
    0 20px 56px rgba(0, 0, 0, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
}

.dk-glass-panel {
  background: rgba(12, 20, 36, 0.32);
  border: 1px solid rgba(220, 230, 245, 0.12);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.dk-glass-btn {
  background: rgba(19, 29, 47, 0.62);
  border: 1px solid rgba(220, 230, 245, 0.18);
  box-shadow:
    0 6px 18px rgba(0, 0, 0, 0.26),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
}

.dk-glass-btn:hover {
  background: rgba(27, 41, 60, 0.72);
  border-color: rgba(200, 169, 110, 0.55);
}

@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .dk-glass-card--front {
    background: linear-gradient(
      148deg,
      rgba(34, 52, 82, 0.36) 0%,
      rgba(19, 29, 47, 0.28) 46%,
      rgba(12, 20, 35, 0.38) 100%
    );
    -webkit-backdrop-filter: blur(22px) saturate(150%);
    backdrop-filter: blur(22px) saturate(150%);
    border: 1px solid rgba(220, 230, 245, 0.22);
    box-shadow:
      0 30px 80px -12px rgba(2, 6, 14, 0.50),
      0 10px 28px -8px rgba(2, 6, 14, 0.32),
      inset 0 1px 0 rgba(255, 255, 255, 0.28),
      inset 1px 0 0 rgba(255, 255, 255, 0.10),
      inset 0 -1px 0 rgba(200, 169, 110, 0.22);
  }

  .dk-glass-card--stack {
    background: linear-gradient(
      148deg,
      rgba(30, 48, 76, 0.26) 0%,
      rgba(16, 25, 42, 0.24) 60%,
      rgba(11, 18, 32, 0.32) 100%
    );
    -webkit-backdrop-filter: blur(12px) saturate(135%);
    backdrop-filter: blur(12px) saturate(135%);
    border: 1px solid rgba(220, 230, 245, 0.15);
    box-shadow:
      0 22px 54px -14px rgba(2, 6, 14, 0.42),
      inset 0 1px 0 rgba(255, 255, 255, 0.16),
      inset 0 -1px 0 rgba(200, 169, 110, 0.10);
  }

  .dk-glass-panel {
    background: linear-gradient(
      180deg,
      rgba(255, 255, 255, 0.06) 0%,
      rgba(17, 29, 50, 0.22) 100%
    );
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(220, 230, 245, 0.13);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.12),
      inset 0 -1px 0 rgba(200, 169, 110, 0.08);
  }

  .dk-glass-btn {
    background: rgba(24, 38, 62, 0.38);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    backdrop-filter: blur(14px) saturate(140%);
  }

  @media (max-width: 1023px) {
    .dk-glass-card--front {
      -webkit-backdrop-filter: blur(16px) saturate(140%);
      backdrop-filter: blur(16px) saturate(140%);
    }
    .dk-glass-card--stack {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
      background: linear-gradient(
        148deg,
        rgba(30, 48, 76, 0.32) 0%,
        rgba(14, 22, 38, 0.40) 100%
      );
    }
    .dk-glass-panel {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }
}
`;

// Carefully tuned stack offsets & rotations for physical floating glass layering
const STACK_POSES = [
  { x: 0, y: 0, z: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1, opacity: 1 },
  { x: 28, y: 14, z: -40, rotateZ: 3.6, rotateY: -4, rotateX: 1, scale: 0.95, opacity: 0.92 },
  { x: -24, y: 26, z: -80, rotateZ: -4.2, rotateY: 3.5, rotateX: 1.5, scale: 0.9, opacity: 0.78 },
  { x: 20, y: 40, z: -120, rotateZ: 2.8, rotateY: -2.5, rotateX: 2, scale: 0.855, opacity: 0.62 },
  { x: -16, y: 50, z: -156, rotateZ: -2.4, rotateY: 2, rotateX: 2, scale: 0.815, opacity: 0.44 },
] as const;

const MOBILE_STACK_POSES = [
  { x: 0, y: 0, z: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1, opacity: 1 },
  { x: 12, y: 11, z: -20, rotateZ: 2.4, rotateY: 0, rotateX: 0, scale: 0.95, opacity: 0.9 },
  { x: -10, y: 20, z: -40, rotateZ: -2.6, rotateY: 0, rotateX: 0, scale: 0.905, opacity: 0.74 },
  { x: 8, y: 28, z: -60, rotateZ: 1.8, rotateY: 0, rotateX: 0, scale: 0.865, opacity: 0.54 },
] as const;

function getCyclicOffset(index: number, activeIndex: number, total: number): number {
  return (index - activeIndex + total) % total;
}

interface ShuffleCardProps {
  project: FolioProject;
  offset: number;
  isExitingOut: boolean;
  exitDirection: 1 | -1;
  dragX: number;
  isDragging: boolean;
  isCompact: boolean;
  prefersReducedMotion: boolean | null;
  onSelectOffset: (offset: number) => void;
}

function ShuffleCard({
  project,
  offset,
  isExitingOut,
  exitDirection,
  dragX,
  isDragging,
  isCompact,
  prefersReducedMotion,
  onSelectOffset,
}: ShuffleCardProps) {
  const isFront = offset === 0 && !isExitingOut;
  const poses = isCompact ? MOBILE_STACK_POSES : STACK_POSES;
  const maxVisiblePose = poses.length - 1;
  const hasScreenshot = project.screenshots.length > 0;

  let targetX = 0;
  let targetY = 0;
  let targetZ = 0;
  let targetRotateZ = 0;
  let targetRotateY = 0;
  let targetRotateX = 0;
  let targetScale = 1;
  let targetOpacity = 1;
  let zIndex = 1;

  if (isExitingOut) {
    // Outgoing top card glides in the swipe/shuffle direction and tucks behind stack
    targetX = exitDirection * (isCompact ? 150 : 250);
    targetY = isCompact ? -16 : -26;
    targetZ = 40;
    targetRotateZ = exitDirection * (isCompact ? 9 : 13);
    targetRotateY = exitDirection * (isCompact ? -6 : -15);
    targetRotateX = -2;
    targetScale = 0.94;
    targetOpacity = 0.92;
    zIndex = 40;
  } else if (offset <= maxVisiblePose) {
    const pose = poses[offset];
    targetX = pose.x + (isFront ? dragX : 0);
    targetY = pose.y - (isFront ? Math.min(Math.abs(dragX) * 0.06, 12) : 0);
    targetZ = pose.z;
    targetRotateZ = pose.rotateZ + (isFront ? Math.max(-11, Math.min(11, dragX * 0.04)) : 0);
    targetRotateY = pose.rotateY;
    targetRotateX = pose.rotateX;
    targetScale = pose.scale;
    targetOpacity = pose.opacity;
    zIndex = 30 - offset * 4;
  } else {
    // Deep-stack cards rest cleanly behind the last visible layer
    const backPose = poses[maxVisiblePose];
    targetX = backPose.x * 0.5;
    targetY = backPose.y + 8;
    targetZ = backPose.z - 24;
    targetRotateZ = 0;
    targetRotateY = 0;
    targetRotateX = 0;
    targetScale = backPose.scale - 0.03;
    targetOpacity = 0;
    zIndex = 4;
  }

  const handleCardClick = () => {
    if (!isFront && offset > 0 && offset <= maxVisiblePose) {
      onSelectOffset(offset);
    }
  };

  const visible = isExitingOut || offset <= maxVisiblePose || offset === TOTAL - 1;

  return (
    <motion.article
      aria-hidden={!isFront}
      initial={false}
      animate={{
        x: prefersReducedMotion ? 0 : targetX,
        y: prefersReducedMotion ? 0 : targetY,
        z: prefersReducedMotion ? 0 : targetZ,
        rotateZ: prefersReducedMotion ? 0 : targetRotateZ,
        rotateY: prefersReducedMotion ? 0 : targetRotateY,
        rotateX: prefersReducedMotion ? 0 : targetRotateX,
        scale: prefersReducedMotion ? (isFront ? 1 : 0.96) : targetScale,
        opacity: prefersReducedMotion ? (isFront ? 1 : 0) : targetOpacity,
      }}
      transition={
        prefersReducedMotion
          ? { duration: 0.2 }
          : isDragging && isFront
            ? { duration: 0 }
            : isExitingOut
              ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              : { type: 'spring', stiffness: 230, damping: 25, mass: 0.92 }
      }
      onClick={handleCardClick}
      style={{
        zIndex,
        pointerEvents: visible ? 'auto' : 'none',
      }}
      className={`dk-glass-card ${
        isFront
          ? `dk-glass-card--front ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`
          : 'dk-glass-card--stack cursor-pointer'
      } overflow-hidden flex flex-col select-none touch-pan-y`}
    >
      {/* Delicate top beveled rim with restrained champagne reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
        style={{
          background:
            'linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0%, rgba(242, 239, 232, 0.58) 28%, rgba(200, 169, 110, 0.52) 52%, rgba(220, 230, 245, 0.22) 78%, transparent 100%)',
        }}
      />
      {/* Left vertical glass edge specular glint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-px z-20"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.38) 0%, rgba(220, 230, 245, 0.14) 45%, rgba(200, 169, 110, 0.12) 80%, transparent 100%)',
        }}
      />
      {/* Subtle diagonal glass reflection sweeping across the frosted bezel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            'linear-gradient(128deg, rgba(255, 255, 255, 0.11) 0%, rgba(220, 230, 245, 0.03) 26%, transparent 48%, transparent 78%, rgba(200, 169, 110, 0.05) 100%)',
        }}
      />

      {/* Separate Image Presentation Area — sharp preview framed by translucent glass bezel */}
      <div className="relative flex-1 min-h-0 p-3 sm:p-3.5 pb-0 flex flex-col">
        <div
          className="relative flex-1 min-h-0 rounded-[15px] overflow-hidden border border-white/[0.16]"
          style={{
            boxShadow:
              '0 10px 26px rgba(3, 7, 16, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
          }}
        >
          {hasScreenshot ? (
            <>
              <img
                src={project.screenshots[0]}
                alt={`${project.name} — ${project.category}`}
                width={800}
                height={500}
                loading={offset <= 2 ? 'eager' : 'lazy'}
                draggable={false}
                className="w-full h-full object-cover object-top transition-transform duration-500"
              />
              {/* Feather-light top edge scrim only for badge readability */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(8, 14, 25, 0.24) 0%, transparent 100%)',
                }}
              />
            </>
          ) : (
            <div className="w-full h-full pt-11 pb-2.5 px-2.5 sm:pt-12 sm:pb-3.5 sm:px-3.5 flex items-center justify-center overflow-hidden bg-[#0B1322]/45">
              <div className="w-full max-h-full overflow-hidden rounded-lg border border-white/[0.14] shadow-[0_8px_22px_rgba(3,7,16,0.35)]">
                <ArchivalPlate project={project} mode={isCompact ? 'mobile' : 'desktop'} />
              </div>
            </div>
          )}

          {/* Top-left Project Number + Status Badge */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-[#080E19]/55 backdrop-blur-md border border-white/[0.2] shadow-[0_4px_14px_rgba(3,7,16,0.35),inset_0_1px_0_rgba(255,255,255,0.16)]">
            <span
              className="text-[10.5px] font-semibold tracking-[0.16em] text-[#C8A96E]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.number}
            </span>
            <span className="h-2.5 w-px bg-white/25" aria-hidden="true" />
            <span
              className="text-[10px] uppercase tracking-[0.14em] text-[#F2EFE8]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.status}
            </span>
          </div>

          {/* Top-right Client / App Emblem when available */}
          {project.logoUrl && (
            <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg overflow-hidden border border-white/22 bg-[#080E19]/55 backdrop-blur-md p-1 shadow-[0_4px_14px_rgba(3,7,16,0.32),inset_0_1px_0_rgba(255,255,255,0.16)]">
              <img
                src={project.logoUrl}
                alt=""
                width={32}
                height={32}
                draggable={false}
                className="w-full h-full object-contain rounded-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* Layered Translucent Lower Information Panel */}
      <div className="p-3 sm:p-3.5 pt-2.5 sm:pt-3">
        <div className="dk-glass-panel rounded-[15px] px-4 py-3 sm:px-4.5 sm:py-3.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#96A3B5] truncate"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.category}
            </span>
            <span
              className="text-[10px] uppercase tracking-[0.12em] text-[#8492A6] shrink-0 hidden sm:inline"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.platform}
            </span>
          </div>

          <h3
            className="m-0 text-[20px] sm:text-[23px] font-normal tracking-[-0.02em] text-[#F2EFE8] leading-[1.14]"
            style={{ fontFamily: "'Fraunces', serif" }}
          >
            {project.name}
          </h3>

          <p
            className="m-0 text-[12.5px] sm:text-[13px] leading-[1.5] text-[#C5CDD8] line-clamp-2"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {project.overview}
          </p>

          <div className="pt-2 mt-0.5 border-t border-white/[0.1] flex items-center justify-between gap-3">
            <span
              className="text-[10px] uppercase tracking-[0.14em] text-[#8C99AB] truncate"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.sector}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C8A96E]/75 shrink-0"
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function CardShuffleShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [exitDirection, setExitDirection] = useState<1 | -1>(1);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const wheelLockRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const swipeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    locked: 'x' | 'y' | null;
    dx: number;
  } | null>(null);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1024);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const shuffleNext = useCallback(
    (direction: 1 | -1 = 1) => {
      if (isAnimatingRef.current) return;
      if (prefersReducedMotion) {
        setActiveIndex((prev) => (prev + 1) % TOTAL);
        return;
      }

      isAnimatingRef.current = true;
      setExitDirection(direction);
      setExitingIndex(activeIndex);
      setActiveIndex((prev) => (prev + 1) % TOTAL);

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isAnimatingRef.current = false;
      }, 220);
    },
    [activeIndex, prefersReducedMotion]
  );

  const shufflePrev = useCallback(
    (direction: 1 | -1 = 1) => {
      if (isAnimatingRef.current) return;
      if (prefersReducedMotion) {
        setActiveIndex((prev) => (prev - 1 + TOTAL) % TOTAL);
        return;
      }

      isAnimatingRef.current = true;
      setExitDirection(direction);
      setExitingIndex(activeIndex);
      setActiveIndex((prev) => (prev - 1 + TOTAL) % TOTAL);

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isAnimatingRef.current = false;
      }, 220);
    },
    [activeIndex, prefersReducedMotion]
  );

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      if (targetIdx === activeIndex || isAnimatingRef.current) return;
      if (prefersReducedMotion) {
        setActiveIndex(targetIdx);
        return;
      }
      isAnimatingRef.current = true;
      setExitDirection(1);
      setExitingIndex(activeIndex);
      setActiveIndex(targetIdx);

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isAnimatingRef.current = false;
      }, 220);
    },
    [activeIndex, prefersReducedMotion]
  );

  // Native pointer swipe handlers — work reliably under LazyMotion (domAnimation) on touch & mouse
  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isAnimatingRef.current) return;
    swipeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
      locked: null,
      dx: 0,
    };
  }, []);

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const state = swipeRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (state.locked === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        state.locked = 'x';
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore browsers that reject capture for synthetic events
        }
      } else {
        state.locked = 'y';
        return;
      }
    }

    if (state.locked !== 'x') return;
    state.dx = dx;
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      setDragX(dx);
    });
  }, []);

  const finishSwipe = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      const state = swipeRef.current;
      if (!state || state.pointerId !== e.pointerId) return;
      swipeRef.current = null;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      if (state.locked === 'x') {
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore capture release errors
        }

        const dx = cancelled ? 0 : e.clientX - state.startX;
        const elapsed = Math.max(Date.now() - state.startTime, 16);
        const velocityX = (dx / elapsed) * 1000;

        suppressClickRef.current = Math.abs(dx) > 10;
        setIsDragging(false);
        setDragX(0);

        if (!cancelled) {
          if (dx < -45 || velocityX < -280) {
            shuffleNext(-1);
          } else if (dx > 45 || velocityX > 280) {
            shufflePrev(1);
          }
        }
        return;
      }

      setIsDragging(false);
      setDragX(0);
    },
    [shuffleNext, shufflePrev]
  );

  const activeProject = FOLIO_PROJECTS[activeIndex];

  return (
    <section
      id="folio"
      aria-label="DuoKarma Projects Showcase"
      className="relative overflow-x-clip px-[5%] py-20 sm:py-28 lg:py-32 border-y border-[#C8A96E]/20 text-[#F2EFE8]"
      style={{
        background:
          'linear-gradient(155deg, #09101E 0%, #080E19 42%, #0C1628 72%, #070C16 100%)',
      }}
    >
      <style>{GLASS_STYLES}</style>

      {/* Primary sapphire cinematic light behind the active card stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 62% at 68% 48%, rgba(44, 72, 114, 0.42) 0%, rgba(17, 29, 50, 0.28) 46%, transparent 78%)',
        }}
      />

      {/* Secondary slate tonal horizon giving real contrast behind the lower glass panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 38% 36% at 60% 72%, rgba(56, 86, 130, 0.32) 0%, rgba(27, 41, 60, 0.14) 55%, transparent 80%)',
        }}
      />

      {/* Subtle architectural diagonal light beam refracting behind the glass borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(122deg, transparent 34%, rgba(145, 178, 224, 0.06) 46%, rgba(220, 232, 248, 0.11) 50%, rgba(200, 169, 110, 0.07) 53.5%, transparent 64%)',
        }}
      />

      {/* Restrained champagne-gold rim illumination at upper right edge of stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle 340px at 79% 32%, rgba(200, 169, 110, 0.14) 0%, rgba(200, 169, 110, 0.04) 48%, transparent 76%)',
        }}
      />

      {/* Fine optical arc curves behind the stack so glass blur is visibly readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full border border-[#DCE6F5]/[0.09] hidden sm:block"
        style={{
          boxShadow: 'inset 0 0 80px rgba(84, 124, 180, 0.08)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-[#C8A96E]/[0.12] hidden sm:block"
      />

      {/* Subtle architectural hairline grid with radial edge fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(220, 230, 245, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(220, 230, 245, 0.032) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse 72% 76% at 62% 50%, black 26%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 76% at 62% 50%, black 26%, transparent 100%)',
        }}
      />

      {/* Soft cinematic vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 90% at 54% 50%, transparent 52%, rgba(4, 7, 14, 0.62) 100%)',
        }}
      />

      {/* Ultra-fine matte film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-[1260px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Active Project Spotlight & Navigation Controls */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col">
            <div className="flex flex-col">
              <div
                className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.18em] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span className="text-[#C8A96E]">
                  {activeProject.number} / {String(TOTAL).padStart(2, '0')}
                </span>
                <span className="text-white/25">·</span>
                <span className="text-[#96A3B5]">{activeProject.sector}</span>
              </div>

              <h2
                className="m-0 font-normal tracking-[-0.025em] text-[#F2EFE8]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 3.6vw, 3rem)',
                  lineHeight: 1.08,
                }}
              >
                {activeProject.name}
              </h2>

              <div
                className="mt-2.5 text-[11.5px] uppercase tracking-[0.16em] text-[#96A3B5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {activeProject.category} · {activeProject.platform}
              </div>

              <div className="mt-5 w-12 h-px bg-[#C8A96E]/70" />

              <p
                className="mt-5 text-[15px] leading-[1.72] text-[#C5CDD8] max-w-[460px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {activeProject.overview}
              </p>

              {/* Action CTAs */}
              {activeProject.demoUrl && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={activeProject.demoUrl}
                    className="dk-glass-btn inline-flex items-center gap-1.5 h-11 px-5 rounded-full text-[#F2EFE8] hover:text-[#E8CFA0] text-[13px] font-medium transition-colors"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight size={14} className="text-[#C8A96E]" />
                  </Link>
                </div>
              )}
            </div>

            {/* Navigation Controls & Index Dots */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => shufflePrev(1)}
                  aria-label="Previous project card"
                  className="dk-glass-btn w-10 h-10 rounded-full flex items-center justify-center text-[#F2EFE8] hover:text-[#E8CFA0] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => shuffleNext(-1)}
                  aria-label="Next project card"
                  className="dk-glass-btn w-10 h-10 rounded-full flex items-center justify-center text-[#F2EFE8] hover:text-[#E8CFA0] transition-colors cursor-pointer"
                >
                  <ArrowRight size={16} />
                </button>
              </div>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Select project">
                {FOLIO_PROJECTS.map((proj, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show ${proj.name}`}
                      onClick={() => jumpToIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-7 bg-[#C8A96E] shadow-[0_0_12px_rgba(200,169,110,0.48)]'
                          : 'w-1.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 3D Card Shuffle Stack */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center">
            <div
              role="region"
              tabIndex={0}
              aria-label="Swipe or use arrow keys to browse project cards"
              className="relative w-full max-w-[360px] sm:max-w-[450px] lg:max-w-[540px] h-[390px] sm:h-[430px] lg:h-[480px] touch-pan-y select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96E]/55 focus-visible:rounded-[26px]"
              style={{
                perspective: isCompact ? '900px' : '1400px',
                perspectiveOrigin: '50% 45%',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => finishSwipe(e, false)}
              onPointerCancel={(e) => finishSwipe(e, true)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  shuffleNext(-1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  shufflePrev(1);
                }
              }}
              onClickCapture={(e) => {
                if (suppressClickRef.current) {
                  e.stopPropagation();
                  e.preventDefault();
                  suppressClickRef.current = false;
                }
              }}
              onWheel={(e) => {
                if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 28) return;
                const now = Date.now();
                if (now - wheelLockRef.current < 450) return;
                wheelLockRef.current = now;
                if (e.deltaX > 0) {
                  shuffleNext(-1);
                } else {
                  shufflePrev(1);
                }
              }}
            >
              {FOLIO_PROJECTS.map((project, idx) => {
                const offset = getCyclicOffset(idx, activeIndex, TOTAL);
                const isExitingOut = exitingIndex === idx;
                const isFrontCard = offset === 0 && !isExitingOut;
                return (
                  <ShuffleCard
                    key={project.id}
                    project={project}
                    offset={offset}
                    isExitingOut={isExitingOut}
                    exitDirection={exitDirection}
                    dragX={isFrontCard ? dragX : 0}
                    isDragging={isFrontCard && isDragging}
                    isCompact={isCompact}
                    prefersReducedMotion={prefersReducedMotion}
                    onSelectOffset={(off) => jumpToIndex((activeIndex + off) % TOTAL)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
