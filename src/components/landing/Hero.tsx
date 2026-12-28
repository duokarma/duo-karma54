import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { trackSeoEvent } from '@/lib/analytics';

export interface HeroProps {
  /** When true, holds the particle fly-in until the intro curtain finishes */
  introActive?: boolean;
}

const FALLBACK_LOGO_SRC =
  'data:image/png;base64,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';

const HERO_STYLES = `
.dk-hero {
  --dk-hero-bg: #040403;
  --dk-hero-ink: #eae6dc;
  --dk-hero-mute: #96938a;
  --dk-hero-accent: #a58d68;
  --dk-hero-pad: clamp(22px, 4.6vw, 88px);
  --dk-hero-serif: 'Cormorant Garamond', Georgia, serif;
  --dk-hero-sans: 'Geist', 'Geist Variable', system-ui, sans-serif;
  --cy: 46%;
  position: relative;
  width: 100%;
  height: 100svh;
  min-height: 580px;
  background: var(--dk-hero-bg);
  color: var(--dk-hero-ink);
  font-family: var(--dk-hero-sans);
  overflow: hidden;
  touch-action: manipulation;
  isolation: isolate;
}
.dk-hero *, .dk-hero *::before, .dk-hero *::after {
  box-sizing: border-box;
}
.dk-hero a {
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
.dk-hero :focus-visible {
  outline: 1px solid var(--dk-hero-accent);
  outline-offset: 4px;
}
.dk-hero-amb, .dk-hero-vig {
  position: absolute;
  pointer-events: none;
}
.dk-hero-amb {
  inset: -4%;
  will-change: transform;
  background:
    radial-gradient(ellipse 18% 28% at 50% var(--cy), rgba(160, 128, 88, 0.31), transparent 100%),
    radial-gradient(ellipse 20% 24% at 42% calc(var(--cy) - 7%), rgba(141, 114, 80, 0.13), transparent 100%),
    radial-gradient(ellipse 27% 22% at 60% calc(var(--cy) + 11%), rgba(141, 114, 80, 0.11), transparent 100%),
    radial-gradient(ellipse 42% 52% at 50% var(--cy), rgba(141, 114, 80, 0.09), transparent 100%),
    radial-gradient(ellipse 24% 6% at 47% 84%, rgba(190, 150, 100, 0.34), transparent 100%),
    radial-gradient(ellipse 60% 13% at 50% 86%, rgba(141, 114, 80, 0.16), transparent 100%),
    #040403;
}
.dk-hero-vig {
  inset: 0;
  background: radial-gradient(ellipse 78% 82% at 50% 48%, transparent 42%, rgba(4, 4, 3, 0.82) 100%);
}
.dk-hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 1;
}
.dk-hero-brand, .dk-hero-talk, .dk-hero-nav {
  position: absolute;
  z-index: 2;
}
.dk-hero-brand {
  left: var(--dk-hero-pad);
  top: 8.5vh;
  font: 300 clamp(32px, 2.75vw, 54px)/1.2 var(--dk-hero-serif);
  letter-spacing: 0.035em;
  color: var(--dk-hero-ink);
}
.dk-hero-talk {
  right: calc(2.7vw + 66px);
  top: 9.3vh;
  font: 300 clamp(19px, 1.45vw, 28px)/1.8 var(--dk-hero-serif);
  letter-spacing: 0.05em;
  color: var(--dk-hero-ink);
}
.dk-hero-nav {
  top: 35.4%;
  bottom: 24.8%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.dk-hero-nav-l {
  left: var(--dk-hero-pad);
  align-items: flex-start;
}
.dk-hero-nav-r {
  right: var(--dk-hero-pad);
  align-items: flex-end;
}
.dk-hero-nav a {
  font: 300 clamp(24px, 2.02vw, 40px)/1 var(--dk-hero-serif);
  letter-spacing: 0.05em;
  padding: 10px 0;
  color: var(--dk-hero-ink);
  transition: color 0.25s ease;
}
.dk-hero:not(.is-ready) .dk-hero-nav a:hover,
.dk-hero:not(.is-ready) .dk-hero-talk:hover,
.dk-hero:not(.is-ready) .dk-hero-brand:hover {
  color: var(--dk-hero-accent);
}
.dk-hero span[data-p] {
  display: inline-block;
  white-space: nowrap;
  font-family: inherit;
  font-weight: inherit;
  font-size: inherit;
  line-height: inherit;
  letter-spacing: inherit;
}
/* Real text stays in the DOM for screen readers & click hit-targets; hidden once particles render */
.dk-hero.is-ready span[data-p] {
  color: transparent;
}
.dk-hero-title {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 11.6vh;
  text-align: center;
  font: 400 clamp(16px, 1.3vw, 25px)/1.5 var(--dk-hero-serif);
  letter-spacing: 0.14em;
  color: #eae6dc;
  text-shadow: 0 0 6px #0b0b0a, 0 0 14px #0b0b0a, 0 0 26px #0b0b0a;
  padding: 0 20px;
  z-index: 2;
  pointer-events: none;
  margin: 0;
}
.dk-hero-scroll {
  position: absolute;
  left: 50%;
  bottom: 3.4vh;
  width: 19px;
  height: 33px;
  margin-left: -9.5px;
  border: 1px solid #a99a7d;
  border-radius: 10px;
  z-index: 2;
  pointer-events: none;
}
.dk-hero-scroll::before {
  content: '';
  position: absolute;
  left: 8px;
  bottom: 39px;
  width: 1px;
  height: 14px;
  background: linear-gradient(transparent, #8d7250);
}
.dk-hero-scroll::after {
  content: '';
  position: absolute;
  left: 8px;
  top: 6px;
  width: 1px;
  height: 6px;
  background: #ddd5bd;
  animation: dk-hero-roll 2.4s ease-in-out infinite;
}
@keyframes dk-hero-roll {
  0% { opacity: 0; transform: none; }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(9px); }
}
.dk-hero-fallback {
  position: absolute;
  left: 50%;
  top: 45%;
  width: min(60vw, 520px);
  transform: translate(-50%, -50%);
  display: none;
  opacity: 0.4;
  z-index: 1;
  pointer-events: none;
}
.dk-hero.is-fallback .dk-hero-fallback {
  display: block;
}
@media (max-width: 760px) {
  .dk-hero-nav {
    top: auto;
    bottom: 17vh;
    height: max(24vh, 170px);
  }
  .dk-hero-nav a {
    font-size: 23px;
    padding: 7px 0;
  }
  .dk-hero-brand {
    top: 18px;
    font-size: 29px;
  }
  .dk-hero-talk {
    top: 21px;
    font-size: 17px;
    right: 62px;
  }
  .dk-hero-title {
    bottom: 8.5vh;
    letter-spacing: 0.07em;
  }
  .dk-hero-scroll {
    bottom: 2vh;
    height: 28px;
  }
  .dk-hero-scroll::before {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dk-hero *, .dk-hero *::before, .dk-hero *::after {
    transition: none !important;
    animation: none !important;
  }
}
`;

function sanitizeBufferGeometry(geometry: THREE.BufferGeometry, name: string): THREE.BufferGeometry {
  for (const [key, attribute] of Object.entries(geometry.attributes)) {
    const values = attribute.array as Float32Array;
    let repaired = 0;
    for (let i = 0; i < values.length; i++) {
      if (!Number.isFinite(values[i])) {
        values[i] = 0;
        repaired++;
      }
    }
    if (repaired > 0) {
      attribute.needsUpdate = true;
      console.warn(`${name}: repaired ${repaired} invalid ${key} values`);
    }
  }
  const position = geometry.getAttribute('position');
  if (position && position.count > 0) {
    geometry.computeBoundingSphere();
    if (!geometry.boundingSphere || !Number.isFinite(geometry.boundingSphere.radius)) {
      const arr = position.array as Float32Array;
      for (let i = 0; i < arr.length; i++) {
        if (!Number.isFinite(arr[i])) arr[i] = 0;
      }
      position.needsUpdate = true;
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
    }
  } else {
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0);
  }
  return geometry;
}

export const Hero = React.memo(function Hero({ introActive = false }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const ambRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const navLeftRef = useRef<HTMLElement>(null);

  const [particlesReady, setParticlesReady] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const scrollCleanupRef = useRef<(() => void) | null>(null);
  const introActiveRef = useRef(introActive);
  const bornRef = useRef<number | null>(introActive ? null : performance.now());

  useEffect(() => {
    introActiveRef.current = introActive;
    if (!introActive && bornRef.current === null) {
      bornRef.current = performance.now();
    }
  }, [introActive]);

  useEffect(() => {
    return () => {
      scrollCleanupRef.current?.();
      scrollCleanupRef.current = null;
    };
  }, []);

  const scrollToTarget = useCallback((sectionId: string | null) => {
    scrollCleanupRef.current?.();
    scrollCleanupRef.current = null;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    // Warm lazy chunks in parallel without delaying immediate scroll response
    if (sectionId === 'folio' || sectionId === 'work' || sectionId === 'process' || sectionId === 'about' || sectionId === 'collaborate') {
      void import('@/components/folio/SelectedWorkShowcase');
    }
    if (sectionId === 'process' || sectionId === 'about' || sectionId === 'collaborate') {
      void import('@/components/landing/Process');
    }
    if (sectionId === 'collaborate') {
      void import('@/components/landing/GlobalPresence');
      void import('@/components/landing/FreelancerCollaboration');
    }

    let cancelled = false;
    let pollTimer = 0;
    let settleTimer = 0;
    let stopTimer = 0;
    let ro: ResizeObserver | null = null;
    let lastTargetY = -1;

    const cleanup = () => {
      cancelled = true;
      window.clearTimeout(pollTimer);
      window.clearInterval(settleTimer);
      window.clearTimeout(stopTimer);
      ro?.disconnect();
      ro = null;
      window.removeEventListener('wheel', cleanup);
      window.removeEventListener('touchstart', cleanup);
      window.removeEventListener('keydown', onKeyInterrupt);
    };

    const onKeyInterrupt = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        cleanup();
      }
    };

    scrollCleanupRef.current = cleanup;
    window.addEventListener('wheel', cleanup, { passive: true });
    window.addEventListener('touchstart', cleanup, { passive: true });
    window.addEventListener('keydown', onKeyInterrupt);

    const syncToTarget = (force = false) => {
      if (cancelled) return false;
      const el = document.getElementById(sectionId);
      if (!el) return false;
      const nextY = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
      if (force || lastTargetY < 0 || Math.abs(nextY - lastTargetY) > 40) {
        lastTargetY = nextY;
        window.scrollTo({ top: nextY, behavior });
      }
      return true;
    };

    const startSettleTracking = () => {
      if (cancelled) return;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          syncToTarget(false);
        });
        ro.observe(document.body);
      }
      settleTimer = window.setInterval(() => {
        if (cancelled) return;
        const el = document.getElementById(sectionId);
        if (!el) return;
        const currentY = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
        if (Math.abs(currentY - lastTargetY) > 40) {
          lastTargetY = currentY;
          window.scrollTo({ top: currentY, behavior });
        }
      }, 220);
      stopTimer = window.setTimeout(cleanup, 3200);
    };

    const waitForElement = (retries = 40) => {
      if (cancelled) return;
      if (syncToTarget(true)) {
        startSettleTracking();
      } else if (retries > 0) {
        pollTimer = window.setTimeout(() => waitForElement(retries - 1), 100);
      } else {
        cleanup();
      }
    };

    waitForElement();
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const amb = ambRef.current;
    const canvas = canvasRef.current;
    const head = brandRef.current;
    const navLeftEl = navLeftRef.current;
    if (!hero || !amb || !canvas || !head || !navLeftEl) return;

    let disposed = false;
    let resizeTimer = 0;
    let intersectionObserver: IntersectionObserver | null = null;
    let inViewport = true;

    let renderer: THREE.WebGLRenderer | null = null;
    let geo: THREE.BufferGeometry | null = null;
    let dgeo: THREE.BufferGeometry | null = null;
    let bgeo: THREE.BufferGeometry | null = null;
    let textPoints: THREE.Points | null = null;
    let mat: THREE.ShaderMaterial | null = null;
    let tmat: THREE.ShaderMaterial | null = null;
    let bmat: THREE.ShaderMaterial | null = null;

    const cleanupFns: Array<() => void> = [];

    const activateFallback = (err?: unknown) => {
      if (err) {
        console.error('DuoKarma hero WebGL initialization error:', err);
      }
      if (!disposed) {
        setParticlesReady(false);
        setWebglFallback(true);
      }
    };

    (async () => {
      try {
        // Verify WebGL support cleanly before constructing renderer
        const testGl =
          canvas.getContext('webgl2', { alpha: true }) ||
          canvas.getContext('webgl', { alpha: true }) ||
          canvas.getContext('experimental-webgl', { alpha: true });
        if (!testGl) {
          activateFallback();
          return;
        }

        // Decode embedded DK knot mask image offscreen
        const maskImg = new Image();
        maskImg.src = FALLBACK_LOGO_SRC;
        await maskImg.decode();
        if (disposed) return;

        const W = maskImg.naturalWidth;
        const H = maskImg.naturalHeight;
        if (!W || !H) {
          throw new Error('DuoKarma logo mask dimensions are invalid');
        }

        const offscreen = document.createElement('canvas');
        offscreen.width = W;
        offscreen.height = H;
        const g = offscreen.getContext('2d', { willReadFrequently: true });
        if (!g) throw new Error('2D mask context unavailable');
        g.drawImage(maskImg, 0, 0);
        const px = g.getImageData(0, 0, W, H).data;

        // Euclidean-like chamfer distance to shape 3D relief body
        const d = new Float32Array(W * H);
        for (let i = 0; i < W * H; i++) d[i] = px[i * 4] > 128 ? 1e4 : 0;
        for (let y = 1; y < H - 1; y++) {
          for (let x = 1; x < W - 1; x++) {
            const i = y * W + x;
            d[i] = Math.min(d[i], d[i - 1] + 1, d[i - W] + 1, d[i - W - 1] + 1.41, d[i - W + 1] + 1.41);
          }
        }
        for (let y = H - 2; y > 0; y--) {
          for (let x = W - 2; x > 0; x--) {
            const i = y * W + x;
            d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1.41, d[i + W - 1] + 1.41);
          }
        }

        const inside: number[] = [];
        const edge: number[] = [];
        for (let i = 0; i < W * H; i++) {
          if (d[i] > 0 && Number.isFinite(d[i])) {
            inside.push(i);
            if (d[i] <= 2.5) edge.push(i);
          }
        }
        if (!inside.length) {
          throw new Error('DuoKarma logo mask is empty');
        }
        if (!edge.length) edge.push(...inside);

        const R = 26;
        let hm = new Float32Array(W * H);
        for (const i of inside) {
          const r = Math.min(d[i], R) / R;
          hm[i] = Math.sqrt(Math.max(0, 1 - (1 - r) * (1 - r)));
        }
        for (let pass = 0; pass < 3; pass++) {
          const horiz = new Float32Array(W * H);
          for (let y = 0; y < H; y++) {
            const row = y * W;
            for (let x = 3; x < W - 3; x++) {
              horiz[row + x] =
                (hm[row + x - 3] +
                  hm[row + x - 2] +
                  hm[row + x - 1] +
                  hm[row + x] +
                  hm[row + x + 1] +
                  hm[row + x + 2] +
                  hm[row + x + 3]) /
                7;
            }
          }
          const n = new Float32Array(W * H);
          for (let y = 3; y < H - 3; y++) {
            for (let x = 3; x < W - 3; x++) {
              n[y * W + x] =
                (horiz[(y - 3) * W + x] +
                  horiz[(y - 2) * W + x] +
                  horiz[(y - 1) * W + x] +
                  horiz[y * W + x] +
                  horiz[(y + 1) * W + x] +
                  horiz[(y + 2) * W + x] +
                  horiz[(y + 3) * W + x]) /
                7;
            }
          }
          hm = n;
        }

        const shuffle = (a: number[]) => {
          for (let i = a.length - 1; i > 0; i--) {
            const j = (Math.random() * (i + 1)) | 0;
            const t = a[i];
            a[i] = a[j];
            a[j] = t;
          }
        };
        shuffle(inside);
        shuffle(edge);
        let ni = 0;
        let ne = 0;

        const initialWidth = hero.clientWidth || window.innerWidth;
        const small = initialWidth < 760;
        const N = small ? 38000 : initialWidth < 1100 ? 70000 : 130000;
        const DUST = small ? 110 : 300;
        const T = N + DUST;

        const pos = new Float32Array(T * 3);
        const start = new Float32Array(T * 3);
        const seed = new Float32Array(T);
        const kind = new Float32Array(T);
        const nrm = new Float32Array(T * 3);
        const rnd = Math.random;
        const S = 4.4 / W;

        for (let n = 0; n < T; n++) {
          let x = 0;
          let y = 0;
          let z = 0;
          let k = 0;
          let nx = 0;
          let ny = 0;
          let nz = 1;

          if (n < N) {
            const rim = rnd() < 0.14;
            const i = rim ? edge[ne++ % edge.length] : inside[ni++ % inside.length];
            const front = rnd() < 0.8;
            const pxX = i % W;
            const pxY = (i / W) | 0;
            const h = hm[i] * 0.34;

            x = (pxX + rnd() - 0.5 - W / 2) * S;
            y = -(pxY + rnd() - 0.5 - H / 2) * S;
            z = rim ? (rnd() - 0.5) * h * 1.6 : (front ? h : -h) + (rnd() - 0.5) * 0.008;

            const xL = Math.max(0, pxX - 3);
            const xR = Math.min(W - 1, pxX + 3);
            const yU = Math.max(0, pxY - 3);
            const yD = Math.min(H - 1, pxY + 3);
            const gx = hm[pxY * W + xR] - hm[pxY * W + xL];
            const gy = hm[yD * W + pxX] - hm[yU * W + pxX];
            const sl = 0.34 / (6 * S);
            nx = -gx * sl;
            ny = gy * sl;
            nz = front || rim ? 1 : -1;
            if (rim) {
              nx *= 1.6;
              ny *= 1.6;
              nz = 0.45;
            }
            const nl = Math.hypot(nx, ny, nz);
            if (nl > 1e-6 && Number.isFinite(nl)) {
              nx /= nl;
              ny /= nl;
              nz /= nl;
            } else {
              nx = 0;
              ny = 0;
              nz = 1;
            }
            k = rim ? 1 : 0;
          } else {
            x = (rnd() - 0.5) * 14;
            y = (rnd() - 0.5) * 9;
            z = (rnd() - 0.5) * 5 - 1;
            k = 2;
          }

          pos[n * 3] = x;
          pos[n * 3 + 1] = y;
          pos[n * 3 + 2] = z;
          start[n * 3] = x * 2.4 + (rnd() - 0.5) * 5;
          start[n * 3 + 1] = y * 2.4 + (rnd() - 0.5) * 5;
          start[n * 3 + 2] = (rnd() - 0.5) * 8;
          seed[n] = rnd();
          kind[n] = k;
          nrm[n * 3] = nx;
          nrm[n * 3 + 1] = ny;
          nrm[n * 3 + 2] = nz;
        }

        const makeSubGeometry = (from: number, to: number, name: string) => {
          const G = new THREE.BufferGeometry();
          const attrs: Array<[string, Float32Array, number]> = [
            ['position', pos, 3],
            ['start', start, 3],
            ['seed', seed, 1],
            ['kind', kind, 1],
            ['nrm', nrm, 3],
          ];
          for (const [attrName, arr, itemSize] of attrs) {
            G.setAttribute(attrName, new THREE.BufferAttribute(arr.subarray(from * itemSize, to * itemSize), itemSize));
          }
          return sanitizeBufferGeometry(G, name);
        };

        geo = makeSubGeometry(0, N, 'logo');
        dgeo = makeSubGeometry(N, T, 'dust');

        const U = {
          age: { value: 9 },
          click: { value: new THREE.Vector2() },
          t: { value: 0 },
          intro: { value: 0 },
          mouse: { value: new THREE.Vector2(0, 0) },
          force: { value: 0 },
          fade: { value: 1 },
          light: { value: new THREE.Vector3(-0.5, 0.6, 0.65) },
          pr: { value: 1 },
          asp: { value: 1 },
        };

        mat = new THREE.ShaderMaterial({
          uniforms: U,
          transparent: true,
          depthWrite: true,
          blending: THREE.NormalBlending,
          depthTest: true,
          vertexShader: `
            uniform float t, intro, pr, asp, force, fade, age;
            uniform vec2 mouse, click;
            uniform vec3 light;
            attribute vec3 start, nrm;
            attribute float seed, kind;
            varying vec3 col;
            varying float a;
            void main() {
              float e = clamp(intro * 1.5 - seed * 0.5, 0.0, 1.0);
              float invE = max(0.0, 1.0 - e);
              e = 1.0 - invE * invE * invE;
              vec3 p = mix(start, position, e);
              p += 0.007 * vec3(sin(t * 0.7 + seed * 40.0), cos(t * 0.6 + seed * 60.0), sin(t * 0.5 + seed * 80.0));
              p += nrm * 0.012 * sin(t * 0.8 + position.x * 1.6 + position.y * 1.2);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              vec4 clip = projectionMatrix * mv;
              float invW = abs(clip.w) > 1e-4 ? 1.0 / clip.w : 1.0;
              vec2 diff = (mouse - clip.xy * invW) * vec2(asp, 1.0);
              float near = exp(-dot(diff, diff) * 13.0) * force;
              vec2 away = -diff / (length(diff) + 0.001);
              mv.xy += (away * 0.17 + vec2(-away.y, away.x) * 0.13 * sin(t * 1.5 + seed * 6.0)) * near * (0.25 + seed * seed * 1.5);
              mv.z += near * seed * 0.9;
              vec2 cd = (clip.xy * invW - click) * vec2(asp, 1.0);
              float ringArg = (length(cd) - age * 1.3) * 8.0;
              float ring = exp(-(ringArg * ringArg)) * exp(-age * 2.0);
              mv.xy += cd / (length(cd) + 0.001) * ring * 0.12 * (0.4 + seed);
              mv.z += ring * 0.5;
              gl_Position = projectionMatrix * mv;
              gl_PointSize = (kind > 1.5 ? 1.0 + seed * 1.6 : 1.0 + seed * seed * 1.1) * pr * (9.0 / max(-mv.z, 0.5));
              vec3 nRaw = normalMatrix * nrm;
              vec3 n = length(nRaw) > 1e-5 ? normalize(nRaw) : vec3(0.0, 0.0, 1.0);
              vec3 key = length(light) > 1e-5 ? normalize(light) : vec3(0.0, 0.0, 1.0);
              float lit = max(dot(n, key), 0.0);
              float rimL = pow(max(dot(n, normalize(vec3(0.85, -0.25, 0.35))), 0.0), 3.0);
              float spec = pow(max(dot(n, normalize(key + vec3(0.0, 0.0, 1.0))), 0.0), 38.0);
              float sweepArg = (position.x + position.y * 0.6 - mod(t * 0.55, 16.0) + 6.0) * 1.5;
              float sweep = exp(-(sweepArg * sweepArg));
              vec3 champagne = vec3(0.867, 0.835, 0.741);
              vec3 bronze = vec3(0.553, 0.447, 0.314);
              vec3 ivory = vec3(1.0, 0.97, 0.88);
              col = mix(bronze * 0.3, champagne * 0.86, smoothstep(0.05, 0.98, lit));
              col += bronze * rimL * 0.75 + ivory * (spec * 0.42 + sweep * 0.08 * lit + near * 0.14);
              col *= 0.62 + 0.7 * fract(seed * 37.0);
              col += ivory * 0.18 * step(0.965, fract(seed * 91.0)) * (0.3 + lit);
              float depth = smoothstep(10.4, 7.8, -mv.z);
              a = kind > 1.5 ? 0.07 + 0.2 * step(0.9, seed) : (0.9 + 0.1 * depth) * fade;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              gl_FragColor = vec4(col, a * smoothstep(0.5, 0.34, r));
            }
          `,
        });

        renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
        renderer.autoClear = false;
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        const knot = new THREE.Points(geo, mat);
        knot.frustumCulled = false;
        scene.add(knot);

        const dust = new THREE.Points(dgeo, mat);
        dust.frustumCulled = false;
        scene.add(dust);
        cam.position.z = 9;

        const stillMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const words = Array.from(hero.querySelectorAll<HTMLSpanElement>('span[data-p]'));
        const C = words.length;

        const TU = {
          t: U.t,
          intro: U.intro,
          pr: U.pr,
          force: U.force,
          ptr: { value: new THREE.Vector2(-9999, -9999) },
          hov: { value: new Array<number>(C).fill(0) },
          H: { value: 1 },
        };

        tmat = new THREE.ShaderMaterial({
          uniforms: TU,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          vertexShader: `
            uniform float t, intro, pr, force, H;
            uniform vec2 ptr;
            uniform float hov[${C}];
            attribute float seed, word, line, edge;
            varying vec3 col;
            varying float a;
            void main() {
              int idx = clamp(int(word + 0.5), 0, ${Math.max(0, C - 1)});
              float h = hov[idx];
              float e = clamp(intro * 1.6 - seed * 0.6, 0.0, 1.0);
              float invE = max(0.0, 1.0 - e);
              e = 1.0 - invE * invE * invE;
              vec2 p = position.xy + (1.0 - e) * vec2(sin(seed * 91.0), cos(seed * 57.0)) * 60.0;
              p += 0.09 * vec2(sin(t * 0.9 + seed * 40.0), cos(t * 0.8 + seed * 60.0));
              p += h * vec2(sin(t * 2.6 + seed * 50.0 + position.y * 0.2), cos(t * 2.3 + seed * 70.0 + position.x * 0.12)) * 0.7;
              vec2 d = p - ptr;
              float near = exp(-dot(d, d) / 1500.0) * force;
              p += d / (length(d) + 0.001) * near * (1.4 + seed * 3.6);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
              gl_PointSize = max((0.82 + (seed - 0.5) * 0.1) * pr, 1.05);
              float sheenArg = (position.x + position.y * 0.6 - mod(t * 150.0, 4200.0) + 600.0) / 150.0;
              float sheen = exp(-(sheenArg * sheenArg));
              col = mix(vec3(0.73, 0.66, 0.53), vec3(0.918, 0.902, 0.863), line);
              col = mix(col, vec3(1.0, 0.97, 0.88), max(sheen * 0.75, max(h, near))) + (seed - 0.5) * 0.07;
              a = 0.96;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              gl_FragColor = vec4(col, a * smoothstep(0.5, 0.3, r));
            }
          `,
        });

        const tscene = new THREE.Scene();
        const tcam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
        const pad = document.createElement('canvas');
        const pg = pad.getContext('2d', { willReadFrequently: true });

        function buildText() {
          if (!pg || !hero || hero.clientWidth === 0 || hero.clientHeight === 0) return;
          const hr = hero.getBoundingClientRect();
          const P: number[] = [];
          const SE: number[] = [];
          const WO: number[] = [];
          const LI: number[] = [];
          const ED: number[] = [];
          const curW = hero.clientWidth;

          words.forEach((el, w) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const fs = parseFloat(cs.fontSize);
            if (!r.width || !r.height || !fs || !Number.isFinite(fs)) return;
            const k = 4;
            const cw = Math.max(1, Math.ceil((r.width + 10) * k));
            const ch = Math.max(1, Math.ceil(fs * 1.6 * k));
            pad.width = cw;
            pad.height = ch;

            pg.setTransform(k, 0, 0, k, 0, 0);
            pg.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
            if ('letterSpacing' in pg) {
              (pg as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
                cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
            }
            pg.textBaseline = 'middle';
            pg.fillStyle = '#fff';
            pg.fillText(el.textContent ?? '', 5, fs * 0.8);

            const data = pg.getImageData(0, 0, cw, ch).data;
            const on = (x: number, y: number) => {
              const ix = x | 0;
              const iy = y | 0;
              return ix >= 0 && iy >= 0 && ix < cw && iy < ch && data[(iy * cw + ix) * 4 + 3] > 127;
            };

            const x0 = r.left - hr.left - 5;
            const y0 = r.top - hr.top + r.height / 2 - fs * 0.8;
            const addPt = (x: number, y: number, edgeFlag: number) => {
              const pxVal = x0 + x;
              const pyVal = TU.H.value - (y0 + y);
              if (!Number.isFinite(pxVal) || !Number.isFinite(pyVal)) return;
              P.push(pxVal, pyVal, 0);
              SE.push(Math.random());
              WO.push(w);
              LI.push(1 - Math.min(Math.max((y - fs * 0.45) / (fs * 0.7), 0), 1));
              ED.push(edgeFlag);
            };

            const gap = 0.48;
            const cells = new Map<string, [number, number]>();
            for (let y = 1; y < ch - 1; y++) {
              for (let x = 1; x < cw - 1; x++) {
                if (!on(x, y) || (on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1))) continue;
                const cx = x / k;
                const cy = y / k;
                const gx = (cx / gap) | 0;
                const gy = (cy / gap) | 0;
                let free = true;
                for (let a = -1; a < 2 && free; a++) {
                  for (let b = -1; b < 2; b++) {
                    const q = cells.get(`${gx + a},${gy + b}`);
                    if (q && Math.hypot(q[0] - cx, q[1] - cy) < gap) {
                      free = false;
                      break;
                    }
                  }
                }
                if (free) {
                  cells.set(`${gx},${gy}`, [cx, cy]);
                  addPt(cx, cy, 1);
                }
              }
            }

            const sx = 0.68;
            const sy = sx * 0.866;
            for (let j = 0, y = 0; y < fs * 1.6; j++, y += sy) {
              for (let x = (j & 1) * (sx / 2); x < r.width + 10; x += sx) {
                const lx = x + (Math.random() - 0.5) * 0.12;
                const ly = y + (Math.random() - 0.5) * 0.12;
                const m = 0.2 * k;
                if (on(lx * k, ly * k) && on(lx * k - m, ly * k) && on(lx * k + m, ly * k) && on(lx * k, ly * k - m) && on(lx * k, ly * k + m)) {
                  addPt(lx, ly, 0);
                }
              }
            }

            const anchor = el.parentElement;
            if (anchor) {
              const talk = anchor.classList.contains('dk-hero-talk');
              if (talk || anchor.hasAttribute('aria-current')) {
                const ph = curW <= 760;
                const from = r.width + (ph ? 14 : 22);
                const len = ph ? 28 : talk ? 48 : 66;
                for (let x = from; x < from + len; x += 0.5) {
                  addPt(x, fs * 0.8 + 1, 0);
                  addPt(x, fs * 0.8 + 1.7, 0);
                }
              }
            }
          });

          const G = new THREE.BufferGeometry();
          const tAttrs: Array<[string, number[], number]> = [
            ['position', P, 3],
            ['seed', SE, 1],
            ['word', WO, 1],
            ['line', LI, 1],
            ['edge', ED, 1],
          ];
          for (const [attrName, vals, itemSize] of tAttrs) {
            G.setAttribute(attrName, new THREE.Float32BufferAttribute(vals, itemSize));
          }

          if (textPoints) {
            textPoints.geometry.dispose();
            tscene.remove(textPoints);
            textPoints = null;
          }
          sanitizeBufferGeometry(G, 'text');
          textPoints = new THREE.Points(G, tmat!);
          textPoints.frustumCulled = false;
          textPoints.visible = P.length > 0;
          tscene.add(textPoints);
        }

        const BU = {
          m: { value: new THREE.Vector2(-999, -999) },
          hit: { value: new THREE.Vector2() },
          age: U.age,
          force: U.force,
          t: U.t,
          intro: U.intro,
          pr: { value: 1 },
          res: { value: new THREE.Vector2(1, 1) },
          par: { value: new THREE.Vector2() },
          ctr: { value: new THREE.Vector2() },
          rad: { value: 1 },
        };

        const q = small ? 0.33 : 1;
        const bp: number[] = [];
        const bs: number[] = [];
        const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1 - rnd(), 1e-7))) * Math.cos(6.283 * rnd());
        const addBg = (count: number, f: (i: number) => number) => {
          for (let i = 0; i < count; i++) {
            const k = f(i);
            const ter = k % 20 > 5.5 && k % 20 < 10.5;
            const across = (k > 10.5 && k < 13) || k % 20 > 10.5 || ter ? rnd() : gauss();
            bp.push(rnd(), Number.isFinite(across) ? across : 0, Number.isFinite(k) ? k : 0);
            bs.push(rnd());
          }
        };
        const pick = () => {
          const v = rnd();
          return v < 0.24 ? 0 : v < 0.38 ? 1 : v < 0.64 ? 2 : v < 0.83 ? 3 : v < 0.91 ? 4 : 5;
        };

        addBg(Math.round(84000 * q), pick);
        addBg(Math.round(90000 * q), (i) => 6 + (i % 5));
        addBg(Math.round(5000 * q), () => 11);
        addBg(Math.round(520 * q), () => 20 + pick());
        addBg(Math.round(2600 * q), () => 12);
        addBg(Math.round(160 * q), (i) => 26 + (i % 5));

        bgeo = new THREE.BufferGeometry();
        bgeo.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
        bgeo.setAttribute('seed', new THREE.Float32BufferAttribute(bs, 1));
        sanitizeBufferGeometry(bgeo, 'background');

        bmat = new THREE.ShaderMaterial({
          uniforms: BU,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: `
            uniform float t, intro, pr, force, age;
            uniform vec2 res, par, m, hit;
            attribute float seed;
            varying vec3 col;
            varying float a, soft;
            vec2 bez(vec2 p, vec2 q, vec2 r, vec2 s, float u) {
              float v = 1.0 - u;
              return v * v * v * p + 3.0 * v * v * u * q + 3.0 * v * u * u * r + u * u * u * s;
            }
            float hsh(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }
            float noise(vec2 p) {
              vec2 i = floor(p), f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x),
                mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x),
                f.y
              );
            }
            float land(vec2 p) {
              return noise(p) * 0.72 + noise(p * 2.3 + 7.0) * 0.28;
            }
            void main() {
              float u = position.x, v = position.y, k = position.z, haze = step(19.5, k);
              k -= haze * 20.0;
              float h1 = fract(seed * 13.7), h2 = fract(seed * 71.3), glint = step(0.985, h2);
              float x = 0.0, y = 0.0, size = 0.7 + 1.3 * h1 * h1 + glint;
              if (k < 5.5) {
                u = fract(u + t * 0.006 * (0.4 + h1));
                vec2 c = vec2(0.0), e = vec2(0.0);
                float w0 = 0.05, w1 = 0.02, gain = 1.0;
                #define DK_PATH(A, B, C, D) { c = bez(A, B, C, D, u); e = bez(A, B, C, D, min(u + 0.01, 1.0)); }
                if (k < 0.5) { DK_PATH(vec2(-0.06, 0.08), vec2(0.24, 0.20), vec2(0.14, 0.80), vec2(0.52, 0.73)) w0 = 0.13; w1 = 0.028; gain = 1.05; }
                else if (k < 1.5) { DK_PATH(vec2(-0.06, 0.60), vec2(0.08, 0.42), vec2(0.22, 0.34), vec2(0.38, 0.39)) w0 = 0.05; w1 = 0.015; gain = 0.4; }
                else if (k < 2.5) { DK_PATH(vec2(1.06, 0.50), vec2(0.80, 0.56), vec2(0.82, 0.10), vec2(0.47, 0.19)) w0 = 0.11; w1 = 0.02; }
                else if (k < 3.5) { DK_PATH(vec2(1.06, 0.90), vec2(0.90, 0.62), vec2(0.76, 0.82), vec2(0.57, 0.66)) w0 = 0.075; w1 = 0.022; gain = 0.55; }
                else if (k < 4.5) { DK_PATH(vec2(0.80, -0.07), vec2(0.74, 0.12), vec2(0.67, 0.22), vec2(0.63, 0.46)) w0 = 0.09; w1 = 0.015; gain = 0.32; }
                else { DK_PATH(vec2(-0.05, 0.74), vec2(0.10, 0.66), vec2(0.22, 0.90), vec2(0.40, 0.86)) w0 = 0.08; w1 = 0.03; gain = 0.4; }
                vec2 tgVec = (e - c) * res;
                float tgLen = length(tgVec);
                vec2 tg = tgLen > 1e-5 ? tgVec / tgLen : vec2(1.0, 0.0);
                vec2 nm = vec2(-tg.y, tg.x);
                float w = mix(w0, w1, u) * (0.6 + 0.4 * sin(u * 7.0 + k * 2.3 + t * 0.14));
                float tw = sin(u * 8.0 + k * 1.7 - t * 0.25);
                float off = w * (v * 0.55 * (0.35 + abs(tw)) + 0.5 * tw * sin(seed * 9.0));
                float stray = step(0.9, h1);
                off *= 1.0 + stray * 2.6 * h2;
                off += 0.014 * sin(u * 13.0 + k * 3.0 - t * 0.5 + v) + 0.008 * sin(u * 29.0 + seed * 4.0 + t * 0.35);
                vec2 pt = c + nm * off * res.y / max(res.x, 1.0);
                x = pt.x;
                y = pt.y;
                float creaseArg = (v - 1.1 * sin(u * 6.0 + k + t * 0.1)) * 1.8;
                float crease = exp(-(creaseArg * creaseArg));
                a = (0.08 + 0.36 * crease + glint * 0.45) * (1.0 - 0.55 * stray) * gain * smoothstep(1.0, 0.62, u);
                float dz = fract(seed * 29.3);
                float far = (k < 0.5 || (k > 1.5 && k < 2.5)) ? 1.0 : 0.72;
                size *= (0.65 + 0.9 * dz * dz) * far;
                a *= (0.6 + 0.75 * dz) * (0.75 + 0.5 * noise(vec2(u * 4.0 - t * 0.05, k * 3.0)));
                y += (dz - 0.5) * w * 0.35;
                if (h2 < 0.035) { size = 3.0 + 3.0 * h1; a *= 0.55; y += 0.02 * sin(t * 0.4 + seed * 30.0); }
              } else if (k < 10.5) {
                float z = max(0.0, (k - 6.0 + v) / 5.0);
                float flow = t * 0.025;
                float wx = (u - 0.5) * (1.12 + 0.25 * z) + 0.5;
                vec2 g = vec2(wx * 4.6 + z * 2.2, z * 4.2 - wx * 1.3);
                float h = land(g + vec2(flow, -flow * 0.6));
                float h_ = land(g + vec2(flow + 0.16, -flow * 0.6 + 0.1));
                float amp = (0.045 + 0.085 * z) * (0.55 + 0.9 * pow(max(0.0, abs(u - 0.5) * 2.0), 1.5) + 0.25 * step(u, 0.4)) * clamp(res.x / max(res.y, 1.0), 0.4, 1.0);
                x = wx;
                y = 0.79 + 0.25 * pow(z, 1.25) - (h - 0.5) * amp * 1.8 + (noise(vec2(wx * 2.6 + z * 3.1, z * 4.7)) - 0.5) * 0.085;
                float crest = smoothstep(0.38, 0.85, h);
                float face = clamp((h - h_) * 5.0, 0.0, 1.0);
                a = 0.025 + 0.42 * crest * crest + 0.34 * face * face + glint * 0.18;
                size *= 0.65 + 0.9 * z;
                if (h2 < 0.02 && z > 0.6) { size = 3.5 + 3.0 * h1; a *= 0.5; }
              } else {
                if (k > 11.5) {
                  x = u + 0.018 * sin(t * 0.07 + v * 11.0 + h1 * 6.0);
                  y = v * 0.34 + 0.01 * sin(t * 0.09 + u * 13.0);
                  float nVal = noise(vec2(u * 5.0 + t * 0.02, v * 4.0));
                  a = (0.08 + 0.3 * nVal * nVal) * (1.0 - 0.6 * v);
                  size *= 0.85;
                } else {
                  x = u + 0.015 * sin(t * 0.08 + v * 9.0 + h1 * 6.0);
                  y = fract(v - t * 0.0025 * (0.3 + h1));
                  float cloud = 0.5 + 0.5 * sin(x * 8.0 + 2.0 * sin(y * 5.0)) * sin(y * 7.0 + 1.5 * sin(x * 4.0));
                  a = (0.05 + 0.3 * cloud * cloud) * (1.0 - 0.6 * smoothstep(0.3, 0.7, length(vec2(u, v) - 0.5)));
                  if (h2 > 0.992) { size = 4.0 + 4.0 * h1; a *= 0.35; }
                }
              }
              if (haze > 0.5) {
                size = 46.0 + 80.0 * h1;
                a = (k < 5.5 ? 0.022 : 0.034) * smoothstep(1.0, 0.7, u);
              }
              vec2 p = vec2(x, 1.0 - y) * res + par * (4.0 + 18.0 * h1 + size * 5.0 * (1.0 - haze));
              vec2 d = p - m;
              float len = length(d) + 0.001;
              float n = exp(-len * len / 20000.0) * force;
              p += (d / len * 55.0 + vec2(-d.y, d.x) / len * 45.0) * n * (0.3 + seed) * (1.0 - haze);
              a *= 1.0 + n * 1.3 * (1.0 - haze);
              vec2 c2 = p - hit;
              float cl = length(c2) + 0.001;
              float wvArg = (cl - age * 620.0) / 55.0;
              float wv = exp(-(wvArg * wvArg)) * exp(-age * 1.8);
              p += c2 / cl * wv * 38.0 * (1.0 - haze);
              a *= 1.0 + wv * 1.5;
              vec2 tq = (p - vec2(res.x * 0.5, res.y * (res.x < 761.0 ? 0.098 : 0.13))) /
                vec2(res.x < 761.0 ? res.x * 0.72 : min(res.x * 0.24, 380.0), max(res.y * 0.038, 1.0));
              float tqLen = dot(tq, tq);
              a *= 1.0 - (res.x < 761.0 ? 0.94 : 0.8) * exp(-(tqLen * tqLen));
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
              gl_PointSize = size * pr * clamp(res.y / 900.0, 0.75, 1.4);
              col = mix(vec3(0.62, 0.49, 0.32), vec3(0.867, 0.835, 0.741), clamp(h1 * h1 + glint, 0.0, 1.0) * (1.0 - haze));
              a *= intro;
              soft = haze;
            }
          `,
          fragmentShader: `
            varying vec3 col;
            varying float a, soft;
            void main() {
              float r = length(gl_PointCoord - 0.5);
              if (r > 0.5) discard;
              float inner = max(0.0, 1.0 - r * 2.0);
              float f = soft > 0.5 ? inner * inner : smoothstep(0.5, 0.2, r);
              gl_FragColor = vec4(col, a * f);
            }
          `,
        });

        const bscene = new THREE.Scene();
        const bg = new THREE.Points(bgeo, bmat);
        bg.frustumCulled = false;
        bscene.add(bg);

        const draw = () => {
          if (!renderer || disposed) return;
          renderer.clear();
          renderer.render(bscene, tcam);
          renderer.render(scene, cam);
          renderer.render(tscene, tcam);
        };

        const size = () => {
          if (!hero || !head || !navLeftEl || !renderer || disposed) return;
          const w = hero.clientWidth;
          const h = hero.clientHeight;
          if (!w || !h) return;
          const pr = Math.min(window.devicePixelRatio || 1, 2);
          const phone = w <= 760;

          renderer.setPixelRatio(pr);
          renderer.setSize(w, h, false);
          U.pr.value = pr;
          U.asp.value = cam.aspect = w / h;
          cam.updateProjectionMatrix();

          tcam.right = w;
          tcam.top = h;
          tcam.updateProjectionMatrix();
          TU.H.value = h;

          const vh = 2 * cam.position.z * Math.tan((19 * Math.PI) / 180);
          const vw = (vh * w) / h;
          const unit = vh / h;

          if (phone) {
            const from = head.offsetTop + head.offsetHeight + 14;
            const to = navLeftEl.offsetTop - 10;
            const span = Math.max(120, to - from);
            knot.scale.setScalar(Math.min((span * unit) / 4.1, (vw * 0.92) / 4.4));
            knot.position.y = (h / 2 - (from + to) / 2) * unit;
          } else {
            knot.scale.setScalar(Math.min((vh * 0.505) / 4.02, (w * (w < 1100 ? 0.44 : 0.318) * unit) / 4.4));
            knot.position.y = vh * 0.025;
          }

          dust.scale.set((vw / 14) * 1.1, (vh / 9) * 1.1, 1);
          hero.style.setProperty('--cy', `${50 - (knot.position.y / vh) * 100}%`);
          BU.res.value.set(w, h);
          BU.ctr.value.set(w / 2, h / 2 + knot.position.y / unit);
          BU.rad.value = (knot.scale.x * 2.2) / unit;
          BU.pr.value = pr;

          buildText();
          if (stillMq.matches) draw();
        };

        const ptr = new THREE.Vector2();
        const aim = new THREE.Vector2();
        const zero = new THREE.Vector2();
        let active = 0;
        let over = -1;

        const updatePointerFromEvent = (e: PointerEvent) => {
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return;
          const lx = e.clientX - rect.left;
          const ly = e.clientY - rect.top;
          const nx = (lx / rect.width) * 2 - 1;
          const ny = -((ly / rect.height) * 2 - 1);
          if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
          ptr.set(nx, ny);
          TU.ptr.value.set(lx, rect.height - ly);
          active = 1;
        };

        const onPointerDown = (e: PointerEvent) => {
          updatePointerFromEvent(e);
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const lx = e.clientX - rect.left;
          const ly = e.clientY - rect.top;
          const nx = (lx / rect.width) * 2 - 1;
          const ny = -((ly / rect.height) * 2 - 1);
          if (Number.isFinite(nx) && Number.isFinite(ny)) {
            U.click.value.set(nx, ny);
            BU.hit.value.set(lx, rect.height - ly);
            U.age.value = 0;
          }
        };

        const leave = () => {
          active = 0;
        };
        const onPointerUp = (e: PointerEvent) => {
          if (e.pointerType === 'touch') {
            leave();
            over = -1;
          }
        };

        window.addEventListener('pointermove', updatePointerFromEvent, { passive: true });
        window.addEventListener('pointerdown', onPointerDown, { passive: true });
        document.documentElement.addEventListener('pointerleave', leave);
        window.addEventListener('pointercancel', leave);
        window.addEventListener('pointerup', onPointerUp);
        cleanupFns.push(() => {
          window.removeEventListener('pointermove', updatePointerFromEvent);
          window.removeEventListener('pointerdown', onPointerDown);
          document.documentElement.removeEventListener('pointerleave', leave);
          window.removeEventListener('pointercancel', leave);
          window.removeEventListener('pointerup', onPointerUp);
        });

        words.forEach((el, i) => {
          const anchor = el.parentElement;
          if (!anchor) return;
          const onEnter = () => {
            over = i;
            if (stillMq.matches) {
              TU.hov.value[i] = 0.001;
              draw();
            }
          };
          const onLeave = () => {
            if (over === i) over = -1;
            if (stillMq.matches) {
              TU.hov.value[i] = 0;
              draw();
            }
          };
          anchor.addEventListener('pointerenter', onEnter);
          anchor.addEventListener('pointerdown', onEnter);
          anchor.addEventListener('focus', onEnter);
          anchor.addEventListener('pointerleave', onLeave);
          anchor.addEventListener('blur', onLeave);
          cleanupFns.push(() => {
            anchor.removeEventListener('pointerenter', onEnter);
            anchor.removeEventListener('pointerdown', onEnter);
            anchor.removeEventListener('focus', onEnter);
            anchor.removeEventListener('pointerleave', onLeave);
            anchor.removeEventListener('blur', onLeave);
          });
        });

        await Promise.race([
          Promise.all([
            document.fonts.load('400 40px Geist'),
            document.fonts.load("300 40px 'Cormorant Garamond'"),
            document.fonts.load("300 20px 'Cormorant Garamond'"),
            document.fonts.ready,
          ]).catch(() => {}),
          new Promise<void>((resolve) => window.setTimeout(resolve, 750)),
        ]);

        if (disposed) return;

        size();
        setParticlesReady(true);

        const onResize = () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(size, 120);
        };
        const onFontDone = () => size();
        window.addEventListener('resize', onResize, { passive: true });
        document.fonts.addEventListener('loadingdone', onFontDone);
        cleanupFns.push(() => {
          window.removeEventListener('resize', onResize);
          document.fonts.removeEventListener('loadingdone', onFontDone);
        });

        if (typeof IntersectionObserver !== 'undefined') {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              inViewport = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          );
          intersectionObserver.observe(hero);
        }

        const startRenderMode = () => {
          if (!renderer || disposed) return;
          if (stillMq.matches) {
            renderer.setAnimationLoop(null);
            U.intro.value = 1;
            draw();
          } else {
            let last = performance.now();
            let s = 0;
            renderer.setAnimationLoop(() => {
              if (disposed) return;
              const now = performance.now();
              if (!inViewport) {
                last = now;
                return;
              }
              const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
              last = now;
              s += dt;
              U.t.value = s;

              if (introActiveRef.current) {
                U.intro.value = 0;
              } else {
                if (bornRef.current === null) bornRef.current = now;
                U.intro.value = Math.max(0, Math.min((now - bornRef.current) / 2600, 1));
              }

              const k = (r: number) => 1 - Math.exp(-r * dt);
              aim.lerp(active ? ptr : zero, k(4));
              U.mouse.value.lerp(ptr, k(9));
              U.force.value += (active - U.force.value) * k(active ? 3 : 1.8);
              TU.hov.value.forEach((v, idx) => {
                TU.hov.value[idx] = v + ((over === idx ? 1 : 0) - v) * k(over === idx ? 7 : 3.5);
              });
              knot.rotation.y += (aim.x * 0.42 + Math.sin(s * 0.28) * 0.08 - knot.rotation.y) * k(2.6);
              knot.rotation.x += (-aim.y * 0.24 + Math.sin(s * 0.21) * 0.05 - knot.rotation.x) * k(2.6);
              U.light.value.set(-0.5 + aim.x * 0.7, 0.6 + aim.y * 0.4, 0.65);
              amb.style.transform = `translate3d(${-aim.x * 9}px,${aim.y * 6}px,0)`;
              dust.position.x += (-aim.x * 0.22 - dust.position.x) * k(2);
              dust.position.y += (-aim.y * 0.14 + Math.sin(s * 0.12) * 0.08 - dust.position.y) * k(2);
              BU.par.value.set(-aim.x, -aim.y);
              BU.m.value.lerp(TU.ptr.value, k(7));
              U.age.value += dt;
              draw();
            });
          }
        };

        stillMq.addEventListener('change', startRenderMode);
        cleanupFns.push(() => stillMq.removeEventListener('change', startRenderMode));
        startRenderMode();
      } catch (err) {
        activateFallback(err);
      }
    })();

    return () => {
      disposed = true;
      window.clearTimeout(resizeTimer);
      intersectionObserver?.disconnect();
      for (const fn of cleanupFns) fn();
      if (renderer) {
        renderer.setAnimationLoop(null);
        renderer.dispose();
      }
      geo?.dispose();
      dgeo?.dispose();
      bgeo?.dispose();
      textPoints?.geometry.dispose();
      mat?.dispose();
      tmat?.dispose();
      bmat?.dispose();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="home"
      aria-label="DuoKarma Hero"
      className={`dk-hero${particlesReady ? ' is-ready' : ''}${webglFallback ? ' is-fallback' : ''}`}
    >
      <style>{HERO_STYLES}</style>
      <div ref={ambRef} className="dk-hero-amb" aria-hidden="true" />
      <div className="dk-hero-vig" aria-hidden="true" />
      <canvas ref={canvasRef} className="dk-hero-canvas" aria-hidden="true" />
      <img className="dk-hero-fallback" alt="DuoKarma Emblem" src={FALLBACK_LOGO_SRC} />

      <a
        ref={brandRef}
        href="#home"
        className="dk-hero-brand"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(null);
        }}
      >
        <span data-p>DuoKarma</span>
      </a>

      <Link
        to="/contact"
        className="dk-hero-talk"
        onClick={() => trackSeoEvent('contact_click', { method: 'cta', location: 'hero_top_right' })}
      >
        <span data-p>Let&apos;s Talk</span>
      </Link>

      <nav ref={navLeftRef} className="dk-hero-nav dk-hero-nav-l" aria-label="Explore">
        <a
          href="#home"
          aria-current="page"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(null);
          }}
        >
          <span data-p>Home</span>
        </a>
        <a
          href="#folio"
          onClick={(e) => {
            e.preventDefault();
            trackSeoEvent('project_click', { source: 'hero_nav_portfolio' });
            scrollToTarget('folio');
          }}
        >
          <span data-p>Portfolio</span>
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('work');
          }}
        >
          <span data-p>Products</span>
        </a>
        <a
          href="#process"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('process');
          }}
        >
          <span data-p>Process</span>
        </a>
      </nav>

      <nav className="dk-hero-nav dk-hero-nav-r" aria-label="Company">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('about');
          }}
        >
          <span data-p>About</span>
        </a>
        <Link to="/founders">
          <span data-p>Founders</span>
        </Link>
        <a
          href="#collaborate"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('collaborate');
          }}
        >
          <span data-p>Careers</span>
        </a>
        <Link
          to="/contact"
          onClick={() => trackSeoEvent('contact_click', { method: 'nav', location: 'hero_right_nav' })}
        >
          <span data-p>Contact</span>
        </Link>
      </nav>

      <h1 className="dk-hero-title">We build products. We engineer possibilities.</h1>
      <div className="dk-hero-scroll" aria-hidden="true" />
    </section>
  );
});
