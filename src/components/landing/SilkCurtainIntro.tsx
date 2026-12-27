import { useEffect, useRef, useState, useCallback } from 'react';
import { updateRenderDiagnostics } from '@/lib/render-diagnostics';
import { DuoKarmaWordmark } from '@/components/shared/DuoKarmaWordmark';

interface SilkCurtainIntroProps {
  onComplete: () => void;
}

export function SilkCurtainIntro({ onComplete }: SilkCurtainIntroProps) {
  const [revealed, setRevealed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const exitStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const dismissIntro = useCallback(
    (immediate = false) => {
      if (exitStartedRef.current) return;
      exitStartedRef.current = true;
      updateRenderDiagnostics({ silkCurtainStatus: 'completed' });
      setExiting(true);
      const delay = immediate ? 0 : 280;
      const id = window.setTimeout(() => {
        document.body.style.overflow = '';
        onComplete();
      }, delay);
      timersRef.current.push(id);
    },
    [onComplete]
  );

  useEffect(() => {
    exitStartedRef.current = false;
    document.body.style.overflow = 'hidden';

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionMq.matches) {
      dismissIntro(true);
      return;
    }

    updateRenderDiagnostics({ silkCurtainStatus: 'css-fallback' });

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) dismissIntro(true);
    };
    motionMq.addEventListener('change', onMotionChange);

    // Reveal DuoKarma emblem, wordmark, and tagline immediately on first frame
    let rafId = 0;
    rafId = requestAnimationFrame(() => {
      setRevealed(true);
    });

    const exitTimer = window.setTimeout(() => {
      dismissIntro();
    }, 1500);

    timersRef.current.push(exitTimer);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimers();
      document.body.style.overflow = '';
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, [dismissIntro, clearTimers]);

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
          user-select: none;
          overflow: hidden;
        }
        #dk-silk-intro .brand-lockup {
          position: relative;
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        #dk-silk-intro .emblem-wrap {
          width: clamp(135px, 20vw, 195px);
          height: clamp(135px, 20vw, 195px);
          margin-bottom: 24px;
          opacity: 0;
          transform: translate3d(0, 18px, 0) scale(0.94);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1),
                      transform 0.55s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: opacity, transform;
        }
        #dk-silk-intro .brand-lockup.revealed .emblem-wrap {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
        #dk-silk-intro .wordmark {
          font-family: 'Cinzel', serif;
          font-weight: 500;
          font-size: clamp(2rem, 5.2vw, 3.85rem);
          letter-spacing: 0.34em;
          padding-left: 0.34em;
          opacity: 0;
          transform: translate3d(0, 14px, 0);
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.06s,
                      transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.06s;
          will-change: opacity, transform;
        }
        #dk-silk-intro .dk-silk-gold-text {
          background: linear-gradient(125deg, #b89151 0%, #f5e2b8 38%, #c9a362 65%, #f0d7a2 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        #dk-silk-intro .brand-lockup.revealed .wordmark {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
        #dk-silk-intro .hairline {
          width: min(320px, 64vw);
          height: 1px;
          margin: 18px 0 16px;
          background: linear-gradient(90deg, transparent, var(--gold-mid), transparent);
          transform: scaleX(0);
          transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.12s;
          will-change: transform;
        }
        #dk-silk-intro .brand-lockup.revealed .hairline {
          transform: scaleX(1);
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
          transform: translate3d(0, 10px, 0);
          transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.18s,
                      transform 0.45s cubic-bezier(0.16, 1, 0.3, 1) 0.18s;
          will-change: opacity, transform;
        }
        #dk-silk-intro .brand-lockup.revealed .tagline {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      `}</style>

      <div className="stage">
        <div className={`brand-lockup ${revealed ? 'revealed' : ''}`}>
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
    </div>
  );
}
