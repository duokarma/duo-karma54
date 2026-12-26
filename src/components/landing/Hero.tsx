import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { trackSeoEvent } from '@/lib/analytics';

export interface HeroProps {
  /** Local MP4 asset used for mobile / low-power autoplay fallback */
  videoSrc?: string;
  /** Fallback poster image served from public/assets/duokarma-poster.jpg */
  posterSrc?: string;
  /** Base URL for pre-extracted WebP frame sequence (frame_000.webp .. frame_NNN.webp) */
  frameBasePath?: string;
  /** Number of frames in the WebP sequence */
  frameCount?: number;
}

const DEFAULT_VIDEO_SRC = '/assets/duokarma-hero.mp4';
const DEFAULT_POSTER_SRC = '/assets/duokarma-poster.jpg';
const DEFAULT_FRAME_BASE = '/assets/hero-frames';
const DEFAULT_FRAME_COUNT = 240;

const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

const lerp = (start: number, end: number, factor: number): number =>
  start + (end - start) * factor;

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

function isLowPowerOrMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const smallViewport = window.matchMedia('(max-width: 767px)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2;
  return smallViewport || coarsePointer || lowCores;
}

type DrawableFrame = HTMLImageElement | ImageBitmap;

function getFrameSize(img: DrawableFrame): { w: number; h: number } {
  if ('naturalWidth' in img) {
    return { w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
  }
  return { w: img.width, h: img.height };
}

/**
 * Draw an image or ImageBitmap onto a canvas using object-fit: cover semantics.
 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: DrawableFrame,
  canvasWidth: number,
  canvasHeight: number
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
    offsetY = (canvasHeight - drawH) * 0.5;
  } else {
    drawW = canvasHeight * imgRatio;
    offsetX = (canvasWidth - drawW) * 0.5;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * Full-bleed 16:9 scroll-scrubbed hero for DuoKarma.
 *
 * Uses a pre-extracted WebP frame sequence on a GPU-composited <canvas>
 * for instant, jitter-free 60/120fps scrubbing in both directions (zero
 * H.264 decoder stalls). Falls back to muted looping MP4 on mobile/low-power
 * and static poster under prefers-reduced-motion.
 */
export const Hero = React.memo(function Hero({
  videoSrc = DEFAULT_VIDEO_SRC,
  posterSrc = DEFAULT_POSTER_SRC,
  frameBasePath = DEFAULT_FRAME_BASE,
  frameCount = DEFAULT_FRAME_COUNT,
}: HeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stage3DRef = useRef<HTMLDivElement>(null);
  const introCopyRef = useRef<HTMLDivElement>(null);
  const finalHeadlineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [fallbackMode, setFallbackMode] = useState<boolean>(() => isLowPowerOrMobile());
  const [canvasReady, setCanvasReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const pointerMq = window.matchMedia('(pointer: coarse)');

    const syncCapabilities = () => {
      setPrefersReducedMotion(motionMq.matches);
      setFallbackMode(isLowPowerOrMobile());
    };

    syncCapabilities();
    motionMq.addEventListener('change', syncCapabilities);
    mobileMq.addEventListener('change', syncCapabilities);
    pointerMq.addEventListener('change', syncCapabilities);

    return () => {
      motionMq.removeEventListener('change', syncCapabilities);
      mobileMq.removeEventListener('change', syncCapabilities);
      pointerMq.removeEventListener('change', syncCapabilities);
    };
  }, []);

  const useScrollScrub = !prefersReducedMotion && !fallbackMode;

  // Fallback playback (mobile / low-power): muted inline autoplay loop
  useEffect(() => {
    const video = videoRef.current;
    if (!video || useScrollScrub || prefersReducedMotion || videoFailed) return;

    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Silent fallback to poster if autoplay is blocked by power saver
      });
    }
  }, [useScrollScrub, prefersReducedMotion, videoFailed, videoSrc]);

  // Primary experience: instant WebP canvas frame-scrub + subtle 3D perspective depth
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
    let lastTickTime = 0;

    const frames: Array<DrawableFrame | null> = new Array(frameCount).fill(null);

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = window.innerWidth;
      const height = window.innerHeight;
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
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
      if (clampedIdx === lastDrawnIndex) return;
      const found = findNearestLoadedFrame(clampedIdx);
      if (!found) return;
      drawImageCover(ctx, found.frame, canvas.width, canvas.height);
      if (found.exact) {
        lastDrawnIndex = clampedIdx;
      }
    };

    const computeScrollProgress = (): number => {
      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(1, container.offsetHeight - window.innerHeight);
      return clamp(-rect.top / scrollableDistance, 0, 1);
    };

    const applyVisualTransforms = (p: number) => {
      const settle = easeOutCubic(clamp(p / 0.9, 0, 1));
      const midWave = Math.sin(p * Math.PI);

      // Subtle, crisp 3D tilt (stays lightweight for GPU compositing)
      const rotateX = lerp(1.6, 0, settle);
      const rotateY = lerp(-1.2, 0, settle) + midWave * 0.55;
      const scale = lerp(1.03, 1.0, settle);

      if (stage3DRef.current) {
        stage3DRef.current.style.transform =
          `perspective(1400px) rotateX(${rotateX.toFixed(3)}deg) ` +
          `rotateY(${rotateY.toFixed(3)}deg) scale(${scale.toFixed(4)}) translateZ(0)`;
      }

      // Opening whisper on left walnut slats fades early
      if (introCopyRef.current) {
        const introFade = 1 - clamp((p - 0.05) / 0.16, 0, 1);
        const introY = lerp(0, -20, clamp(p / 0.22, 0, 1));
        introCopyRef.current.style.opacity = introFade.toFixed(3);
        introCopyRef.current.style.transform = `translate3d(0, ${introY.toFixed(1)}px, 0)`;
        introCopyRef.current.style.pointerEvents = introFade > 0.2 ? 'auto' : 'none';
      }

      // Main headline settles crisply into right-hand obsidian wall
      if (finalHeadlineRef.current) {
        const revealRaw = clamp((p - 0.6) / 0.28, 0, 1);
        const reveal = easeOutCubic(revealRaw);
        const headlineY = lerp(26, 0, reveal);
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
      scheduleTick();
    };

    // Progressive loading order: endpoints, then coarse keyframes, then dense 24fps fill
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
    for (let i = 0; i < frameCount; i += 2) addIndex(i);
    for (let i = 0; i < frameCount; i++) addIndex(i);

    let cursor = 0;
    const CONCURRENCY = 6;
    const canUseBitmap = typeof createImageBitmap === 'function';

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

    const loadNext = () => {
      if (isDisposed || cursor >= loadOrder.length) return;
      const idx = loadOrder[cursor++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (isDisposed) return;
        if (canUseBitmap) {
          createImageBitmap(img)
            .then((bitmap) => storeFrame(idx, bitmap))
            .catch(() => storeFrame(idx, img))
            .finally(() => loadNext());
        } else {
          storeFrame(idx, img);
          loadNext();
        }
      };
      img.onerror = () => {
        if (!isDisposed) loadNext();
      };
      img.src = `${frameBasePath}/frame_${String(idx).padStart(3, '0')}.webp`;
    };

    resizeCanvas();
    targetProgress = computeScrollProgress();
    smoothProgress = targetProgress;
    applyVisualTransforms(smoothProgress);

    for (let i = 0; i < CONCURRENCY; i++) {
      loadNext();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      isDisposed = true;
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
      window.removeEventListener('scroll', onScroll);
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
        useScrollScrub ? 'h-[310vh]' : 'h-[100svh] min-h-[560px]'
      }`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Sticky Full-Bleed Viewport Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#09090B] flex items-center justify-center">
        {/* Layer 1: GPU-Composited 3D Perspective Stage */}
        <div
          ref={stage3DRef}
          className="relative w-full h-full will-change-transform"
          style={{
            transform: useScrollScrub
              ? 'perspective(1400px) rotateX(1.6deg) rotateY(-1.2deg) scale(1.03) translateZ(0)'
              : 'none',
          }}
        >
          {/* Fallback Poster Image (instant FCP & reduced-motion safety) */}
          <img
            src={posterSrc}
            alt="DuoKarma architectural engineering studio"
            width={1280}
            height={720}
            decoding="async"
            fetchPriority="high"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center select-none"
          />

          {/* Desktop Scroll-Scrub: Instant WebP Frame Sequence Canvas */}
          {useScrollScrub && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Mobile / Low-Power Fallback: Muted Inline Looping Video */}
          {!useScrollScrub && !prefersReducedMotion && !videoFailed && (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={posterSrc}
              preload="metadata"
              muted
              playsInline
              autoPlay
              loop
              disablePictureInPicture
              onLoadedMetadata={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onError={() => setVideoFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ transform: 'translateZ(0)' }}
            />
          )}
        </div>

        {/* Layer 2: Obsidian Edge Vignette & Dark Walnut Bottom Warmth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'radial-gradient(ellipse 84% 78% at 44% 50%, rgba(9, 9, 11, 0) 38%, rgba(9, 9, 11, 0.56) 78%, rgba(9, 9, 11, 0.90) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 9, 11, 0.42) 0%, rgba(9, 9, 11, 0) 20%, rgba(42, 30, 23, 0.14) 76%, rgba(9, 9, 11, 0.88) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              'linear-gradient(90deg, rgba(9, 9, 11, 0.34) 0%, rgba(9, 9, 11, 0) 30%, rgba(9, 9, 11, 0) 58%, rgba(9, 9, 11, 0.46) 100%)',
          }}
        />

        {/* Layer 4A: Opening Editorial Anchor (Desktop Scroll-Scrub only) */}
        {useScrollScrub && (
          <div
            ref={introCopyRef}
            className="absolute inset-0 z-[5] flex items-center px-8 sm:px-14 md:px-20 will-change-transform"
          >
            <div className="max-w-[440px] pt-6">
              <div className="flex items-center gap-3.5">
                <span className="inline-block w-8 h-px bg-[#D4AF6A]" aria-hidden="true" />
                <p
                  className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#D8D1C4]"
                  style={{ fontFamily: "'Montserrat', sans-serif" }}
                >
                  DuoKarma
                </p>
              </div>

              <h2
                className="mt-5 text-[#F5F0E6] font-light tracking-[-0.02em]"
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.4rem)',
                  lineHeight: 1.08,
                  textShadow: '0 2px 24px rgba(9, 9, 11, 0.55)',
                }}
              >
                Engineering
                <span className="block italic font-light text-[#E6D3B1] mt-1">
                  what comes next.
                </span>
              </h2>

              <p
                className="mt-5 text-[14px] sm:text-[15px] leading-[1.7] text-[#E6E0D4]/85 font-light max-w-[380px]"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                Custom software, SaaS platforms, and enterprise systems built for enduring performance.
              </p>
            </div>
          </div>
        )}

        {/* Layer 4B: Primary Headline — Anchored in Right-Hand Obsidian Negative Space */}
        <div
          ref={finalHeadlineRef}
          className={`absolute inset-0 z-[6] flex items-center ${
            useScrollScrub
              ? 'justify-end px-8 sm:px-14 md:px-20 lg:px-24 opacity-0'
              : 'justify-center md:justify-end px-6 sm:px-12 md:px-20 opacity-100'
          } will-change-transform`}
          style={{
            pointerEvents: useScrollScrub ? 'none' : 'auto',
          }}
        >
          <div className="w-full max-w-[540px] md:max-w-[490px] lg:max-w-[540px] text-left">
            <div className="flex items-center gap-3.5 mb-5">
              <span className="inline-block w-8 h-px bg-[#D4AF6A]" aria-hidden="true" />
              <span
                className="text-[11px] font-medium uppercase tracking-[0.32em] text-[#D8D1C4]"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                DuoKarma
              </span>
            </div>

            <h1
              className="text-[#F5F0E6] font-light tracking-[-0.025em]"
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: 'clamp(2.4rem, 4.8vw, 4.4rem)',
                lineHeight: 1.05,
                textShadow: '0 4px 28px rgba(9, 9, 11, 0.65)',
              }}
            >
              Your vision,
              <span className="block italic font-light text-[#E6D3B1] mt-1">
                engineered.
              </span>
            </h1>

            <p
              className="mt-6 text-[14.5px] sm:text-[15.5px] leading-[1.72] text-[#E6E0D4]/82 font-light max-w-[430px]"
              style={{ fontFamily: "'Montserrat', sans-serif" }}
            >
              We design and build custom software, SaaS platforms, and intelligent systems that scale with your business.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5 sm:gap-8">
              <button
                type="button"
                onClick={() => {
                  trackSeoEvent('project_click', { source: 'hero_explore_work' });
                  scrollToSection('folio');
                }}
                style={{ fontFamily: "'Montserrat', sans-serif" }}
                className="group inline-flex items-center gap-3 h-11 px-7 rounded-full bg-[#F5F0E6] hover:bg-[#E8E0D0] text-[#09090B] text-[13px] font-medium tracking-[0.02em] transition-all duration-300 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6D3B1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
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
                className="group inline-flex items-center gap-2 py-2 text-[13px] font-normal tracking-[0.02em] text-[#F5F0E6]/90 hover:text-[#E6D3B1] border-b border-[#F5F0E6]/25 hover:border-[#D4AF6A] transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:border-[#D4AF6A]"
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
