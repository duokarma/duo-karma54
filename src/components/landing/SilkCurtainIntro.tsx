import React, { useEffect, useRef, useState, useCallback } from 'react';
import { recordRenderError, updateRenderDiagnostics } from '@/lib/render-diagnostics';

interface SilkCurtainIntroProps {
  onComplete: () => void;
}

type CurtainMode = 'auto' | 'drag' | 'open';

const SEGMENTS = 28;

function sampleAutoPull(t: number): number {
  if (t < 0.16) return 0;
  if (t < 0.5) {
    const p = (t - 0.16) / 0.34;
    return 0.06 * Math.sin(p * Math.PI * 0.5);
  }
  if (t < 2.9) {
    const p = (t - 0.5) / 2.4;
    const ease = 1 - Math.pow(1 - p, 2.8);
    const ripple = Math.sin(p * Math.PI * 2.0) * 0.02 * (1 - p);
    return Math.min(1.05, 0.06 + ease * 0.99 + ripple);
  }
  return 1.05;
}

export function SilkCurtainIntro({ onComplete }: SilkCurtainIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brandLockupRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<CurtainMode>('auto');
  const [revealed, setRevealed] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [showDragHint, setShowDragHint] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [useCssFallback, setUseCssFallback] = useState(false);
  const [cssOpened, setCssOpened] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const dismissTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    mode: 'auto' as CurtainMode,
    autoTime: 0,
    pullProgress: 0,
    targetProgress: 0,
    velocity: 0,
    gripY: 0.42,
    targetGripY: 0.42,
    isDragging: false,
    dragStartX: 0,
    dragStartProgress: 0,
    revealed: false,
    userInteracted: false,
    autoExitStarted: false,
    edgeOffsets: new Array<number>(SEGMENTS + 1).fill(0),
    edgeVelocities: new Array<number>(SEGMENTS + 1).fill(0),
  });

  const dismissIntro = useCallback(
    (immediate = false) => {
      if (stateRef.current.autoExitStarted) return;
      stateRef.current.autoExitStarted = true;
      updateRenderDiagnostics({ silkCurtainStatus: 'completed' });
      setExiting(true);
      const delay = immediate ? 0 : 320;
      dismissTimerRef.current = window.setTimeout(() => {
        document.body.style.overflow = '';
        onComplete();
      }, delay);
    },
    [onComplete]
  );

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionMq.matches) {
      dismissIntro(true);
    }
    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        dismissIntro(true);
      }
    };
    motionMq.addEventListener('change', onMotionChange);

    // Hard fallback timeout (2.5s): always clear loader even if rAF/CSS animations are paused or skipped
    const hardFallbackTimer = window.setTimeout(() => {
      dismissIntro();
    }, 2500);

    return () => {
      document.body.style.overflow = '';
      motionMq.removeEventListener('change', onMotionChange);
      window.clearTimeout(hardFallbackTimer);
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
    };
  }, [dismissIntro]);

  // Adaptive CSS fallback lifecycle when 2D canvas is unavailable or errors
  useEffect(() => {
    if (!useCssFallback) return;
    updateRenderDiagnostics({ silkCurtainStatus: 'css-fallback' });
    const startRaf = requestAnimationFrame(() => {
      setCssOpened(true);
      stateRef.current.revealed = true;
      setRevealed(true);
    });
    const doneTimer = window.setTimeout(() => {
      dismissIntro();
    }, 2100);
    return () => {
      cancelAnimationFrame(startRaf);
      window.clearTimeout(doneTimer);
    };
  }, [useCssFallback, dismissIntro]);

  useEffect(() => {
    if (useCssFallback) return;

    // Reset state cleanly for React StrictMode double-invocation
    const s = stateRef.current;
    s.mode = 'auto';
    s.autoTime = 0;
    s.pullProgress = 0;
    s.targetProgress = 0;
    s.velocity = 0;
    s.gripY = 0.42;
    s.targetGripY = 0.42;
    s.isDragging = false;
    s.revealed = false;
    s.userInteracted = false;
    s.autoExitStarted = false;
    s.edgeOffsets.fill(0);
    s.edgeVelocities.fill(0);
    exitTimerRef.current = null;
    setMode('auto');
    setRevealed(false);

    const canvas = canvasRef.current;
    if (!canvas) {
      setUseCssFallback(true);
      return;
    }

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch (err) {
      recordRenderError('SilkCurtain', err);
      ctx = null;
    }
    if (!ctx) {
      updateRenderDiagnostics({ silkCurtainStatus: 'css-fallback' });
      setUseCssFallback(true);
      return;
    }

    updateRenderDiagnostics({ silkCurtainStatus: 'canvas' });

    let W = 0;
    let H = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Safety guard: never leave visitor trapped if rAF is throttled/paused
    const safetyTimer = window.setTimeout(() => {
      if (!stateRef.current.autoExitStarted) {
        dismissIntro();
      }
    }, 2500);

    const onWindowPointerMove = (e: PointerEvent) => {
      if (stateRef.current.isDragging || !brandLockupRef.current || W === 0 || H === 0) return;
      const nx = (e.clientX / W - 0.5) * 2;
      const ny = (e.clientY / H - 0.5) * 2;
      brandLockupRef.current.style.transform = `rotateY(${nx * 6}deg) rotateX(${-ny * 5}deg)`;
    };
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    let lastTime = performance.now();
    let rafId = 0;

    const drawCurtain = (now: number) => {
      const s = stateRef.current;
      ctx.clearRect(0, 0, W, H);

      const baseLeftX = s.pullProgress * (W + 20);

      // 1. Soft diagonal cast shadow onto the revealed brand lockup
      ctx.save();
      const shadowGrad = ctx.createLinearGradient(baseLeftX - 110, 0, baseLeftX + 10, 0);
      shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.moveTo(baseLeftX - 110, 0);
      for (let i = 0; i <= SEGMENTS; i++) {
        ctx.lineTo(baseLeftX + s.edgeOffsets[i], (i / SEGMENTS) * H);
      }
      ctx.lineTo(baseLeftX - 110, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2. Main Obsidian Silk Curtain Path
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= SEGMENTS; i++) {
        const x = baseLeftX + s.edgeOffsets[i];
        const y = (i / SEGMENTS) * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(W + 60, H);
      ctx.lineTo(W + 60, 0);
      ctx.closePath();
      ctx.clip();

      const silkBase = ctx.createLinearGradient(baseLeftX, 0, W, 0);
      silkBase.addColorStop(0, '#141312');
      silkBase.addColorStop(0.18, '#0b0b0c');
      silkBase.addColorStop(0.55, '#111011');
      silkBase.addColorStop(1, '#080809');
      ctx.fillStyle = silkBase;
      ctx.fillRect(0, 0, W, H);

      const foldCount = 7;
      const curtainWidth = Math.max(40, W - baseLeftX + 60);
      for (let f = 0; f < foldCount; f++) {
        const t = f / foldCount;
        const foldX = baseLeftX + t * curtainWidth;
        const foldW = curtainWidth / foldCount;
        const sway = Math.sin(now * 0.0011 + f * 1.4) * (4 + s.pullProgress * 12);

        const foldGrad = ctx.createLinearGradient(
          foldX - foldW * 0.4 + sway,
          0,
          foldX + foldW * 0.6 + sway,
          0
        );
        foldGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
        foldGrad.addColorStop(0.45, 'rgba(210, 174, 110, 0.065)');
        foldGrad.addColorStop(0.65, 'rgba(245, 222, 175, 0.04)');
        foldGrad.addColorStop(1, 'rgba(0, 0, 0, 0.62)');

        ctx.fillStyle = foldGrad;
        ctx.fillRect(foldX - foldW * 0.4 + sway, 0, foldW, H);
      }
      ctx.restore();

      // 3. Woven Metallic Champagne-Gold Border Ribbon along the leading edge
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= SEGMENTS; i++) {
        const x = baseLeftX + s.edgeOffsets[i] + 2;
        const y = (i / SEGMENTS) * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      // Soft halo pass without expensive per-frame canvas shadowBlur
      ctx.strokeStyle = 'rgba(240, 215, 162, 0.22)';
      ctx.lineWidth = 10;
      ctx.stroke();

      const ribbonGrad = ctx.createLinearGradient(0, 0, 0, H);
      ribbonGrad.addColorStop(0, '#7c5f30');
      ribbonGrad.addColorStop(Math.max(0.05, Math.min(0.95, s.gripY)), '#f5dfa9');
      ribbonGrad.addColorStop(1, '#7c5f30');
      ctx.strokeStyle = ribbonGrad;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // 4. Subtle metallic clasp / grip indicator at gripY in drag mode
      if (s.mode === 'drag') {
        const idx = Math.round(s.gripY * SEGMENTS);
        const claspX = baseLeftX + (s.edgeOffsets[idx] || 0) + 4;
        const claspY = s.gripY * H;
        ctx.save();
        ctx.beginPath();
        ctx.arc(claspX, claspY, s.isDragging ? 9 : 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(240, 215, 162, 0.22)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#f0d7a2';
        ctx.stroke();
        ctx.restore();
      }
    };

    const animate = (now: number) => {
      const s = stateRef.current;
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      if (s.mode === 'auto') {
        s.autoTime += dt;
        s.targetProgress = sampleAutoPull(s.autoTime);
        s.targetGripY = 0.42 + Math.sin(s.autoTime * 1.7) * 0.04;

        if (
          !s.userInteracted &&
          !s.autoExitStarted &&
          (s.pullProgress >= 0.99 || s.autoTime > 4.5)
        ) {
          dismissIntro();
        }
      }

      if (
        s.mode === 'open' &&
        !s.autoExitStarted &&
        s.pullProgress >= 0.99 &&
        exitTimerRef.current === null
      ) {
        exitTimerRef.current = window.setTimeout(() => {
          dismissIntro();
        }, 250);
      }

      const stiffness = s.isDragging ? 26 : s.mode === 'auto' ? 12 : 14;
      const damping = s.isDragging ? 0.68 : 0.78;
      s.velocity += (s.targetProgress - s.pullProgress) * stiffness * dt;
      s.velocity *= Math.pow(damping, dt * 60);
      s.pullProgress += s.velocity * dt;
      s.pullProgress = Math.max(-0.02, Math.min(1.06, s.pullProgress));

      s.gripY += (s.targetGripY - s.gripY) * Math.min(1, dt * 10);

      if (s.pullProgress > 0.28 && !s.revealed) {
        s.revealed = true;
        setRevealed(true);
      } else if (s.pullProgress < 0.14 && s.revealed) {
        s.revealed = false;
        setRevealed(false);
      }

      for (let i = 0; i <= SEGMENTS; i++) {
        const normY = i / SEGMENTS;
        const distFromGrip = Math.abs(normY - s.gripY);
        const lag =
          Math.pow(distFromGrip, 1.45) * Math.max(-180, Math.min(180, -s.velocity * 185));
        const organicWave =
          Math.sin(normY * Math.PI * 3.1 + now * 0.0022) *
            (10 + s.pullProgress * 16) *
            Math.min(1, Math.abs(s.velocity) * 2.2 + 0.12) +
          Math.sin(normY * Math.PI * 6.0 - now * 0.0014) * 4;

        const targetOffset = lag + (s.pullProgress > 0.02 ? organicWave : 0);
        s.edgeVelocities[i] += (targetOffset - s.edgeOffsets[i]) * 38 * dt;
        s.edgeVelocities[i] *= Math.pow(0.72, dt * 60);
        s.edgeOffsets[i] += s.edgeVelocities[i] * dt;
      }

      try {
        drawCurtain(now);
      } catch (err) {
        recordRenderError('SilkCurtain', err);
        setUseCssFallback(true);
        return;
      }
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onWindowPointerMove);
    };
  }, [dismissIntro, useCssFallback]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.mode === 'open') return;
    if (s.mode !== 'drag') {
      s.mode = 'drag';
      setMode('drag');
    }
    s.userInteracted = true;
    s.isDragging = true;
    setIsDraggingUI(true);
    setShowDragHint(false);
    s.dragStartX = e.clientX;
    s.dragStartProgress = s.pullProgress;
    s.targetGripY = Math.max(0.12, Math.min(0.88, e.clientY / Math.max(1, window.innerHeight)));
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (!s.isDragging || s.mode !== 'drag') return;
    const deltaX = e.clientX - s.dragStartX;
    s.targetProgress = Math.max(
      0,
      Math.min(1.04, s.dragStartProgress + deltaX / Math.max(1, window.innerWidth * 0.85))
    );
    s.targetGripY = Math.max(0.12, Math.min(0.88, e.clientY / Math.max(1, window.innerHeight)));
  };

  const endDrag = () => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    setIsDraggingUI(false);
    if (s.pullProgress > 0.45) {
      s.mode = 'open';
      setMode('open');
      s.targetProgress = 1.05;
    } else {
      s.targetProgress = 0;
      setShowDragHint(true);
    }
  };

  const handleEnableDragMode = () => {
    const s = stateRef.current;
    s.userInteracted = true;
    s.mode = 'drag';
    s.targetProgress = 0;
    setMode('drag');
    setShowDragHint(true);
  };

  return (
    <div
      id="dk-silk-intro"
      className={`fixed inset-0 z-[9999] transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <style>{`
        #dk-silk-intro {
          --bg: #0c0c0e;
          --bg-glow: #1a1714;
          --gold-light: #f0d7a2;
          --gold-mid: #c8a263;
          --gold-dark: #7a5d2e;
          --text-main: #f4eee2;
          --text-muted: rgba(244, 238, 226, 0.58);
          --glass-bg: rgba(18, 17, 15, 0.65);
          --glass-border: rgba(226, 194, 134, 0.22);
          background-color: var(--bg);
          color: var(--text-main);
          font-family: 'Montserrat', sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        #dk-silk-intro .stage {
          position: relative;
          width: 100vw;
          height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background:
            radial-gradient(circle at 50% 44%, rgba(200, 162, 99, 0.11) 0%, transparent 55%),
            radial-gradient(circle at 50% 50%, var(--bg-glow) 0%, var(--bg) 78%);
          perspective: 1200px;
          user-select: none;
        }
        #dk-silk-intro .grain {
          position: fixed;
          inset: 0;
          pointer-events: none;
          opacity: 0.035;
          z-index: 2;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        #dk-silk-intro .brand-lockup {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transform-style: preserve-3d;
          transition: transform 0.25s ease-out;
        }
        #dk-silk-intro .emblem-wrap {
          width: clamp(135px, 20vw, 195px);
          height: clamp(135px, 20vw, 195px);
          margin-bottom: 24px;
          filter: drop-shadow(0 18px 34px rgba(0, 0, 0, 0.72));
          opacity: 0;
          transform: translateY(18px) scale(0.94);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1),
                      transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
        }
        #dk-silk-intro .brand-lockup.revealed .emblem-wrap {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        #dk-silk-intro .wordmark {
          font-family: 'Cinzel', serif;
          font-weight: 500;
          font-size: clamp(2rem, 5.2vw, 3.85rem);
          letter-spacing: 0.34em;
          padding-left: 0.34em;
          background: linear-gradient(125deg, #b89151 0%, #f5e2b8 38%, #c9a362 65%, #f0d7a2 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.06s,
                      transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.06s;
          animation: dkSilkShimmer 6s linear infinite;
        }
        #dk-silk-intro .brand-lockup.revealed .wordmark {
          opacity: 1;
          transform: translateY(0);
        }
        #dk-silk-intro .hairline {
          width: 0;
          height: 1px;
          margin: 18px 0 16px;
          background: linear-gradient(90deg, transparent, var(--gold-mid), transparent);
          transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.12s;
        }
        #dk-silk-intro .brand-lockup.revealed .hairline {
          width: min(320px, 64vw);
        }
        #dk-silk-intro .tagline {
          font-family: 'Montserrat', sans-serif;
          font-weight: 300;
          font-size: clamp(0.72rem, 1.35vw, 0.94rem);
          letter-spacing: 0.42em;
          padding-left: 0.42em;
          text-transform: uppercase;
          color: var(--text-muted);
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.18s,
                      transform 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.18s;
        }
        #dk-silk-intro .brand-lockup.revealed .tagline {
          opacity: 1;
          transform: translateY(0);
        }
        @keyframes dkSilkShimmer {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
        #dk-silk-intro .curtain-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 10;
          touch-action: none;
          cursor: grab;
        }
        #dk-silk-intro .curtain-canvas.dragging {
          cursor: grabbing;
        }
        #dk-silk-intro .drag-hint {
          position: fixed;
          top: 50%;
          right: 36px;
          transform: translateY(-50%);
          z-index: 15;
          pointer-events: none;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.68rem;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: var(--gold-light);
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        #dk-silk-intro .drag-hint.visible {
          opacity: 0.85;
          animation: dkSilkNudge 2s ease-in-out infinite;
        }
        @keyframes dkSilkNudge {
          0%, 100% { transform: translate(0, -50%); }
          50% { transform: translate(8px, -50%); }
        }
        #dk-silk-intro .drag-opt-btn {
          position: fixed;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 30;
          appearance: none;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.55);
          color: var(--text-main);
          font-family: 'Montserrat', sans-serif;
          font-size: 0.7rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          padding: 9px 18px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        #dk-silk-intro .drag-opt-btn:hover {
          border-color: rgba(240, 215, 162, 0.45);
          color: var(--gold-light);
        }
      `}</style>

      <div className="grain" />

      <div className="stage">
        <div
          ref={brandLockupRef}
          className={`brand-lockup ${revealed ? 'revealed' : ''}`}
        >
          <div className="emblem-wrap">
            <svg
              viewBox="90 116 367 312"
              width="100%"
              height="100%"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="DuoKarma Emblem"
            >
              <defs>
                <linearGradient id="dkSilkGold1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f6e4bc" />
                  <stop offset="45%" stopColor="#c69d5c" />
                  <stop offset="100%" stopColor="#6f5228" />
                </linearGradient>
                <linearGradient id="dkSilkGold2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e5c88d" />
                  <stop offset="50%" stopColor="#9e7840" />
                  <stop offset="100%" stopColor="#5a411f" />
                </linearGradient>
                <filter id="bevelShadow" x="-15%" y="-15%" width="130%" height="130%">
                  <feDropShadow
                    dx="0"
                    dy="6"
                    stdDeviation="5"
                    floodColor="#000000"
                    floodOpacity="0.65"
                  />
                </filter>
              </defs>
              <g filter="url(#bevelShadow)">
                <path
                  d="M 94 120 L 210 120 A 152 152 0 0 1 355.74 228.83 L 322 271.02 A 112 112 0 0 0 210 160 L 134 160 L 134 172 L 168 172 L 220 234 L 192 258 L 134 189 L 134 349 L 266 193 L 294 217 L 164 372 L 134 372 L 134 384 L 210 384 A 112 112 0 0 0 283.48 356.53 L 313.66 383.17 A 152 152 0 0 1 210 424 L 94 424 Z"
                  fill="url(#dkSilkGold1)"
                  stroke="#f9eccd"
                  strokeWidth="1.2"
                  strokeOpacity="0.35"
                />
                <path
                  d="M 453 120 L 396 120 A 152 152 0 0 0 307.73 148.25 L 334.18 178.6 A 112 112 0 0 1 396 160 L 414 160 L 414 166 Q 402 188 382 212 L 301 320 L 328 347 L 408 254 Q 453 200 453 152 Z"
                  fill="url(#dkSilkGold2)"
                  stroke="#f9eccd"
                  strokeWidth="1.1"
                  strokeOpacity="0.28"
                />
                <path
                  d="M 258 280 L 230 304 C 275 378 332 422 398 424 L 453 424 L 453 392 Q 446 324 398 280 L 372 304 Q 404 346 414 384 L 394 384 C 344 382 298 342 258 280 Z"
                  fill="url(#dkSilkGold1)"
                  stroke="#f9eccd"
                  strokeWidth="1.1"
                  strokeOpacity="0.3"
                />
              </g>
            </svg>
          </div>

          <h1 className="wordmark">DUOKARMA</h1>
          <div className="hairline" />
          <p className="tagline">Your Vision Engineered</p>
        </div>
      </div>

      {useCssFallback ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, #141312 0%, #0b0b0c 22%, #111011 58%, #080809 100%)',
            borderLeft: '4px solid #c8a263',
            boxShadow: '-18px 0 48px rgba(0, 0, 0, 0.72)',
            transform: cssOpened ? 'translate3d(105%, 0, 0)' : 'translate3d(0, 0, 0)',
            transition: 'transform 2.4s cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        />
      ) : (
        <canvas
          ref={canvasRef}
          className={`curtain-canvas draggable ${isDraggingUI ? 'dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      )}

      <div className={`drag-hint ${!useCssFallback && showDragHint ? 'visible' : ''}`}>
        Drag Curtain &rarr;
      </div>

      {!useCssFallback && mode === 'auto' && (
        <button
          type="button"
          className="drag-opt-btn"
          onClick={handleEnableDragMode}
          title="Grab and pull the curtain yourself"
        >
          Drag Curtain
        </button>
      )}
    </div>
  );
}
