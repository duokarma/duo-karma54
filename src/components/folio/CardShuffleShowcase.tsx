import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import {
  FOLIO_PROJECTS,
  type FolioProject,
} from '@/components/landing/magazine/folio-projects';
import { ArchivalPlate } from './ArchivalPlate';

const TOTAL = FOLIO_PROJECTS.length;

// Carefully tuned stack offsets & rotations for physical presentation-board layering
const STACK_POSES = [
  { x: 0, y: 0, z: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1, opacity: 1 },
  { x: 22, y: 12, z: -36, rotateZ: 3.2, rotateY: -3.5, rotateX: 1, scale: 0.955, opacity: 0.92 },
  { x: -18, y: 24, z: -72, rotateZ: -3.8, rotateY: 3, rotateX: 1.5, scale: 0.91, opacity: 0.8 },
  { x: 16, y: 36, z: -108, rotateZ: 2.6, rotateY: -2.5, rotateX: 2, scale: 0.865, opacity: 0.65 },
  { x: -12, y: 46, z: -140, rotateZ: -2.2, rotateY: 2, rotateX: 2, scale: 0.825, opacity: 0.45 },
] as const;

const MOBILE_STACK_POSES = [
  { x: 0, y: 0, z: 0, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1, opacity: 1 },
  { x: 10, y: 10, z: -20, rotateZ: 2.2, rotateY: 0, rotateX: 0, scale: 0.955, opacity: 0.9 },
  { x: -8, y: 18, z: -40, rotateZ: -2.4, rotateY: 0, rotateX: 0, scale: 0.91, opacity: 0.75 },
  { x: 6, y: 26, z: -60, rotateZ: 1.6, rotateY: 0, rotateX: 0, scale: 0.87, opacity: 0.55 },
] as const;

function getCyclicOffset(index: number, activeIndex: number, total: number): number {
  return (index - activeIndex + total) % total;
}

interface ShuffleCardProps {
  project: FolioProject;
  offset: number;
  isExitingOut: boolean;
  isCompact: boolean;
  prefersReducedMotion: boolean | null;
  onShuffleNext: () => void;
  onShufflePrev: () => void;
  onSelectOffset: (offset: number) => void;
}

function ShuffleCard({
  project,
  offset,
  isExitingOut,
  isCompact,
  prefersReducedMotion,
  onShuffleNext,
  onShufflePrev,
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
    // Outgoing top card lifts, sweeps outward, and prepares to tuck behind stack
    targetX = isCompact ? 135 : 230;
    targetY = isCompact ? -18 : -28;
    targetZ = 40;
    targetRotateZ = isCompact ? 8 : 12;
    targetRotateY = isCompact ? -6 : -16;
    targetRotateX = -2;
    targetScale = 0.94;
    targetOpacity = 0.95;
    zIndex = 40;
  } else if (offset <= maxVisiblePose) {
    const pose = poses[offset];
    targetX = pose.x;
    targetY = pose.y;
    targetZ = pose.z;
    targetRotateZ = pose.rotateZ;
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

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isFront) return;
    if (info.offset.x < -60 || info.velocity.x < -360) {
      onShuffleNext();
    } else if (info.offset.x > 60 || info.velocity.x > 360) {
      onShufflePrev();
    }
  };

  const handleCardClick = () => {
    if (isFront) {
      onShuffleNext();
    } else if (offset > 0 && offset <= maxVisiblePose) {
      onSelectOffset(offset);
    }
  };

  const visible = isExitingOut || offset <= maxVisiblePose || offset === TOTAL - 1;

  return (
    <motion.article
      aria-hidden={!isFront}
      drag={isFront && !prefersReducedMotion ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.42}
      onDragEnd={handleDragEnd}
      whileDrag={isFront ? { scale: 1.015, rotateZ: -2, cursor: 'grabbing' } : undefined}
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
          : isExitingOut
            ? { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
            : { type: 'spring', stiffness: 250, damping: 27, mass: 0.88 }
      }
      onClick={handleCardClick}
      style={{
        zIndex,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        pointerEvents: visible ? 'auto' : 'none',
        backgroundColor: project.bg,
        boxShadow: isFront
          ? '0 36px 80px -20px rgba(0, 0, 0, 0.85), 0 14px 32px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(197, 168, 128, 0.28)'
          : '0 24px 52px -18px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(197, 168, 128, 0.16)',
      }}
      className={`absolute inset-0 m-auto rounded-2xl overflow-hidden flex flex-col select-none ${
        isFront ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    >
      {/* Subtle top metallic rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(223, 200, 162, 0.55) 50%, transparent 100%)',
        }}
      />

      {/* Visual Preview Area (approx. 60% of card height) */}
      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#0A0D14] border-b border-white/[0.08]">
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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(180deg, rgba(9, 14, 26, 0.28) 0%, rgba(9, 14, 26, 0) 32%, ${project.bg} 100%)`,
              }}
            />
          </>
        ) : (
          <div className="w-full h-full pt-12 pb-3 px-3 sm:pt-13 sm:pb-4 sm:px-4 flex items-center justify-center overflow-hidden bg-[#0D1018]">
            <div className="w-full max-h-full overflow-hidden rounded-lg border border-[#C5A880]/20">
              <ArchivalPlate project={project} mode={isCompact ? 'mobile' : 'desktop'} />
            </div>
          </div>
        )}

        {/* Top-left Project Number + Status Badge */}
        <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-[#090E1A]/85 backdrop-blur-md border border-[#C5A880]/30">
          <span
            className="text-[10.5px] font-semibold tracking-[0.16em] text-[#DFC8A2]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.number}
          </span>
          <span className="h-2.5 w-px bg-white/20" aria-hidden="true" />
          <span
            className="text-[10px] uppercase tracking-[0.14em] text-[#D7DCE4]"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.status}
          </span>
        </div>

        {/* Top-right Client / App Emblem when available */}
        {project.logoUrl && (
          <div className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-lg overflow-hidden border border-white/15 bg-[#090E1A]/85 p-1">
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

      {/* Card Footer Metadata */}
      <div className="p-4 sm:p-5 flex flex-col gap-2.5 bg-gradient-to-b from-black/20 to-black/45">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#C5A880] truncate"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.category}
          </span>
          <span
            className="text-[10px] uppercase tracking-[0.12em] text-[#8B929E] shrink-0 hidden sm:inline"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.platform}
          </span>
        </div>

        <h3
          className="m-0 text-[20px] sm:text-[24px] font-normal tracking-[-0.02em] text-[#FAF8F2] leading-[1.12]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          {project.name}
        </h3>

        <p
          className="m-0 text-[12.5px] sm:text-[13.5px] leading-[1.5] text-[#B8C0CC] line-clamp-2"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {project.overview}
        </p>

        <div className="pt-2.5 mt-0.5 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <span
            className="text-[10.5px] uppercase tracking-[0.14em] text-[#8B929E] truncate"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.sector}
          </span>

          <Link
            to={`/work/${project.id}`}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium text-[#DFC8A2] hover:text-[#FAF8F2] transition-colors shrink-0 whitespace-nowrap"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            <span>View Project</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function CardShuffleShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );
  const timerRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1024);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const shuffleNext = useCallback(() => {
    if (isAnimatingRef.current) return;
    if (prefersReducedMotion) {
      setActiveIndex((prev) => (prev + 1) % TOTAL);
      return;
    }

    isAnimatingRef.current = true;
    setExitingIndex(activeIndex);
    setActiveIndex((prev) => (prev + 1) % TOTAL);

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setExitingIndex(null);
      isAnimatingRef.current = false;
    }, 210);
  }, [activeIndex, prefersReducedMotion]);

  const shufflePrev = useCallback(() => {
    if (isAnimatingRef.current) return;
    setExitingIndex(null);
    setActiveIndex((prev) => (prev - 1 + TOTAL) % TOTAL);
  }, []);

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      if (targetIdx === activeIndex || isAnimatingRef.current) return;
      if (prefersReducedMotion) {
        setActiveIndex(targetIdx);
        return;
      }
      isAnimatingRef.current = true;
      setExitingIndex(activeIndex);
      setActiveIndex(targetIdx);

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setExitingIndex(null);
        isAnimatingRef.current = false;
      }, 210);
    },
    [activeIndex, prefersReducedMotion]
  );

  const activeProject = FOLIO_PROJECTS[activeIndex];

  return (
    <section
      id="folio"
      aria-label="DuoKarma Projects Showcase"
      className="relative overflow-x-clip px-[5%] py-20 sm:py-28 lg:py-32 border-y border-[#C5A880]/15 text-[#FAF8F2]"
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 68% 48%, #131C31 0%, #0A0F1D 48%, #06080F 100%)',
      }}
    >
      {/* Warm champagne-gold ambient studio spotlight behind the 3D card stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle 460px at 70% 50%, rgba(197, 168, 128, 0.11) 0%, rgba(185, 160, 120, 0.035) 45%, transparent 75%)',
        }}
      />

      {/* Subtle architectural hairline grid with radial edge fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(223, 200, 162, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(223, 200, 162, 0.022) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          maskImage: 'radial-gradient(ellipse 76% 76% at 55% 50%, black 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 76% at 55% 50%, black 30%, transparent 100%)',
        }}
      />

      {/* Fine matte studio grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.028]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-[1260px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Active Project Spotlight & Shuffle Controls */}
          <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col">
            <div className="flex flex-col">
              <div
                className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.18em] text-[#C5A880] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>
                  {activeProject.number} / {String(TOTAL).padStart(2, '0')}
                </span>
                <span className="text-white/25">·</span>
                <span className="text-[#D7DCE4]">{activeProject.sector}</span>
              </div>

              <h2
                className="m-0 font-normal tracking-[-0.025em] text-[#FAF8F2]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 3.6vw, 3rem)',
                  lineHeight: 1.08,
                }}
              >
                {activeProject.name}
              </h2>

              <div
                className="mt-2.5 text-[11.5px] uppercase tracking-[0.16em] text-[#A2AAB7]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {activeProject.category} · {activeProject.platform}
              </div>

              <div className="mt-5 w-12 h-px bg-[#C5A880]/55" />

              <p
                className="mt-5 text-[15px] leading-[1.72] text-[#B8C0CC] max-w-[460px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {activeProject.overview}
              </p>

              {/* Action CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={`/work/${activeProject.id}`}
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#FAF8F2] hover:bg-[#EFE9DC] text-[#090E1A] text-[13px] font-semibold transition-colors"
                >
                  <span>View Project</span>
                  <ArrowRight size={14} />
                </Link>

                {activeProject.demoUrl && (
                  <Link
                    to={activeProject.demoUrl}
                    className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full border border-[#C5A880]/40 text-[#DFC8A2] hover:bg-[#C5A880]/10 text-[13px] font-medium transition-colors"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight size={14} />
                  </Link>
                )}

                <Link
                  to="/work"
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full border border-white/15 text-[#C6CEDB] hover:text-[#FAF8F2] hover:border-white/30 text-[12.5px] font-medium transition-colors"
                >
                  <Layers size={13} />
                  <span>All Work</span>
                </Link>
              </div>
            </div>

            {/* Shuffle Controls & Index Dots */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={shufflePrev}
                  aria-label="Previous project card"
                  className="w-10 h-10 rounded-full flex items-center justify-center border border-white/15 bg-white/[0.04] text-[#FAF8F2] hover:border-[#C5A880] hover:text-[#DFC8A2] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={shuffleNext}
                  aria-label="Shuffle to next project card"
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-[#C5A880]/40 bg-[#C5A880]/10 text-[#DFC8A2] hover:bg-[#C5A880] hover:text-[#090E1A] text-[12px] font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <span>Shuffle</span>
                  <ArrowRight size={14} />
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
                          ? 'w-6 bg-[#C5A880]'
                          : 'w-1.5 bg-white/20 hover:bg-white/45'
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
              className="relative w-full max-w-[360px] sm:max-w-[450px] lg:max-w-[540px] h-[390px] sm:h-[430px] lg:h-[480px]"
              style={{
                perspective: isCompact ? '900px' : '1400px',
                perspectiveOrigin: '50% 45%',
              }}
            >
              {FOLIO_PROJECTS.map((project, idx) => {
                const offset = getCyclicOffset(idx, activeIndex, TOTAL);
                const isExitingOut = exitingIndex === idx;
                return (
                  <ShuffleCard
                    key={project.id}
                    project={project}
                    offset={offset}
                    isExitingOut={isExitingOut}
                    isCompact={isCompact}
                    prefersReducedMotion={prefersReducedMotion}
                    onShuffleNext={shuffleNext}
                    onShufflePrev={shufflePrev}
                    onSelectOffset={(off) => jumpToIndex((activeIndex + off) % TOTAL)}
                  />
                );
              })}
            </div>

            <p
              className="mt-10 sm:mt-12 text-[11px] uppercase tracking-[0.18em] text-[#8B929E] text-center"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              Click card, drag, or shuffle to explore all {TOTAL} systems
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
