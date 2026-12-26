import { useEffect, useRef, useState, useCallback } from 'react';
import { recordRenderError, updateRenderDiagnostics } from '@/lib/render-diagnostics';
import { DuoKarmaWordmark } from '@/components/shared/DuoKarmaWordmark';

interface SilkCurtainIntroProps {
  onComplete: () => void;
}

const SEGMENTS = 12;

function sampleAutoPull(t: number): number {
  if (t < 0.1) return 0;
  if (t < 0.36) {
    const p = (t - 0.1) / 0.26;
    return 0.06 * Math.sin(p * Math.PI * 0.5);
  }
  if (t < 2.2) {
    const p = (t - 0.36) / 1.84;
    const ease = 1 - Math.pow(1 - p, 2.8);
    const ripple = Math.sin(p * Math.PI * 2.0) * 0.02 * (1 - p);
    return Math.min(1.05, 0.06 + ease * 0.99 + ripple);
  }
  return 1.05;
}

export function SilkCurtainIntro({ onComplete }: SilkCurtainIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brandLockupRef = useRef<HTMLDivElement>(null);

  const [revealed, setRevealed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [useCssFallback, setUseCssFallback] = useState(false);
  const [cssOpened, setCssOpened] = useState(false);
  const dismissTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    autoTime: 0,
    pullProgress: 0,
    targetProgress: 0,
    velocity: 0,
    gripY: 0.42,
    targetGripY: 0.42,
    revealed: false,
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

    return () => {
      document.body.style.overflow = '';
      motionMq.removeEventListener('change', onMotionChange);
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
    }, 2800);
    return () => {
      cancelAnimationFrame(startRaf);
      window.clearTimeout(doneTimer);
    };
  }, [useCssFallback, dismissIntro]);

  useEffect(() => {
    if (useCssFallback) return;

    // Reset state cleanly for React StrictMode double-invocation
    const s = stateRef.current;
    s.autoTime = 0;
    s.pullProgress = 0;
    s.targetProgress = 0;
    s.velocity = 0;
    s.gripY = 0.42;
    s.targetGripY = 0.42;
    s.revealed = false;
    s.autoExitStarted = false;
    s.edgeOffsets.fill(0);
    s.edgeVelocities.fill(0);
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
    let silkPattern: CanvasPattern | null = null;
    let shadowGrad: CanvasGradient | null = null;
    let ribbonGrad: CanvasGradient | null = null;
    let prevMinX = 0;
    const edgeXs = new Float32Array(SEGMENTS + 1);
    const edgeYs = new Float32Array(SEGMENTS + 1);
    const hasDOMMatrix = typeof DOMMatrix !== 'undefined';
    const patternMatrix = hasDOMMatrix ? new DOMMatrix() : null;

    const buildCachedAssets = () => {
      // Pre-render the obsidian base + 5 vertical silk folds into a 1px-tall strip
      // so drawCurtain allocates zero gradients and never calls ctx.clip() per frame.
      const stripWidth = Math.max(1, Math.ceil(W));
      const stripCanvas = document.createElement('canvas');
      stripCanvas.width = stripWidth;
      stripCanvas.height = 1;
      const sctx = stripCanvas.getContext('2d');
      if (sctx) {
        const silkBase = sctx.createLinearGradient(0, 0, stripWidth, 0);
        silkBase.addColorStop(0, '#141312');
        silkBase.addColorStop(0.18, '#0b0b0c');
        silkBase.addColorStop(0.55, '#111011');
        silkBase.addColorStop(1, '#080809');
        sctx.fillStyle = silkBase;
        sctx.fillRect(0, 0, stripWidth, 1);

        const foldCount = 5;
        const foldW = stripWidth / foldCount;
        for (let f = 0; f < foldCount; f++) {
          const foldX = f * foldW;
          const foldGrad = sctx.createLinearGradient(
            foldX - foldW * 0.4,
            0,
            foldX + foldW * 0.6,
            0
          );
          foldGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
          foldGrad.addColorStop(0.45, 'rgba(210, 174, 110, 0.065)');
          foldGrad.addColorStop(0.65, 'rgba(245, 222, 175, 0.04)');
          foldGrad.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
          sctx.fillStyle = foldGrad;
          sctx.fillRect(foldX - foldW * 0.4, 0, foldW, 1);
        }

        silkPattern = ctx!.createPattern(stripCanvas, 'repeat-y');
      } else {
        silkPattern = null;
      }

      // Shadow gradient is drawn in local X space after translating by baseLeftX
      const sg = ctx!.createLinearGradient(-110, 0, 10, 0);
      sg.addColorStop(0, 'rgba(0, 0, 0, 0)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
      shadowGrad = sg;

      // Vertical champagne-gold ribbon gradient (only varies in Y)
      const rg = ctx!.createLinearGradient(0, 0, 0, H);
      rg.addColorStop(0, '#7c5f30');
      rg.addColorStop(0.42, '#f5dfa9');
      rg.addColorStop(1, '#7c5f30');
      ribbonGrad = rg;
    };

    const resize = () => {
      // Smooth gradients and vertical folds look sharp at 1x DPR with minimal fill rate
      const dpr = 1;
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i <= SEGMENTS; i++) {
        edgeYs[i] = (i / SEGMENTS) * H;
      }
      prevMinX = 0;
      buildCachedAssets();
    };
    resize();
    window.addEventListener('resize', resize);

    // Safety guard: never leave visitor trapped if rAF is throttled/paused
    const safetyTimer = window.setTimeout(() => {
      if (!stateRef.current.autoExitStarted) {
        dismissIntro();
      }
    }, 5500);

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!brandLockupRef.current || W === 0 || H === 0) return;
      const nx = (e.clientX / W - 0.5) * 2;
      const ny = (e.clientY / H - 0.5) * 2;
      brandLockupRef.current.style.transform = `rotateY(${nx * 6}deg) rotateX(${-ny * 5}deg)`;
    };
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

    let lastTime = 0;
    let rafId = 0;

    const traceLeadingEdge = (offsetX = 0) => {
      ctx.moveTo(edgeXs[0] + offsetX, edgeYs[0]);
      for (let i = 1; i < SEGMENTS; i++) {
        const xc = (edgeXs[i] + edgeXs[i + 1]) * 0.5 + offsetX;
        const yc = (edgeYs[i] + edgeYs[i + 1]) * 0.5;
        ctx.quadraticCurveTo(edgeXs[i] + offsetX, edgeYs[i], xc, yc);
      }
      ctx.lineTo(edgeXs[SEGMENTS] + offsetX, edgeYs[SEGMENTS]);
    };

    const drawCurtain = (now: number) => {
      const st = stateRef.current;
      const baseLeftX = st.pullProgress * (W + 20);

      let minEdgeX = Infinity;
      for (let i = 0; i <= SEGMENTS; i++) {
        const x = baseLeftX + st.edgeOffsets[i];
        edgeXs[i] = x;
        if (x < minEdgeX) minEdgeX = x;
      }

      const curMinX = Math.max(0, Math.floor(minEdgeX - 116));
      const clearStart = Math.min(prevMinX, curMinX);
      if (clearStart < W) {
        ctx.clearRect(clearStart, 0, W - clearStart, H);
      }
      prevMinX = curMinX;

      if (minEdgeX > W + 16) return;

      // 1. Soft diagonal cast shadow onto the revealed brand lockup
      if (shadowGrad) {
        ctx.save();
        ctx.translate(baseLeftX, 0);
        ctx.fillStyle = shadowGrad;
        ctx.beginPath();
        ctx.moveTo(-110, 0);
        for (let i = 0; i <= SEGMENTS; i++) {
          const lx = edgeXs[i] - baseLeftX;
          if (i === 0) {
            ctx.lineTo(lx, edgeYs[0]);
          } else if (i < SEGMENTS) {
            const nx = edgeXs[i + 1] - baseLeftX;
            ctx.quadraticCurveTo(lx, edgeYs[i], (lx + nx) * 0.5, (edgeYs[i] + edgeYs[i + 1]) * 0.5);
          } else {
            ctx.lineTo(lx, edgeYs[SEGMENTS]);
          }
        }
        ctx.lineTo(-110, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. Main Obsidian Silk Curtain (single polygon fill, zero clip, zero gradient alloc)
      ctx.beginPath();
      traceLeadingEdge(0);
      ctx.lineTo(W + 60, H);
      ctx.lineTo(W + 60, 0);
      ctx.closePath();

      if (silkPattern) {
        if (patternMatrix && silkPattern.setTransform) {
          const curtainWidth = Math.max(40, W - baseLeftX + 60);
          const scaleX = Math.max(0.08, curtainWidth / Math.max(1, W));
          const sway = Math.sin(now * 0.0011) * (3 + st.pullProgress * 8);
          patternMatrix.a = scaleX;
          patternMatrix.b = 0;
          patternMatrix.c = 0;
          patternMatrix.d = 1;
          patternMatrix.e = baseLeftX + sway;
          patternMatrix.f = 0;
          silkPattern.setTransform(patternMatrix);
        }
        ctx.fillStyle = silkPattern;
      } else {
        ctx.fillStyle = '#0e0d0e';
      }
      ctx.fill();

      // 3. Woven Metallic Champagne-Gold Border Ribbon along the leading edge
      ctx.beginPath();
      traceLeadingEdge(2);
      ctx.strokeStyle = 'rgba(240, 215, 162, 0.22)';
      ctx.lineWidth = 10;
      ctx.stroke();

      ctx.strokeStyle = ribbonGrad || '#c8a263';
      ctx.lineWidth = 4;
      ctx.stroke();
    };

    const animate = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const st = stateRef.current;
      const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
      lastTime = now;

      st.autoTime += dt;
      st.targetProgress = sampleAutoPull(st.autoTime);
      st.targetGripY = 0.42 + Math.sin(st.autoTime * 1.7) * 0.04;

      if (!st.autoExitStarted && (st.pullProgress >= 0.99 || st.autoTime > 4.5)) {
        dismissIntro();
      }

      const stiffness = 12;
      const damping = 0.78;
      st.velocity += (st.targetProgress - st.pullProgress) * stiffness * dt;
      st.velocity *= Math.pow(damping, dt * 60);
      st.pullProgress += st.velocity * dt;
      st.pullProgress = Math.max(-0.02, Math.min(1.06, st.pullProgress));

      st.gripY += (st.targetGripY - st.gripY) * Math.min(1, dt * 10);

      if (st.pullProgress > 0.28 && !st.revealed) {
        st.revealed = true;
        setRevealed(true);
      }

      for (let i = 0; i <= SEGMENTS; i++) {
        const normY = i / SEGMENTS;
        const distFromGrip = Math.abs(normY - st.gripY);
        const lag =
          Math.pow(distFromGrip, 1.45) * Math.max(-180, Math.min(180, -st.velocity * 185));
        const organicWave =
          Math.sin(normY * Math.PI * 3.1 + now * 0.0022) *
            (10 + st.pullProgress * 16) *
            Math.min(1, Math.abs(st.velocity) * 2.2 + 0.12) +
          Math.sin(normY * Math.PI * 6.0 - now * 0.0014) * 4;

        const targetOffset = lag + (st.pullProgress > 0.02 ? organicWave : 0);
        st.edgeVelocities[i] += (targetOffset - st.edgeOffsets[i]) * 38 * dt;
        st.edgeVelocities[i] *= Math.pow(0.72, dt * 60);
        st.edgeOffsets[i] += st.edgeVelocities[i] * dt;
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
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onWindowPointerMove);
    };
  }, [dismissIntro, useCssFallback]);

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
        #dk-silk-intro .brand-lockup {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transform-style: preserve-3d;
          will-change: transform;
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
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.06s,
                      transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.06s;
        }
        #dk-silk-intro .dk-silk-gold-text {
          background: linear-gradient(125deg, #b89151 0%, #f5e2b8 38%, #c9a362 65%, #f0d7a2 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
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
        #dk-silk-intro .curtain-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 10;
          pointer-events: none;
          will-change: transform;
          transform: translateZ(0);
        }
      `}</style>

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
              </defs>
              <g>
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

          <p className="wordmark">
            <DuoKarmaWordmark variant="silk" />
          </p>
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
        <canvas ref={canvasRef} className="curtain-canvas" aria-hidden="true" />
      )}
    </div>
  );
}
