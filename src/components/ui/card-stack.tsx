import * as React from 'react';
import { m as motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, SquareArrowOutUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CardStackItem = {
  id: string | number;
  title: string;
  description?: string;
  imageSrc?: string;
  href?: string;
  ctaLabel?: string;
  tag?: string;
};

export type CardStackProps<T extends CardStackItem> = {
  items: T[];

  /** Selected index on mount */
  initialIndex?: number;

  /** How many cards are visible around the active (odd recommended) */
  maxVisible?: number;

  /** Card sizing */
  cardWidth?: number;
  cardHeight?: number;

  /** How much cards overlap each other (0..0.8). Higher = more overlap */
  overlap?: number;

  /** Total fan angle (deg). Higher = wider arc */
  spreadDeg?: number;

  /** 3D / depth feel */
  perspectivePx?: number;
  depthPx?: number;
  tiltXDeg?: number;

  /** Active emphasis */
  activeLiftPx?: number;
  activeScale?: number;
  inactiveScale?: number;

  /** Motion */
  springStiffness?: number;
  springDamping?: number;

  /** Behavior */
  loop?: boolean;
  autoAdvance?: boolean;
  intervalMs?: number;
  pauseOnHover?: boolean;

  /** UI */
  showDots?: boolean;
  showArrows?: boolean;
  className?: string;

  /** Hooks */
  onChangeIndex?: (index: number, item: T) => void;
  onCardClick?: (item: T, index: number, isActive: boolean) => void;

  /** Custom renderer (optional) */
  renderCard?: (item: T, state: { active: boolean; offset: number }) => React.ReactNode;
};

function wrapIndex(n: number, len: number) {
  if (len <= 0) return 0;
  return ((n % len) + len) % len;
}

/** Minimal signed offset from active index to i, with wrapping (for loop behavior). */
function signedOffset(i: number, active: number, len: number, loop: boolean) {
  const raw = i - active;
  if (!loop || len <= 1) return raw;

  const alt = raw > 0 ? raw - len : raw + len;
  return Math.abs(alt) < Math.abs(raw) ? alt : raw;
}

export function CardStack<T extends CardStackItem>({
  items,
  initialIndex = 0,
  maxVisible = 5,

  cardWidth = 460,
  cardHeight = 320,

  overlap = 0.46,
  spreadDeg = 32,

  perspectivePx = 1100,
  depthPx = 140,
  tiltXDeg = 10,

  activeLiftPx = 22,
  activeScale = 1.03,
  inactiveScale = 0.92,

  springStiffness = 260,
  springDamping = 28,

  loop = true,
  autoAdvance = false,
  intervalMs = 3000,
  pauseOnHover = true,

  showDots = true,
  showArrows = true,
  className,

  onChangeIndex,
  onCardClick,
  renderCard,
}: CardStackProps<T>) {
  const reduceMotion = useReducedMotion();
  const len = items.length;

  const [active, setActive] = React.useState(() => wrapIndex(initialIndex, len));
  const [hovering, setHovering] = React.useState(false);
  const swipeRef = React.useRef<{
    startX: number;
    startY: number;
    startTime: number;
    pointerId: number | null;
    active: boolean;
  }>({ startX: 0, startY: 0, startTime: 0, pointerId: null, active: false });
  const didSwipeRef = React.useRef(false);

  React.useEffect(() => {
    setActive((a) => wrapIndex(a, len));
  }, [len]);

  React.useEffect(() => {
    if (!len) return;
    onChangeIndex?.(active, items[active]!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const maxOffset = Math.max(0, Math.floor(maxVisible / 2));

  const cardSpacing = Math.max(10, Math.round(cardWidth * (1 - overlap)));
  const stepDeg = maxOffset > 0 ? spreadDeg / maxOffset : 0;

  const canGoPrev = loop || active > 0;
  const canGoNext = loop || active < len - 1;

  const prev = React.useCallback(() => {
    if (!len || !canGoPrev) return;
    setActive((a) => wrapIndex(a - 1, len));
  }, [canGoPrev, len]);

  const next = React.useCallback(() => {
    if (!len || !canGoNext) return;
    setActive((a) => wrapIndex(a + 1, len));
  }, [canGoNext, len]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  };

  React.useEffect(() => {
    if (!autoAdvance || reduceMotion || !len) return;
    if (pauseOnHover && hovering) return;

    const id = window.setInterval(
      () => {
        if (loop || active < len - 1) next();
      },
      Math.max(700, intervalMs)
    );

    return () => window.clearInterval(id);
  }, [autoAdvance, intervalMs, hovering, pauseOnHover, reduceMotion, len, loop, active, next]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    didSwipeRef.current = false;
    swipeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      pointerId: e.pointerId,
      active: true,
    };
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current;
    if (!s.active || s.pointerId !== e.pointerId) return;
    s.active = false;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    const elapsed = Math.max(1, performance.now() - s.startTime);
    const vx = Math.abs(dx) / elapsed;

    // Trigger swipe if horizontal travel dominates vertical scroll intent
    if (Math.abs(dx) > Math.abs(dy) * 1.1 && (Math.abs(dx) > 36 || vx > 0.35)) {
      didSwipeRef.current = true;
      if (dx < 0) next();
      else prev();
    }
  };

  const onPointerCancel = () => {
    swipeRef.current.active = false;
  };

  if (!len) return null;

  const activeItem = items[active]!;

  return (
    <div
      className={cn('w-full', className)}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Stage */}
      <div
        className="relative w-full focus-visible:outline-none cursor-grab active:cursor-grabbing"
        style={{ height: Math.max(380, cardHeight + 104), touchAction: 'pan-y' }}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        role="region"
        aria-roledescription="carousel"
        aria-label="Service capabilities"
      >
        {/* Warm restrained spotlight behind the center card */}
        <div
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-52 w-[48%] rounded-full blur-3xl"
          style={{ background: 'rgba(212, 175, 106, 0.08)' }}
          aria-hidden="true"
        />
        {/* Grounded contact shadow beneath the deck */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-16 w-[68%] rounded-full blur-2xl"
          style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 72%)' }}
          aria-hidden="true"
        />

        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: `${perspectivePx}px`, transformStyle: 'preserve-3d' }}
        >
          <AnimatePresence initial={false}>
            {items.map((item, i) => {
              const off = signedOffset(i, active, len, loop);
              const abs = Math.abs(off);
              const visible = abs <= maxOffset;

              if (!visible) return null;

              const rotateZ = off * (stepDeg * 0.42);
              const rotateY = -off * (maxOffset > 1 ? 14 : 8);
              const x = off * cardSpacing;
              const y = abs * 16 + 6;
              const z = -abs * depthPx;

              const isActive = off === 0;
              const scale = isActive ? activeScale : Math.max(0.82, inactiveScale - (abs - 1) * 0.05);
              const lift = isActive ? -activeLiftPx : 0;
              const rotateX = isActive ? 0 : tiltXDeg * 0.35;
              const zIndex = 100 - abs * 10;
              const opacity = isActive ? 1 : abs === 1 ? 0.96 : Math.max(0.82, 0.94 - (abs - 1) * 0.08);

              return (
                <motion.div
                  key={item.id}
                  className={cn(
                    'absolute rounded-[20px]',
                    'will-change-transform select-none',
                    isActive ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                  )}
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    zIndex,
                    transformStyle: 'preserve-3d',
                    transformOrigin: 'center bottom',
                  }}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: y + 36,
                          x,
                          z: z - 80,
                          rotateZ,
                          rotateY,
                          rotateX,
                          scale: scale * 0.95,
                        }
                  }
                  animate={{
                    opacity,
                    x,
                    y: y + lift,
                    z,
                    rotateZ,
                    rotateY,
                    rotateX,
                    scale,
                  }}
                  exit={{ opacity: 0, scale: 0.9, z: -depthPx * 2 }}
                  transition={{
                    type: 'spring',
                    stiffness: springStiffness,
                    damping: springDamping,
                  }}
                  onClick={() => {
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    if (!isActive) {
                      setActive(i);
                    }
                    onCardClick?.(item, i, isActive);
                  }}
                >
                  {renderCard ? (
                    renderCard(item, { active: isActive, offset: off })
                  ) : (
                    <DefaultFanCard item={item} active={isActive} />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls: Arrows + Dots centered at bottom */}
      {showDots || showArrows ? (
        <div className="mt-8 flex items-center justify-center gap-4">
          {showArrows && (
            <button
              type="button"
              onClick={prev}
              disabled={!canGoPrev}
              aria-label="Previous capability"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-white/[0.04] text-[#DFC8A2] transition-colors hover:border-[#D4AF6A] hover:bg-[#D4AF6A] hover:text-[#0B0C0F] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          {showDots && (
            <div className="flex items-center gap-2">
              {items.map((it, idx) => {
                const on = idx === active;
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setActive(idx)}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300 cursor-pointer',
                      on
                        ? 'w-7 bg-[#D4AF6A] shadow-[0_0_12px_rgba(212,175,106,0.5)]'
                        : 'w-2 bg-[#DFC8A2]/25 hover:bg-[#DFC8A2]/55'
                    )}
                    aria-label={`Go to ${it.title}`}
                    aria-current={on ? 'true' : undefined}
                  />
                );
              })}
            </div>
          )}

          {showArrows && (
            <button
              type="button"
              onClick={next}
              disabled={!canGoNext}
              aria-label="Next capability"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/30 bg-white/[0.04] text-[#DFC8A2] transition-colors hover:border-[#D4AF6A] hover:bg-[#D4AF6A] hover:text-[#0B0C0F] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {activeItem.href ? (
            <a
              href={activeItem.href}
              target="_blank"
              rel="noreferrer"
              className="text-[#DFC8A2]/70 hover:text-[#DFC8A2] transition-colors"
              aria-label="Open link"
            >
              <SquareArrowOutUpRight className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function DefaultFanCard({ item }: { item: CardStackItem; active: boolean }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0">
        {item.imageSrc ? (
          <img
            src={item.imageSrc}
            alt={item.title}
            className="h-full w-full object-cover"
            draggable={false}
            loading="eager"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#14161D] text-sm text-[#A9AAB4]">
            No image
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <div className="relative z-10 flex h-full flex-col justify-end p-5">
        <div className="truncate text-lg font-semibold text-white">{item.title}</div>
        {item.description ? (
          <div className="mt-1 line-clamp-2 text-sm text-white/80">{item.description}</div>
        ) : null}
      </div>
    </div>
  );
}
