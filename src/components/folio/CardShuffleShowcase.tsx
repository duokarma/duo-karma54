import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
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
    if (!isFront && offset > 0 && offset <= maxVisiblePose) {
      onSelectOffset(offset);
    }
  };

  const visible = isExitingOut || offset <= maxVisiblePose || offset === TOTAL - 1;

  const glassBackground = isFront
    ? 'linear-gradient(155deg, rgba(27, 43, 70, 0.72) 0%, rgba(16, 27, 50, 0.78) 52%, rgba(10, 18, 34, 0.84) 100%)'
    : 'linear-gradient(155deg, rgba(22, 36, 62, 0.60) 0%, rgba(12, 21, 40, 0.72) 100%)';

  const cardShadow = isFront
    ? '0 32px 72px -18px rgba(3, 7, 16, 0.78), 0 12px 28px -10px rgba(3, 7, 16, 0.55), inset 0 1px 0 rgba(244, 239, 229, 0.22), inset 0 0 0 1px rgba(214, 183, 122, 0.28)'
    : '0 22px 48px -16px rgba(3, 7, 16, 0.68), inset 0 1px 0 rgba(244, 239, 229, 0.12), inset 0 0 0 1px rgba(214, 183, 122, 0.16)';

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
            ? { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            : { type: 'spring', stiffness: 240, damping: 26, mass: 0.9 }
      }
      onClick={handleCardClick}
      style={{
        zIndex,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        pointerEvents: visible ? 'auto' : 'none',
        background: glassBackground,
        backdropFilter: isFront
          ? 'blur(16px) saturate(135%)'
          : isCompact
            ? 'none'
            : 'blur(8px)',
        WebkitBackdropFilter: isFront
          ? 'blur(16px) saturate(135%)'
          : isCompact
            ? 'none'
            : 'blur(8px)',
        boxShadow: cardShadow,
      }}
      className={`absolute inset-0 m-auto rounded-[22px] overflow-hidden flex flex-col select-none touch-pan-y ${
        isFront ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      }`}
    >
      {/* Delicate champagne-gold top rim & subtle glass sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px z-20"
        style={{
          background:
            'linear-gradient(90deg, transparent 4%, rgba(214, 183, 122, 0.7) 50%, transparent 96%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            'linear-gradient(135deg, rgba(244, 239, 229, 0.08) 0%, rgba(244, 239, 229, 0.015) 36%, transparent 62%)',
        }}
      />

      {/* Visual Preview Area — crisp framed product showcase without dark wash */}
      <div className="relative flex-1 min-h-0 p-2.5 sm:p-3 pb-0 flex flex-col">
        <div className="relative flex-1 min-h-0 rounded-[14px] overflow-hidden bg-[#0D1629] border border-white/[0.12] shadow-[0_8px_24px_rgba(4,8,18,0.45)]">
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
              {/* Very light top-edge scrim only so floating pill remains legible */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(10, 18, 34, 0.28) 0%, transparent 100%)',
                }}
              />
            </>
          ) : (
            <div className="w-full h-full pt-11 pb-2.5 px-2.5 sm:pt-12 sm:pb-3.5 sm:px-3.5 flex items-center justify-center overflow-hidden bg-[#0E182D]">
              <div className="w-full max-h-full overflow-hidden rounded-lg border border-[#D6B77A]/25 shadow-[0_6px_20px_rgba(4,8,18,0.4)]">
                <ArchivalPlate project={project} mode={isCompact ? 'mobile' : 'desktop'} />
              </div>
            </div>
          )}

          {/* Top-left Project Number + Status Badge */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-[#0A1222]/75 backdrop-blur-md border border-[#D6B77A]/35 shadow-[0_4px_12px_rgba(4,8,18,0.4)]">
            <span
              className="text-[10.5px] font-semibold tracking-[0.16em] text-[#E6CD9A]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.number}
            </span>
            <span className="h-2.5 w-px bg-white/25" aria-hidden="true" />
            <span
              className="text-[10px] uppercase tracking-[0.14em] text-[#F4EFE5]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {project.status}
            </span>
          </div>

          {/* Top-right Client / App Emblem when available */}
          {project.logoUrl && (
            <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-[#0A1222]/75 backdrop-blur-md p-1 shadow-[0_4px_12px_rgba(4,8,18,0.35)]">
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

      {/* Card Footer Metadata */}
      <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col gap-2 bg-gradient-to-b from-[#101B32]/35 to-[#0A1222]/70">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] sm:text-[10.5px] uppercase tracking-[0.16em] text-[#D6B77A] truncate"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.category}
          </span>
          <span
            className="text-[10px] uppercase tracking-[0.12em] text-[#9BA6B8] shrink-0 hidden sm:inline"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.platform}
          </span>
        </div>

        <h3
          className="m-0 text-[20px] sm:text-[23px] font-normal tracking-[-0.02em] text-[#F4EFE5] leading-[1.14]"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          {project.name}
        </h3>

        <p
          className="m-0 text-[12.5px] sm:text-[13.5px] leading-[1.5] text-[#C4CDD9] line-clamp-2"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {project.overview}
        </p>

        <div className="pt-2 mt-0.5 border-t border-white/[0.1] flex items-center justify-between gap-3">
          <span
            className="text-[10.5px] uppercase tracking-[0.14em] text-[#9BA6B8] truncate"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {project.sector}
          </span>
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
  const wheelLockRef = useRef(0);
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
      className="relative overflow-x-clip px-[5%] py-20 sm:py-28 lg:py-32 border-y border-[#D6B77A]/20 text-[#F4EFE5]"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 68% 48%, #1B2B46 0%, #101B32 45%, #0A1222 82%, #070D19 100%)',
      }}
    >
      {/* Layered atmospheric sapphire depth behind the glass stack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle 540px at 68% 50%, rgba(45, 78, 130, 0.28) 0%, rgba(27, 43, 70, 0.14) 48%, transparent 78%)',
        }}
      />

      {/* Soft champagne-gold ambient studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle 420px at 72% 46%, rgba(214, 183, 122, 0.12) 0%, rgba(214, 183, 122, 0.04) 44%, transparent 74%)',
        }}
      />

      {/* Subtle architectural hairline grid with radial edge fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(214, 183, 122, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 239, 229, 0.022) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
          maskImage: 'radial-gradient(ellipse 76% 76% at 58% 50%, black 28%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 76% at 58% 50%, black 28%, transparent 100%)',
        }}
      />

      {/* Gentle edge vignette for studio framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 88% at 52% 50%, transparent 55%, rgba(5, 8, 16, 0.52) 100%)',
        }}
      />

      {/* Fine matte studio grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.022]"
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
                className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.18em] text-[#D6B77A] mb-3"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span>
                  {activeProject.number} / {String(TOTAL).padStart(2, '0')}
                </span>
                <span className="text-white/25">·</span>
                <span className="text-[#DDE3EC]">{activeProject.sector}</span>
              </div>

              <h2
                className="m-0 font-normal tracking-[-0.025em] text-[#F4EFE5]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2rem, 3.6vw, 3rem)',
                  lineHeight: 1.08,
                }}
              >
                {activeProject.name}
              </h2>

              <div
                className="mt-2.5 text-[11.5px] uppercase tracking-[0.16em] text-[#9BA6B8]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {activeProject.category} · {activeProject.platform}
              </div>

              <div className="mt-5 w-12 h-px bg-[#D6B77A]/65" />

              <p
                className="mt-5 text-[15px] leading-[1.72] text-[#C4CDD9] max-w-[460px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {activeProject.overview}
              </p>

              {/* Action CTAs */}
              {activeProject.demoUrl && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to={activeProject.demoUrl}
                    className="inline-flex items-center gap-1.5 h-11 px-5 rounded-full border border-[#D6B77A]/45 bg-[#1B2B46]/50 backdrop-blur-md text-[#E6CD9A] hover:bg-[#D6B77A]/15 hover:border-[#D6B77A]/70 text-[13px] font-medium transition-colors"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              )}
            </div>

            {/* Navigation Controls & Index Dots */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={shufflePrev}
                  aria-label="Previous project card"
                  className="w-10 h-10 rounded-full flex items-center justify-center border border-[#D6B77A]/30 bg-[#1B2B46]/45 backdrop-blur-md text-[#F4EFE5] hover:border-[#D6B77A] hover:bg-[#D6B77A]/15 hover:text-[#E6CD9A] shadow-[inset_0_1px_0_rgba(244,239,229,0.14)] transition-colors cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={shuffleNext}
                  aria-label="Next project card"
                  className="w-10 h-10 rounded-full flex items-center justify-center border border-[#D6B77A]/30 bg-[#1B2B46]/45 backdrop-blur-md text-[#F4EFE5] hover:border-[#D6B77A] hover:bg-[#D6B77A]/15 hover:text-[#E6CD9A] shadow-[inset_0_1px_0_rgba(244,239,229,0.14)] transition-colors cursor-pointer"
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
                          ? 'w-7 bg-[#D6B77A] shadow-[0_0_10px_rgba(214,183,122,0.45)]'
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
              className="relative w-full max-w-[360px] sm:max-w-[450px] lg:max-w-[540px] h-[390px] sm:h-[430px] lg:h-[480px]"
              style={{
                perspective: isCompact ? '900px' : '1400px',
                perspectiveOrigin: '50% 45%',
              }}
              onWheel={(e) => {
                if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 28) return;
                const now = Date.now();
                if (now - wheelLockRef.current < 450) return;
                wheelLockRef.current = now;
                if (e.deltaX > 0) {
                  shuffleNext();
                } else {
                  shufflePrev();
                }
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
          </div>
        </div>
      </div>
    </section>
  );
}
