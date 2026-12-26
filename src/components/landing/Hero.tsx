import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { trackSeoEvent } from '@/lib/analytics';

export interface HeroProps {
  /** Fallback poster image served from public/assets/duokarma-poster.jpg */
  posterSrc?: string;
  /** Base URL for pre-extracted WebP frame sequence (frame_000.webp .. frame_NNN.webp) */
  frameBasePath?: string;
  /** Number of frames in the WebP sequence */
  frameCount?: number;
}

const DEFAULT_POSTER_SRC = '/assets/duokarma-poster.jpg';
const DEFAULT_FRAME_BASE = '/assets/hero-frames';
const DEFAULT_FRAME_COUNT = 240;

const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

const lerp = (start: number, end: number, factor: number): number =>
  start + (end - start) * factor;

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

type DrawableFrame = HTMLImageElement | ImageBitmap;

function getFrameSize(img: DrawableFrame): { w: number; h: number } {
  if ('naturalWidth' in img) {
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
  }
  return { w: img.width, h: img.height };
}

/**
 * Draw an image or ImageBitmap onto a canvas using object-fit: cover.
 * Supports dynamic horizontal/vertical focal points (0..1) so portrait
 * screens keep the key subject framed as the camera moves across frames.
 */
function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: DrawableFrame,
  canvasWidth: number,
  canvasHeight: number,
  focusX = 0.5,
  focusY = 0.5
) {
  const { w: imgW, h: imgH } = getFrameSize(img);
  if (!imgW || !imgH || !canvasWidth || !canvasHeight) return;

  const imgRatio = imgW / imgH;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawW = canvasWidth;
  let drawH = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasRatio > imgRatio) {
    drawH = canvasWidth / imgRatio;
    offsetY = (canvasHeight - drawH) * clamp(focusY, 0, 1);
  } else {
    drawW = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawW) * clamp(focusX, 0, 1);
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Full-bleed scroll-scrubbed hero for DuoKarma (all devices).
 *
 * Uses a pre-extracted 240-frame WebP sequence on a GPU-composited <canvas>
 * rendered full-bleed (`cover`) on every screen size with adaptive focal
 * framing on portrait viewports so there are never letterbox bars or clipped
 * headlines. Falls back to the static poster under prefers-reduced-motion.
 */
export const Hero = React.memo(function Hero({
  posterSrc = DEFAULT_POSTER_SRC,
  frameBasePath = DEFAULT_FRAME_BASE,
  frameCount = DEFAULT_FRAME_COUNT,
}: HeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage3DRef = useRef<HTMLDivElement>(null);
  const introCopyRef = useRef<HTMLDivElement>(null);
  const finalHeadlineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(motionMq.matches);
    };

    sync();
    motionMq.addEventListener('change', sync);

    return () => {
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  const useScrollScrub = !prefersReducedMotion;

  // Scroll-scrubbed WebP canvas frame sequence + subtle 3D perspective depth (desktop & mobile)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !useScrollScrub) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let rafId: number | null = null;
    let isDisposed = false;
    let targetProgress = 0;
    let smoothProgress = 0;
    let lastDrawnIndex = -1;
    let lastFocusX = -1;
    let lastTickTime = 0;
    let isCompactViewport = false;

    const frames: Array<DrawableFrame | null> = new Array(frameCount).fill(null);

    const getStageSize = () => {
      const parent = canvas.parentElement;
      if (parent && parent.clientWidth > 0 && parent.clientHeight > 0) {
        return { width: parent.clientWidth, height: parent.clientHeight };
      }
      return { width: window.innerWidth, height: window.innerHeight };
    };

    const getFocusX = (p: number): number => {
      // On landscape screens cover fills horizontally with minimal crop, so center.
      // On portrait/narrow screens, pan smoothly from the sunlit desk (0.50) to
      // the engineer silhouette at the left of the frame (0.04) so the person
      // stays completely visible instead of being cropped off the left edge.
      if (!isCompactViewport) return 0.5;
      const panT = easeOutCubic(clamp((p - 0.52) / 0.36, 0, 1));
      return lerp(0.5, 0.04, panT);
    };

    const resizeCanvas = () => {
      const { width, height } = getStageSize();
      isCompactViewport = height > width || width < 768;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      lastDrawnIndex = -1;
      drawFrame(Math.round(smoothProgress * (frameCount - 1)));
    };

    const findNearestLoadedFrame = (targetIdx: number): { frame: DrawableFrame; exact: boolean } | null => {
      const direct = frames[targetIdx];
      if (direct) return { frame: direct, exact: true };

      for (let offset = 1; offset < frameCount; offset++) {
        const left = targetIdx - offset;
        if (left >= 0 && frames[left]) {
          return { frame: frames[left]!, exact: false };
        }
        const right = targetIdx + offset;
        if (right < frameCount && frames[right]) {
          return { frame: frames[right]!, exact: false };
        }
      }
      return null;
    };

    const drawFrame = (index: number) => {
      const clampedIdx = clamp(index, 0, frameCount - 1);
      const focusX = getFocusX(smoothProgress);
      if (clampedIdx === lastDrawnIndex && Math.abs(focusX - lastFocusX) < 0.001) return;
      const found = findNearestLoadedFrame(clampedIdx);
      if (!found) return;
      drawImageFitted(
        ctx,
        found.frame,
        canvas.width,
        canvas.height,
        focusX,
        0.5
      );
      if (found.exact) {
        lastDrawnIndex = clampedIdx;
        lastFocusX = focusX;
      }
    };

    const computeScrollProgress = (): number => {
      const rect = container.getBoundingClientRect();
      const { height: stageHeight } = getStageSize();
      const scrollableDistance = Math.max(1, container.offsetHeight - stageHeight);
      return clamp(-rect.top / scrollableDistance, 0, 1);
    };

    const applyVisualTransforms = (p: number) => {
      const midWave = Math.sin(p * Math.PI);

      // Keep both resting frames (p=0 and p=1) completely flat and pixel-sharp
      // (no GPU bilinear resampling blur on vertical architectural lines).
      // Subtle 3D perspective tilt sweeps smoothly on desktop during mid-scroll.
      if (stage3DRef.current) {
        if (isCompactViewport || midWave < 0.004) {
          stage3DRef.current.style.transform = 'none';
        } else {
          const rotateX = midWave * 1.4;
          const rotateY = midWave * -0.9;
          const scale = 1 + midWave * 0.025;
          stage3DRef.current.style.transform =
            `perspective(1400px) rotateX(${rotateX.toFixed(3)}deg) ` +
            `rotateY(${rotateY.toFixed(3)}deg) scale(${scale.toFixed(4)}) translateZ(0)`;
        }
      }

      // Opening statement fades cleanly early in scroll
      if (introCopyRef.current) {
        const introFade = 1 - clamp((p - 0.05) / 0.18, 0, 1);
        const introY = lerp(0, -18, clamp(p / 0.24, 0, 1));
        introCopyRef.current.style.opacity = introFade.toFixed(3);
        introCopyRef.current.style.transform = `translate3d(0, ${introY.toFixed(1)}px, 0)`;
        introCopyRef.current.style.pointerEvents = introFade > 0.2 ? 'auto' : 'none';
      }

      // Closing headline settles crisply in the final stretch
      if (finalHeadlineRef.current) {
        const revealRaw = clamp((p - 0.58) / 0.28, 0, 1);
        const reveal = easeOutCubic(revealRaw);
        const headlineY = lerp(24, 0, reveal);
        finalHeadlineRef.current.style.opacity = reveal.toFixed(3);
        finalHeadlineRef.current.style.transform = `translate3d(0, ${headlineY.toFixed(1)}px, 0)`;
        finalHeadlineRef.current.style.pointerEvents = reveal > 0.45 ? 'auto' : 'none';
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    const tick = (now: number) => {
      if (isDisposed) return;

      // Frame-rate independent exponential smoothing (silky across 60/120/144Hz)
      const dt = lastTickTime > 0 ? Math.min(0.05, Math.max(0.001, (now - lastTickTime) / 1000)) : 1 / 60;
      lastTickTime = now;

      const ease = 1 - Math.exp(-7.2 * dt);
      const delta = targetProgress - smoothProgress;
      smoothProgress = Math.abs(delta) < 0.00025 ? targetProgress : smoothProgress + delta * ease;

      applyVisualTransforms(smoothProgress);
      drawFrame(Math.round(smoothProgress * (frameCount - 1)));

      if (Math.abs(targetProgress - smoothProgress) >= 0.00025) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTickTime = 0;
      }
    };

    const scheduleTick = () => {
      if (isDisposed) return;
      if (rafId === null) {
        lastTickTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetProgress = computeScrollProgress();
      scheduleTick();
    };

    const onResize = () => {
      resizeCanvas();
      targetProgress = computeScrollProgress();
      applyVisualTransforms(smoothProgress);
      scheduleTick();
    };

    // Progressive loading order: endpoints, then coarse keyframes, then dense fill.
    // On save-data / slow connections / low-memory devices, stride by 2–4 frames
    // to dramatically cut bandwidth & decoded ImageBitmap RAM while keeping smooth scrubbing.
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const isSmall = window.innerWidth < 768;
    const saveData = Boolean(nav.connection?.saveData);
    const effectiveType = nav.connection?.effectiveType ?? '';
    const isSlowNet = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
    const isLowMem = (nav.deviceMemory ?? 4) <= 2;
    const frameStride = saveData || isSlowNet ? 4 : isLowMem || isSmall ? 2 : 1;

    const loadOrder: number[] = [];
    const seen = new Set<number>();
    const addIndex = (i: number) => {
      if (i >= 0 && i < frameCount && !seen.has(i)) {
        seen.add(i);
        loadOrder.push(i);
      }
    };
    addIndex(0);
    addIndex(frameCount - 1);
    for (let i = 0; i < frameCount; i += 16) addIndex(i);
    for (let i = 0; i < frameCount; i += 8) addIndex(i);
    for (let i = 0; i < frameCount; i += 4) addIndex(i);
    if (frameStride <= 2) {
      for (let i = 0; i < frameCount; i += 2) addIndex(i);
    }
    if (frameStride === 1) {
      for (let i = 0; i < frameCount; i++) addIndex(i);
    }

    let cursor = 0;
    const CONCURRENCY = saveData || isSlowNet ? 2 : isSmall ? 3 : 4;
    const canUseBitmap = typeof createImageBitmap === 'function';
    let preloadTimer: number | null = null;
    let bulkStarted = false;

    const storeFrame = (idx: number, frame: DrawableFrame) => {
      if (isDisposed) {
        if ('close' in frame) frame.close();
        return;
      }
      frames[idx] = frame;
      if (idx === 0) {
        setCanvasReady(true);
      }
      const currentIdx = Math.round(smoothProgress * (frameCount - 1));
      if (idx === currentIdx || lastDrawnIndex === -1) {
        lastDrawnIndex = -1;
        drawFrame(currentIdx);
      }
    };

    const loadSingleFrame = (idx: number, onDone?: () => void) => {
      if (isDisposed) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (isDisposed) return;
        if (canUseBitmap) {
          createImageBitmap(img)
            .then((bitmap) => storeFrame(idx, bitmap))
            .catch(() => storeFrame(idx, img))
            .finally(() => onDone?.());
        } else {
          storeFrame(idx, img);
          onDone?.();
        }
      };
      img.onerror = () => {
        if (!isDisposed) onDone?.();
      };
      img.src = `${frameBasePath}/frame_${String(idx).padStart(3, '0')}.webp`;
    };

    const loadNext = () => {
      if (isDisposed || cursor >= loadOrder.length) return;
      const idx = loadOrder[cursor++];
      loadSingleFrame(idx, loadNext);
    };

    const startBulkPreload = () => {
      if (isDisposed || bulkStarted) return;
      bulkStarted = true;
      for (let i = 0; i < CONCURRENCY; i++) {
        loadNext();
      }
    };

    resizeCanvas();
    targetProgress = computeScrollProgress();
    smoothProgress = targetProgress;
    applyVisualTransforms(smoothProgress);

    // Load only frame 0 immediately so the intro curtain gets full GPU/CPU headroom;
    // start bulk 240-frame preloading shortly after (or instantly on first scroll).
    loadSingleFrame(loadOrder[cursor++]);
    preloadTimer = window.setTimeout(startBulkPreload, 1100);

    const onScrollStartBulk = () => {
      startBulkPreload();
      onScroll();
    };

    window.addEventListener('scroll', onScrollStartBulk, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      isDisposed = true;
      if (preloadTimer !== null) {
        window.clearTimeout(preloadTimer);
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        if (f && 'close' in f) {
          f.close();
        }
        frames[i] = null;
      }
      window.removeEventListener('scroll', onScrollStartBulk);
      window.removeEventListener('resize', onResize);
    };
  }, [useScrollScrub, frameBasePath, frameCount]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={containerRef}
      aria-label="DuoKarma Hero"
      className={`relative w-full bg-[#09090B] ${
        useScrollScrub ? 'h-[240vh] md:h-[310vh]' : 'h-[100svh] min-h-[560px]'
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Sticky Full-Bleed Viewport Stage */}
      <div className="sticky top-0 h-[100svh] md:h-screen w-full overflow-hidden bg-[#09090B] flex items-center justify-center">
        {/* Layer 1: GPU-Composited 3D Perspective Stage */}
        <div
          ref={stage3DRef}
          className="relative w-full h-full will-change-transform bg-[#09090B]"
          style={{
            transform: 'none',
          }}
        >
          {/* Fallback Poster Image (instant FCP & reduced-motion safety) */}
          <img
            src={posterSrc}
            alt="DuoKarma architectural engineering studio"
            width={1920}
            height={1080}
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center select-none"
          />

          {/* Scroll-Scrubbed WebP Frame Sequence Canvas (All Devices) */}
          {useScrollScrub && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Layer 2: Responsive scrims preserving video clarity & text legibility on all screens */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'radial-gradient(ellipse 92% 88% at 50% 50%, rgba(9, 9, 11, 0) 48%, rgba(9, 9, 11, 0.45) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] md:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 9, 11, 0.72) 0%, rgba(9, 9, 11, 0.36) 28%, rgba(9, 9, 11, 0.08) 52%, rgba(9, 9, 11, 0.48) 72%, rgba(9, 9, 11, 0.88) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] hidden md:block"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 9, 11, 0.24) 0%, rgba(9, 9, 11, 0) 16%, rgba(9, 9, 11, 0) 82%, rgba(9, 9, 11, 0.58) 100%)',
          }}
        />

        {/* Layer 3A: Opening Editorial Anchor */}
        {useScrollScrub && (
          <div
            ref={introCopyRef}
            className="absolute inset-0 z-[5] flex items-start md:items-center pt-24 sm:pt-28 md:pt-0 px-5 sm:px-10 md:px-16 lg:px-20 will-change-transform"
          >
            <div className="w-full max-w-[380px] sm:max-w-[440px] md:pt-6">
              <div className="flex items-center gap-3">
                <span className="inline-block w-7 sm:w-8 h-px bg-[#D4AF6A]" aria-hidden="true" />
                <p
                  className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.28em] sm:tracking-[0.32em] text-[#D8D1C4]"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  DuoKarma
                </p>
              </div>

              <h2
                className="mt-3.5 md:mt-5 text-[#F5F0E6] font-light tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(1.85rem, 4.4vw, 3.4rem)',
                  lineHeight: 1.08,
                  textShadow: '0 2px 24px rgba(9, 9, 11, 0.65)',
                }}
              >
                Engineering
                <span className="block italic font-light text-[#E6D3B1] mt-1">
                  what comes next.
                </span>
              </h2>

              <p
                className="mt-3 md:mt-5 text-[13.5px] sm:text-[15px] leading-[1.65] text-[#E6E0D4]/90 font-light max-w-[360px] sm:max-w-[380px]"
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  textShadow: '0 1px 16px rgba(9, 9, 11, 0.65)',
                }}
              >
                Custom software, SaaS platforms, and enterprise systems built for enduring performance.
              </p>
            </div>
          </div>
        )}

        {/* Layer 3B: Primary Headline */}
        <div
          ref={finalHeadlineRef}
          className={`absolute inset-0 z-[6] flex items-end md:items-center pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:pb-20 md:pb-0 ${
            useScrollScrub
              ? 'justify-start md:justify-end px-5 sm:px-10 md:px-16 lg:px-24 opacity-0'
              : 'justify-start sm:justify-center md:justify-end px-5 sm:px-12 md:px-16 lg:px-24 opacity-100'
          } will-change-transform`}
          style={{
            pointerEvents: useScrollScrub ? 'none' : 'auto',
          }}
        >
          <div className="w-full max-w-[440px] sm:max-w-[520px] md:max-w-[490px] lg:max-w-[540px] text-left">
            <div className="flex items-center gap-3 mb-3 md:mb-5">
              <span className="inline-block w-7 sm:w-8 h-px bg-[#D4AF6A]" aria-hidden="true" />
              <span
                className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.28em] sm:tracking-[0.32em] text-[#D8D1C4]"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                DuoKarma
              </span>
            </div>

            <h1
              className="text-[#F5F0E6] font-light tracking-[-0.025em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(2.05rem, 5.2vw, 4.4rem)',
                lineHeight: 1.05,
                textShadow: '0 4px 28px rgba(9, 9, 11, 0.72)',
              }}
            >
              Your vision,
              <span className="block italic font-light text-[#E6D3B1] mt-1">
                engineered.
              </span>
            </h1>

            <p
              className="mt-3.5 md:mt-6 text-[13.5px] sm:text-[15.5px] leading-[1.65] text-[#E6E0D4]/90 font-light max-w-[420px]"
              style={{
                fontFamily: "'Montserrat', sans-serif",
                textShadow: '0 1px 16px rgba(9, 9, 11, 0.65)',
              }}
            >
              We design and build custom software, SaaS platforms, and intelligent systems that scale with your business.
            </p>

            <div className="mt-5 md:mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-8">
              <button
                type="button"
                onClick={() => {
                  trackSeoEvent('project_click', { source: 'hero_explore_work' });
                  scrollToSection('folio');
                }}
                style={{ fontFamily: "'Montserrat', sans-serif" }}
                className="group inline-flex items-center gap-2.5 sm:gap-3 h-10 md:h-11 px-5 sm:px-7 rounded-full bg-[#F5F0E6] hover:bg-[#E8E0D0] text-[#09090B] text-[12.5px] md:text-[13px] font-medium tracking-[0.02em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6D3B1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>Explore Our Work</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.7}
                  className="text-[#2A1E17] transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  trackSeoEvent('contact_click', { method: 'cta', location: 'hero_section' });
                  scrollToSection('footer');
                }}
                style={{ fontFamily: "'Montserrat', sans-serif" }}
                className="group inline-flex items-center gap-2 py-2 text-[12.5px] md:text-[13px] font-normal tracking-[0.02em] text-[#F5F0E6]/90 hover:text-[#E6D3B1] border-b border-[#F5F0E6]/25 hover:border-[#D4AF6A] transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:border-[#D4AF6A]"
              >
                <span>Start a Conversation</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.5}
                  className="text-[#D4AF6A] transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Hairline Scrub Progress Bar */}
        {useScrollScrub && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] z-[7] bg-[#141417]/80"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#D4AF6A]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        )}
      </div>
    </section>
  );
});
