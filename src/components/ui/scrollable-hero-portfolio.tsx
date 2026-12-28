"use client";
/* Scrollable Hero Portfolio by AutomateFlows.
   A portfolio book on a desk, light or dark: scroll to open the cover and turn its pages.
   Original 18-band matrix3d PageTurn, Cover, spine shadows, and book depth preserved for DuoKarma,
   paired with native sticky scroll runway when embedded so readers scroll smoothly through the volume. */
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

const STYLES = `
.fw-sheet {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  container-type: size;
  isolation: isolate;
  color: #dcd7cd;
  background: #131417;
  font-family: var(--fw-sans);
  text-align: left;
}
.fw-sheet *, .fw-sheet *::before, .fw-sheet *::after { box-sizing: border-box; }
.fw-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
  display: flex;
  flex-direction: column;
  padding: 6.5% 7.5%;
  background:
    radial-gradient(ellipse 90% 80% at 30% 15%, rgba(255, 248, 232, 0.025), transparent 65%),
    linear-gradient(155deg, #16171b 0%, #121316 55%, #0e0f12 100%);
}
.fw-page::-webkit-scrollbar { display: none; }
.fw-page h2, .fw-page h3, .fw-page p, .fw-page ul, .fw-page dl, .fw-page dd { margin: 0; }
.fw-page button {
  color: inherit; border: 0; padding: 0; border-radius: 0; background: none;
  cursor: pointer; font: inherit; letter-spacing: inherit; text-align: inherit;
  touch-action: manipulation; -webkit-tap-highlight-color: transparent;
}
.fw-page button:focus-visible { outline: 2px solid #cbb489; outline-offset: 2px; }

/* ---- DuoKarma Inside-Book Editorial Content (Smaller + Lighter Shade + Proper Photo Cropping) ---- */
.fw-dk-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 2.5cqw;
  padding-bottom: 2.4cqh;
  border-bottom: 1px solid rgba(230, 224, 212, 0.08);
  flex: none;
}
.fw-dk-eyebrow {
  font: 500 clamp(7.5px, 1.75cqw, 9.5px)/1.3 "Montserrat", var(--fw-sans);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #b7a27c;
}
.fw-dk-tag {
  font: 500 clamp(7.5px, 1.7cqw, 9px)/1.3 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #7d786f;
  white-space: nowrap;
}
.fw-dk-info-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2.2cqh;
  padding-block: 2.5cqh;
}
.fw-dk-title-block {
  display: flex;
  flex-direction: column;
  gap: 0.9cqh;
}
.fw-dk-title {
  font: 300 clamp(16px, 5.1cqw, 28px)/1.1 "Fraunces", "Literata Variable", Georgia, serif;
  letter-spacing: -0.025em;
  color: #dfd9ce;
}
.fw-dk-subtitle {
  font: 400 clamp(9.5px, 2.25cqw, 12.5px)/1.35 var(--fw-sans);
  color: #b4a17e;
  letter-spacing: 0.01em;
}
.fw-dk-copy {
  max-width: 42ch;
  font: 350 clamp(9px, 2.05cqw, 11.5px)/1.58 var(--fw-sans);
  color: #9e988d;
  letter-spacing: -0.005em;
}
.fw-dk-highlights {
  list-style: none;
  padding: 2cqh 0 0;
  border-top: 1px solid rgba(230, 224, 212, 0.075);
  display: flex;
  flex-direction: column;
  gap: 1.25cqh;
}
.fw-dk-highlights li {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: baseline;
  gap: 2.2cqw;
  font: 350 clamp(8.5px, 1.9cqw, 10.8px)/1.42 var(--fw-sans);
  color: #938e83;
}
.fw-dk-highlights li span {
  font: 500 clamp(7.5px, 1.65cqw, 9px)/1 ui-monospace, "Cascadia Mono", Consolas, monospace;
  color: #9f8c69;
  opacity: 0.85;
}
.fw-dk-foot {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3cqw;
  padding-top: 2.1cqh;
  border-top: 1px solid rgba(230, 224, 212, 0.08);
}
.fw-dk-foot-item {
  display: flex;
  flex-direction: column;
  gap: 0.4cqh;
}
.fw-dk-foot-item dt {
  font: 500 clamp(7px, 1.6cqw, 8.5px)/1.2 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #6d6860;
}
.fw-dk-foot-item dd {
  font: 400 clamp(8.5px, 1.95cqw, 10.8px)/1.3 var(--fw-sans);
  color: #bdb6aa;
}
.fw-dk-visual-page {
  justify-content: space-between;
  background:
    radial-gradient(ellipse 85% 75% at 50% 48%, rgba(255, 248, 232, 0.025), transparent 72%),
    linear-gradient(155deg, #15161a 0%, #101114 60%, #0c0d10 100%);
}
.fw-dk-view-tabs {
  display: inline-flex;
  align-items: center;
  gap: 1.6cqw;
}
.fw-page .fw-dk-view-tab {
  font: 500 clamp(7.5px, 1.65cqw, 9px)/1.2 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #777269;
  padding-bottom: 0.4cqh;
  border-bottom: 1px solid transparent;
  transition: color 0.18s ease, border-color 0.18s ease;
}
.fw-page .fw-dk-view-tab[data-selected="true"] {
  color: #cfc0a2;
  border-bottom-color: rgba(207, 192, 162, 0.65);
}
.fw-dk-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.2cqh;
  padding-block: 2.6cqh;
}
.fw-dk-frame {
  position: relative;
  width: 100%;
  max-height: 100%;
  overflow: hidden;
  border-radius: 3px;
  background: #0b0c0e;
  border: 1px solid rgba(232, 226, 214, 0.1);
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.48),
    0 2px 6px rgba(0, 0, 0, 0.35),
    inset 0 0 0 1px rgba(255, 255, 255, 0.03);
}
.fw-dk-frame img {
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
  -webkit-user-drag: none;
}
.fw-dk-thumbs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2cqw;
  flex: none;
}
.fw-page .fw-dk-thumb {
  width: 14cqw;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 2px;
  border: 1px solid rgba(232, 226, 214, 0.12);
  opacity: 0.48;
  transition: opacity 0.18s ease, border-color 0.18s ease;
}
.fw-page .fw-dk-thumb[data-selected="true"] {
  opacity: 1;
  border-color: rgba(207, 192, 162, 0.65);
}
.fw-dk-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
}
.fw-dk-visual-foot {
  flex: none;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 2.5cqw;
  padding-top: 2cqh;
  border-top: 1px solid rgba(230, 224, 212, 0.08);
}
.fw-dk-caption {
  font: 350 clamp(8px, 1.85cqw, 10.5px)/1.3 var(--fw-sans);
  color: #8f897e;
}
.fw-dk-pagenum {
  font: 500 clamp(7.5px, 1.7cqw, 9px)/1.3 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.12em;
  color: #746f66;
  white-space: nowrap;
}
.fw-dk-contents-title {
  font: 300 clamp(17px, 5.4cqw, 29px)/1.05 "Fraunces", "Literata Variable", Georgia, serif;
  letter-spacing: -0.025em;
  color: #dfd9ce;
  margin-top: 2.4cqh;
  margin-bottom: 2cqh;
  flex: none;
}
.fw-dk-contents-list {
  flex: 1;
  min-height: 0;
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-rows: repeat(8, minmax(0, 1fr));
  border-bottom: 1px solid rgba(230, 224, 212, 0.08);
}
.fw-dk-contents-list li {
  min-height: 0;
  display: flex;
  border-top: 1px solid rgba(230, 224, 212, 0.08);
}
.fw-page .fw-dk-contents-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2.5cqw;
  padding-inline: 0.4cqw;
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.fw-page .fw-dk-contents-btn:hover {
  opacity: 0.85;
  transform: translateX(2px);
}
.fw-dk-contents-left {
  display: flex;
  align-items: baseline;
  gap: 2.5cqw;
  min-width: 0;
}
.fw-dk-contents-num {
  font: 500 clamp(7.5px, 1.7cqw, 9px)/1 ui-monospace, "Cascadia Mono", Consolas, monospace;
  color: #9e8b67;
  flex: none;
}
.fw-dk-contents-name {
  font: 400 clamp(9.5px, 2.25cqw, 12.2px)/1.2 var(--fw-sans);
  color: #d6d0c5;
  white-space: nowrap;
}
.fw-dk-contents-cat {
  font: 350 clamp(8px, 1.85cqw, 10px)/1.2 var(--fw-sans);
  color: #7c776e;
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fw-dk-mosaic {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2.6cqw;
  align-content: center;
  padding-block: 2.5cqh;
}
.fw-dk-mosaic-tile {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 3px;
  background: #0c0d0f;
  border: 1px solid rgba(232, 226, 214, 0.09);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.38);
}
.fw-dk-mosaic-tile img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  user-select: none;
}
.fw-dk-mosaic-label {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 2.2cqh 2cqw 1cqh;
  background: linear-gradient(180deg, transparent 0%, rgba(8, 9, 11, 0.65) 45%, rgba(8, 9, 11, 0.94) 100%);
  font: 500 clamp(7px, 1.55cqw, 8.5px)/1.2 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #dfd8ca;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
}
.fw-dk-private-list {
  display: flex;
  flex-direction: column;
  gap: 2cqh;
  padding-top: 2cqh;
  border-top: 1px solid rgba(230, 224, 212, 0.08);
}
.fw-dk-private-item {
  display: flex;
  flex-direction: column;
  gap: 0.45cqh;
}
.fw-dk-private-item strong {
  font: 450 clamp(9.5px, 2.15cqw, 11.8px)/1.3 var(--fw-sans);
  color: #d2ccc0;
}
.fw-dk-private-item span {
  font: 350 clamp(8.5px, 1.9cqw, 10.6px)/1.45 var(--fw-sans);
  color: #8f897f;
}
.fw-back {
  color: #dfd9ce;
  background: radial-gradient(ellipse at 30% 20%, #1c1d21, #0c0d0f 75%);
  justify-content: space-between;
}
.fw-end-signature {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 3.2cqw;
}
.fw-end-logo {
  width: 22cqw;
  height: auto;
  display: block;
}
.fw-end-signature h2 {
  font: 300 clamp(18px, 6.2cqw, 34px)/1 "Fraunces", "Literata Variable", Georgia, serif;
  letter-spacing: -0.025em;
  color: #dcd6ca;
  white-space: nowrap;
}
.fw-end-signature p {
  font: 400 clamp(8px, 1.85cqw, 10px)/1.4 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #7d776d;
}

/* ---- Original 21st.dev PageTurn Curl, Specular Highlights, Shadows, Book Depth & Geometry ---- */
.fw-sheet[data-active=false] *, .fw-sheet[data-active=false] *::before, .fw-sheet[data-active=false] *::after {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  .fw-sheet *, .fw-sheet *::before, .fw-sheet *::after {
    animation: none !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
  }
}
.fw-turn {
  position: absolute; inset: 0; z-index: 12; pointer-events: none; user-select: none;
  perspective: max(1250px, calc(var(--fw-leaf-width, 450px) * 4.8));
  perspective-origin: 50% 75%;
  filter: var(--fw-turn-filter, none);
}
.fw-turn-piece {
  position: absolute; top: 0; left: 50%; height: 100%; width: var(--fw-leaf-width);
  transform-origin: 0 0; transform-style: preserve-3d; will-change: transform;
}
.fw-turn-face {
  position: absolute; inset: 0; overflow: hidden; background: #dcdcd9;
  backface-visibility: hidden; -webkit-backface-visibility: hidden;
}
.fw-turn-face-front { clip-path: var(--fw-cut-front); transform: translateZ(.48px); }
.fw-turn-face-back {
  clip-path: var(--fw-cut-back); transform: rotateY(180deg) translateZ(.48px);
  --fw-gradient-angle: 295.8deg;
}
.fw-turn-face::after {
  content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none;
  border: 1px solid #ffffff40;
  box-shadow: inset 0 -1px 0 #3c3c3e, inset 0 1px 0 #ffffff55;
  background:
    linear-gradient(var(--fw-gradient-angle, 64.2deg), rgb(225 233 255 / var(--fw-light-start, 0)) var(--fw-start), rgb(225 233 255 / var(--fw-light-end, 0)) var(--fw-end)),
    linear-gradient(var(--fw-gradient-angle, 64.2deg), rgb(12 16 26 / var(--fw-shade-start, 0)) var(--fw-start), rgb(12 16 26 / var(--fw-shade-end, 0)) var(--fw-end));
}
.fw-turn-print { position: absolute; inset: 0; color: var(--ink, #dcd7cd); background: var(--paper, #131417); }
.fw-turn-print::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, #13131f56, transparent 9%); }
.fw-turn-face-back .fw-turn-print::after { background: linear-gradient(270deg, #13131f56, transparent 9%); }
.fw-turn-print *, .fw-turn-print *::before, .fw-turn-print *::after { animation-play-state: paused !important; }
.fw-turn-shadow {
  position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible;
  pointer-events: none; opacity: var(--fw-shadow-alpha, 0);
}
.fw-turn-shadow-soft { fill: #080911; opacity: .46; filter: blur(calc(2.2 * var(--fw-penumbra, 5px))); }
.fw-turn-shadow-core { fill: #06070d; opacity: .84; filter: blur(var(--fw-penumbra, 5px)); }

.fw-runway {
  position: relative;
  width: 100%;
  background: #030304;
}
.fw-desk {
  font-family: "Manrope Variable", "Manrope", Arial, sans-serif;
  color: #f4eee2;
  background: #241c16;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  --paper: #131417;
  --ink: #dcd7cd;
  --copper: #d8d8d4;
  --fw-sans: "Manrope Variable", "Manrope", Arial, Helvetica, sans-serif;
  --fw-open: 0;
  --fw-volume-progress: 0;
  --leaf-w: min(37vw, calc((100svh - 230px) * 1.28), 600px);
  --fw-bg: var(--color-background, #e9e8e4);
  --fw-fg: var(--color-foreground, #111113);
  --fw-muted: var(--color-muted-foreground, #55565b);
  --fw-ring: var(--color-ring, #5b6cff);
  --fw-desk-filter: grayscale(.94) brightness(1.5) contrast(.62);
  --fw-pool-filter: grayscale(1) brightness(1.5) contrast(.82);
  --fw-pool-tint: #ffffff38;
  --fw-wash: radial-gradient(ellipse 86% 100% at 52% 52%, transparent 38%, #f3f2ee8c 72%, #f1f0ecd9 100%);
  --fw-left-wash: linear-gradient(90deg, #f2f1edc4, #f2f1ed70 30%, transparent 55%);
  color-scheme: light;
  position: relative;
  isolation: isolate;
  height: 100svh;
  min-height: 320px;
  width: 100%;
  overflow: clip;
  overscroll-behavior: none;
}
.fw-desk[data-embedded="true"] {
  position: sticky;
  top: 0;
}
.fw-desk[data-theme="dark"], :where(.dark) .fw-desk[data-theme="system"] {
  --fw-bg: var(--color-background, #030304);
  --fw-fg: var(--color-foreground, #f4f4f2);
  --fw-muted: var(--color-muted-foreground, #a6a7aa);
  --fw-ring: var(--color-ring, #cfd6ff);
  --fw-desk-filter: grayscale(.85) brightness(.34) contrast(1.35);
  --fw-pool-filter: grayscale(1) brightness(1.25) contrast(1.28) sepia(.12) hue-rotate(175deg) saturate(.9);
  --fw-pool-tint: #dfe8ff1c;
  --fw-wash: radial-gradient(ellipse 86% 100% at 52% 52%, transparent 42%, #01010280 72%, #000000c8 100%);
  --fw-left-wash: linear-gradient(transparent, transparent);
  color-scheme: dark;
}
.fw-desk { background: var(--fw-bg); color: var(--fw-fg); }
.fw-desk, .fw-desk *, .fw-desk *::before, .fw-desk *::after { box-sizing: border-box; }
.fw-desk button { font: inherit; }
.fw-desk button:enabled { cursor: pointer; }
.fw-desk :focus-visible { outline: 2px solid var(--fw-ring); outline-offset: 4px; }
.fw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.fw-scenery {
  --desk-photo: url("https://cdn.21st.dev/assets/mirror/f6/f6fb9eac765f6a8d4543f71fe4839de512bce0c5d6f5fe8d9257f92063ab4257.webp") center 24% / cover no-repeat;
  position: absolute; z-index: -2; inset: -1%; pointer-events: none; isolation: isolate;
  background: var(--fw-bg);
  transform: scale(calc(1 + .04 * var(--fw-open)));
}
.fw-scenery::before, .fw-scenery::after {
  content: ""; position: absolute; inset: 0; background: var(--desk-photo);
}
.fw-scenery::before { filter: var(--fw-desk-filter); }
.fw-scenery::after {
  filter: var(--fw-pool-filter);
  mask-image: radial-gradient(ellipse 46% 58% at 52% 54%, #000 0%, #000e 26%, #0008 50%, #0003 70%, transparent 90%);
}
.fw-desk::before {
  content: ""; position: absolute; z-index: -1; inset: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 34% 44% at 50% 52%, var(--fw-pool-tint), transparent 75%),
    var(--fw-left-wash),
    var(--fw-wash);
}
.fw-desk-header {
  position: absolute; z-index: 30; inset: 0 0 auto;
  padding: clamp(16px, 3.5vh, 40px) clamp(20px, 4.5vw, 76px);
  display: flex; justify-content: space-between; align-items: center; gap: 20px; pointer-events: none;
}
.fw-brand {
  display: inline-flex; align-items: center; gap: .66em;
  font-weight: 700; font-size: clamp(17px, 1.7vw, 24px); letter-spacing: -.055em; color: var(--fw-fg);
}
.fw-mark {
  position: relative; flex: none; width: 1.12em; height: 1.12em;
  display: inline-flex; align-items: center; justify-content: center; gap: .072em; transform: skewY(-22deg);
}
.fw-mark i { background: currentColor; display: block; height: .82em; width: .22em; transform: skewY(34deg); }
.fw-mark i:nth-child(2) { height: 1.1em; }
.fw-mark i:nth-child(3) { height: .70em; }
.fw-edition-head, .fw-label, .fw-reading-cue {
  font: 500 10px/1.4 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: .10em;
}
.fw-edition-head, .fw-reading-cue { color: var(--fw-muted); }
.fw-edition-head { text-transform: uppercase; }
.fw-intro {
  position: absolute; z-index: 3; left: clamp(27px, 7.3vw, 140px); top: 46%; width: 30%; pointer-events: none;
  opacity: clamp(0, calc(1 - 2.8 * var(--fw-open)), 1);
  transform: translate(calc(-24px * var(--fw-open)), -45%);
}
.fw-label {
  margin: 0 0 clamp(15px, 3vh, 32px); display: flex; gap: 10px; align-items: center;
  color: var(--fw-muted); text-transform: uppercase; letter-spacing: .14em;
}
.fw-label i { width: 6px; height: 6px; background: var(--fw-fg); border-radius: 50%; }
.fw-intro h1, .fw-intro .fw-intro-heading {
  margin: 0; font: 700 clamp(40px, 4.7vw, 84px)/.98 var(--fw-sans);
  letter-spacing: -.06em; color: var(--fw-fg);
}
.fw-intro h1 em, .fw-intro .fw-intro-heading em { font-style: normal; font-weight: 300; color: var(--fw-muted); }
.fw-intro-copy {
  max-width: 25ch; font-size: clamp(13px, 1.08vw, 17px); line-height: 1.6;
  color: var(--fw-muted); margin: clamp(17px, 3.1vh, 32px) 0 21px;
}
.fw-scroll-cue {
  display: flex; align-items: center; gap: 11px; color: var(--fw-fg);
  font-size: 13px; font-weight: 600; margin: 0;
}
.fw-scroll-groove {
  display: block; width: 14px; height: 24px;
  border: 1px solid color-mix(in srgb, var(--fw-fg) 40%, transparent);
  border-radius: 12px; position: relative;
}
.fw-scroll-groove::before {
  content: ""; position: absolute; left: 5px; top: 4px; width: 2px; height: 6px;
  background: var(--fw-fg); border-radius: 2px; animation: fw-wheel-hint 2.6s ease-in-out infinite;
}
@keyframes fw-wheel-hint {
  0%, 70%, 100% { transform: translateY(0); opacity: .65; }
  35% { transform: translateY(6px); opacity: 1; }
}
.fw-book-rig {
  position: absolute; z-index: 4; left: 50%; top: 50%;
  width: calc(2 * var(--leaf-w));
  height: calc(var(--leaf-w) / 1.28);
  transform: translate(-50%, -48%) perspective(2200px)
    rotateX(calc(26deg - 12deg * var(--fw-open)))
    rotateY(calc(-3deg + 3deg * var(--fw-open)))
    rotateZ(calc(-9deg + 8deg * var(--fw-open)))
    scale(calc(.66 + .34 * var(--fw-open)));
  transform-origin: 50% 50%;
}
.fw-book-rig:focus-visible { outline: 1px solid color-mix(in srgb, var(--fw-fg) 30%, transparent); outline-offset: 12px; }
.fw-boards, .fw-spread { position: absolute; inset: 0; }
.fw-boards { pointer-events: none; }
.fw-boards > span {
  position: absolute; width: 50%; height: 100%; top: 0;
  border-radius: 2px 3px 3px 2px; background: #0b0b0c;
  box-shadow: 0 1px 0 #dedede, 0 2px 0 #a7a7a6, 0 3px 0 #151516,
    0 5px 6px #000000d9, 10px 14px 30px #000000b3, 26px 30px 60px #00000080;
}
.fw-boards > span::after {
  content: ""; position: absolute; top: 100%; left: .3%; right: .3%; height: 3px;
  border-radius: 0 0 3px 1px;
  background: repeating-linear-gradient(178.8deg, #9b9b9a55 0 .6px, #ededeb66 1px 1.8px);
}
.fw-boards > span:first-child { left: 0; opacity: var(--fw-open); }
.fw-boards > span:last-child { right: 0; }
.fw-spread { display: flex; isolation: isolate; }
.fw-leaf {
  position: relative; width: 50%; height: 100%; min-width: 0; overflow: clip; isolation: isolate;
  background: var(--paper); color: var(--ink);
}
.fw-leaf-l { border-radius: 2px 0 0 2px; opacity: var(--fw-open); }
.fw-leaf-r { border-radius: 0 2px 2px 0; }
.fw-leaf::after { content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none; }
.fw-leaf-l::after {
  background:
    linear-gradient(90deg, transparent 88%, #0000001f 97%, #00000052),
    linear-gradient(118deg, #ffffff10, transparent 34%, transparent 70%, #ffffff08);
}
.fw-leaf-r::after {
  background:
    linear-gradient(90deg, #00000052, #0000001a 3%, transparent 12%),
    linear-gradient(118deg, #ffffff0c, transparent 40%, transparent 72%, #ffffff07);
}
.fw-frontboard {
  position: absolute; z-index: 16; top: 0; left: 50%; width: 50%; height: 100%;
  transform-origin: left center; transform-style: preserve-3d; pointer-events: none;
  transform: perspective(1450px) rotateY(calc(-180deg * var(--fw-open)));
}
.fw-desk[data-phase="open"] .fw-frontboard { visibility: hidden; }
.fw-cover-face, .fw-cover-inside {
  position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  border-radius: 3px 6px 6px 3px;
}
.fw-cover-face {
  container-type: inline-size;
  transform: translateZ(1px);
}
.fw-cover-face.fw-matte-board {
  overflow: hidden; display: grid; place-content: center; justify-items: center; gap: 2.2cqw;
  background:
    radial-gradient(ellipse 80% 70% at 42% 38%, #ffffff0a, transparent 70%),
    linear-gradient(160deg, #141416, #0a0a0b 60%, #050506);
  box-shadow: inset 0 0 0 1px #ffffff0d, inset -1px -2px 1px #00000099, inset 1.4cqw 0 1.2cqw -1cqw #ffffff0a;
  color: #ecece9;
}
.fw-cover-logo {
  width: 12cqw;
  height: auto;
  display: block;
}
.fw-matte-board::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: .16;
  background-image: url("https://cdn.21st.dev/assets/mirror/f2/f22ffec16ef12d4ed07b8a622467e1b830f3012b1ac4b5abb6e50a6aa3cc6719.png");
  background-size: 90px; mix-blend-mode: overlay;
}
.fw-cover-word {
  display: inline-flex; align-items: center; gap: .55em;
  font: 700 3.4cqw/1 var(--fw-sans); letter-spacing: -.04em; color: #fff;
}
.fw-cover-sub {
  font: 500 1.35cqw/1 ui-monospace, "Cascadia Mono", Consolas, monospace;
  letter-spacing: .22em; text-transform: uppercase; color: #8e8f92;
}
.fw-cover-inside.fw-endpaper {
  display: grid; place-content: center; transform: rotateY(180deg) translateZ(1px);
  background: #161618; background-image: none; color: #4b4c50;
  box-shadow: inset -1.5cqw 0 2cqw #00000055, inset 0 0 0 1px #ffffff0a;
}
.fw-readerbar {
  position: absolute; z-index: 20;
  bottom: clamp(14px, 3.3vh, 39px); left: clamp(18px, 4.5vw, 76px); right: clamp(18px, 4.5vw, 76px);
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; pointer-events: none;
}
.fw-reading-cue { letter-spacing: .04em; }
.fw-page-meter { font-size: 12px; color: var(--fw-fg); }
.fw-page-meter b { font-weight: 560; }
.fw-volume-track {
  justify-self: end; width: clamp(45px, 7vw, 100px); height: 2px;
  background: color-mix(in srgb, var(--fw-fg) 14%, transparent);
}
.fw-volume-track i {
  display: block; height: 100%; background: var(--fw-fg);
  transform: scaleX(var(--fw-volume-progress)); transform-origin: left;
}
.fw-turn[data-single="true"] .fw-turn-piece { left: 0; }
.fw-leaf-scroll { height: 100%; width: 100%; overscroll-behavior: contain; }

@media (min-width: 700px) and (max-height: 570px) {
  .fw-desk { --leaf-w: min(38vw, calc((100svh - 100px) * 1.28)); }
  .fw-desk-header { padding-block: 9px; }
  .fw-readerbar { bottom: 9px; }
  .fw-intro h1, .fw-intro .fw-intro-heading { font-size: clamp(43px, 6.5vw, 92px); }
  .fw-intro-copy { margin: 9px 0; }
}
@media (max-width: 699px) {
  .fw-desk {
    --leaf-w: min(88vw, calc((100svh - 160px) * .8), 445px);
    --fw-left-wash: linear-gradient(180deg, #f2f1ede8, #f2f1edb8 34%, transparent 52%);
  }
  .fw-desk[data-theme="dark"] {
    --fw-left-wash: linear-gradient(180deg, #030304d8, #03030488 38%, transparent 60%);
  }
  .fw-desk-header { padding: 16px 20px; }
  .fw-intro { left: 6.5vw; top: clamp(72px, 11svh, 120px); width: 88%; transform: none; }
  .fw-label { margin-bottom: 9px; font-size: 8px; }
  .fw-intro h1, .fw-intro .fw-intro-heading { font-size: clamp(34px, 9.5vw, 58px); line-height: 1.05; }
  .fw-intro h1 br, .fw-intro .fw-intro-heading br { display: none; }
  .fw-intro h1 em, .fw-intro .fw-intro-heading em { margin-inline-start: .14em; }
  .fw-intro-copy { font-size: 12px; margin: 9px 0; max-width: none; }
  .fw-scroll-cue { font-size: 11px; }
  .fw-book-rig {
    width: var(--leaf-w);
    height: calc(var(--leaf-w) / .8);
    top: calc(68% - 16% * var(--fw-open));
    transform: translate(-50%, -50%) perspective(1400px)
      rotateX(calc(18deg - 18deg * var(--fw-open)))
      rotateZ(calc(-8deg + 8deg * var(--fw-open)))
      scale(calc(.6 + .4 * var(--fw-open)));
  }
  .fw-frontboard, .fw-leaf, .fw-boards > span { width: 100%; left: 0; }
  .fw-leaf { position: absolute; inset: 0; border-radius: 3px; opacity: 1; }
  .fw-leaf::after { background: linear-gradient(90deg, #1e201b23, transparent 4%); }
  .fw-desk[data-side="0"] .fw-leaf-r,
  .fw-desk[data-side="1"] .fw-leaf-l,
  .fw-desk[data-phase="closed"] .fw-spread { visibility: hidden; }
  .fw-boards > span:first-child { display: none; }
  .fw-readerbar { left: 16px; right: 16px; bottom: 19px; grid-template-columns: 1fr auto; gap: 8px; }
  .fw-reading-cue { font-size: 9px; }
  .fw-page-meter { font-size: 11px; }
  .fw-volume-track { position: absolute; bottom: -7px; left: 0; right: 0; width: 100%; height: 1px; }
}
@media (max-width: 699px) and (max-height: 640px) {
  .fw-intro-copy { display: none; }
  .fw-book-rig { top: calc(72% - 20% * var(--fw-open)); }
}
@media (prefers-reduced-motion: reduce) {
  .fw-desk *, .fw-desk *::before, .fw-desk *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

// ---- Types & Content Context ----
type PortfolioProjectImage = {
  src: string;
  alt: string;
  caption: string;
  aspect?: string;
  position?: string;
  fit?: "cover" | "contain";
};

type PortfolioProjectEntry = {
  number: string;
  name: string;
  subtitle: string;
  sector: string;
  delivery: string;
  status: string;
  overview: string;
  highlights: string[];
  images: PortfolioProjectImage[];
};

type PortfolioPrivateEntry = {
  name: string;
  subtitle: string;
  summary: string;
};

type PortfolioNote = {
  eyebrow: string;
  title: string;
  copy: string;
  theme?: "paper" | "sand" | "optic" | "night" | "ice" | "moss";
  image?: string;
  alt?: string;
  position?: string;
  specs?: [string, string][];
};

type PortfolioContent = {
  brand: string;
  edition: string;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  intro: string;
  scrollHint: string;
  year: string;
  projects: PortfolioProjectEntry[];
  privateSystems?: PortfolioPrivateEntry[];
  notes?: PortfolioNote[];
};

const DEFAULT_CONTENT: PortfolioContent = {
  brand: "DuoKarma",
  edition: "Engineering Folio",
  eyebrow: "Selected Work · 2026",
  headline: "Selected",
  headlineAccent: "works.",
  intro: "Custom software, web platforms, mobile apps, and intelligent business systems.",
  scrollHint: "Scroll to open the book",
  year: "2026",
  projects: [],
  privateSystems: [],
};

type PortfolioContentInput = { [K in keyof PortfolioContent]?: PortfolioContent[K] };
const ContentContext = createContext<PortfolioContent>(DEFAULT_CONTENT);

function ContentProvider({ value, children }: { value: PortfolioContentInput; children: React.ReactNode }) {
  const merged: { [key: string]: unknown } = { ...DEFAULT_CONTENT };
  for (const [key, entry] of Object.entries(value)) if (entry !== undefined) merged[key] = entry;
  return <ContentContext.Provider value={merged as PortfolioContent}>{children}</ContentContext.Provider>;
}

function useContent() {
  return useContext(ContentContext);
}

// ---- Embedded Sticky Scroll Driver (guarantees scrolling through every spread after Hero) ----
type Stop = { at: number; to: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));

const HOLD_START = 0.03; // closed book visible when entering section
const COVER_TURN_SPAN = 0.095; // smooth cover open (-1 -> 0)
const END_HOLD = 0.045; // brief rest on final spread before releasing downward scroll
const REST_IN_TURN = 0.44; // flat reading window per spread; remaining 56% drives smooth 18-band curl

function useEmbeddedBookScroll(
  runwayRef: RefObject<HTMLElement | null>,
  deskRef: RefObject<HTMLElement | null>,
  single: boolean,
  reduced: boolean,
  spreadCount: number
) {
  const [stop, setStop] = useState<Stop>({ at: -1, to: -1 });
  const progress = useRef(0);
  const stopRef = useRef<Stop>({ at: -1, to: -1 });

  useLayoutEffect(() => {
    const runway = runwayRef.current;
    const stage = deskRef.current;
    if (!runway || !stage) return;

    const count = Math.max(1, spreadCount * (single ? 2 : 1));
    const turns = Math.max(1, count - 1);
    const bodySpan = Math.max(0.1, 1 - HOLD_START - COVER_TURN_SPAN - END_HOLD);

    function evaluate() {
      const rect = runway!.getBoundingClientRect();
      const maxScroll = Math.max(1, runway!.offsetHeight - stage!.offsetHeight);
      const u = clamp(-rect.top / maxScroll);

      let nextAt = -1;
      let nextTo = -1;
      let nextProgress = 0;
      let cover = 0;

      if (u <= HOLD_START) {
        nextAt = -1;
        nextTo = -1;
        nextProgress = 0;
        cover = 0;
      } else if (u < HOLD_START + COVER_TURN_SPAN) {
        const t = (u - HOLD_START) / COVER_TURN_SPAN;
        nextAt = -1;
        nextTo = 0;
        nextProgress = reduced ? (t >= 0.5 ? 1 : 0) : clamp(t);
        cover = nextProgress;
      } else if (u >= 1 - END_HOLD) {
        nextAt = count - 1;
        nextTo = count - 1;
        nextProgress = 0;
        cover = 1;
      } else {
        cover = 1;
        const pageFrac = clamp((u - HOLD_START - COVER_TURN_SPAN) / bodySpan) * turns;
        const idx = Math.min(turns - 1, Math.floor(pageFrac));
        const within = pageFrac - idx;
        if (within <= REST_IN_TURN) {
          nextAt = idx;
          nextTo = idx;
          nextProgress = 0;
        } else {
          const curlT = clamp((within - REST_IN_TURN) / (1 - REST_IN_TURN));
          nextAt = idx;
          nextTo = idx + 1;
          nextProgress = reduced ? (curlT >= 0.5 ? 1 : 0) : curlT;
        }
      }

      progress.current = nextProgress;
      stage!.style.setProperty("--fw-open", String(cover));
      const readingPosition = nextAt + (nextTo - nextAt) * nextProgress;
      stage!.style.setProperty("--fw-volume-progress", String(clamp((readingPosition + 1) / count)));
      if (nextAt !== nextTo && nextAt >= 0 && nextTo >= 0) {
        stage!.dispatchEvent(new Event("fw-sheet-pose"));
      }

      if (stopRef.current.at !== nextAt || stopRef.current.to !== nextTo) {
        const nextStop = { at: nextAt, to: nextTo };
        stopRef.current = nextStop;
        setStop(nextStop);
      }
    }

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(evaluate);
    };

    evaluate();
    const ro = new ResizeObserver(evaluate);
    ro.observe(runway);
    ro.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", evaluate, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", evaluate);
    };
  }, [runwayRef, deskRef, single, reduced, spreadCount]);

  const jumpToSpread = (targetSpread: number) => {
    const runway = runwayRef.current;
    const stage = deskRef.current;
    if (!runway || !stage) return;
    const count = Math.max(1, spreadCount * (single ? 2 : 1));
    const turns = Math.max(1, count - 1);
    const bodySpan = Math.max(0.1, 1 - HOLD_START - COVER_TURN_SPAN - END_HOLD);
    const targetPageIndex = Math.max(0, Math.min(count - 1, single ? targetSpread * 2 : targetSpread));
    const targetU =
      targetPageIndex >= turns
        ? 1 - END_HOLD * 0.5
        : HOLD_START + COVER_TURN_SPAN + (targetPageIndex / turns) * bodySpan + (REST_IN_TURN * 0.35 * bodySpan) / turns;
    const maxScroll = Math.max(0, runway.offsetHeight - stage.offsetHeight);
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: runwayTop + targetU * maxScroll,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return { ...stop, progress, jumpToSpread };
}

// ---- Standalone Wheel/Touch Path (preserved verbatim from original 21st.dev component) ----
type InputKind = "wheel" | "touch" | "keyboard";

function useStandaloneBookPath(
  desk: RefObject<HTMLElement | null>,
  single: boolean,
  reduced: boolean,
  count: number,
  enabled: boolean
) {
  const [stop, setStop] = useState<Stop>({ at: -1, to: -1 });
  const path = useRef({ at: -1, to: -1, target: 0, shown: 0 });
  const progress = useRef(0);
  const previousSingle = useRef(single);
  const jumpRef = useRef<((spread: number) => void) | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const stage = desk.current;
    if (!stage) return;
    const p = path.current;
    const last = count * (single ? 2 : 1) - 1;
    const resting = p.shown >= .5 ? p.to : p.at;
    const index =
      resting < 0 || single === previousSingle.current
        ? resting
        : single
          ? resting * 2
          : Math.floor(resting / 2);
    previousSingle.current = single;
    Object.assign(p, { at: index, to: index, target: 0, shown: 0 });
    setStop({ at: index, to: index });
    let frame = 0,
      prevFrame = 0;
    let wheelTime = -Infinity,
      wheelSize = 0,
      wheelSign = 0,
      tail = 0;
    let wheelLeaf: HTMLElement | null = null;
    let nativeGesture = false;
    let boundary = 0,
      boundarySign = 0;
    let touch: {
      id: number;
      x: number;
      y: number;
      lastY: number;
      owner: "pending" | "page" | "book" | "other";
      leaf: HTMLElement | null;
    } | null = null;
    let pointedLeaf: HTMLElement | null = null;
    let focusOnLanding = false;

    function paint() {
      progress.current = p.shown;
      const cover = p.at < 0 ? (p.to < 0 ? 0 : p.shown) : p.to < 0 ? 1 - p.shown : 1;
      stage!.style.setProperty("--fw-open", String(cover));
      const readingPosition = p.at + (p.to - p.at) * p.shown;
      stage!.style.setProperty("--fw-volume-progress", String(clamp((readingPosition + 1) / (last + 1))));
      if (p.at !== p.to && p.at >= 0 && p.to >= 0) stage!.dispatchEvent(new Event("fw-sheet-pose"));
    }
    function land(on: number) {
      Object.assign(p, { at: on, to: on, target: 0, shown: 0 });
      setStop({ at: on, to: on });
      paint();
      if (focusOnLanding) {
        focusOnLanding = false;
        requestAnimationFrame(() => {
          const destination =
            stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]") ||
            stage!.querySelector<HTMLElement>(".fw-book-rig");
          if (stage!.isConnected) destination?.focus({ preventScroll: true });
        });
      }
    }
    function animate(now: number) {
      frame = 0;
      const dt = Math.min(50, Math.max(8, now - prevFrame));
      prevFrame = now;
      p.shown += (p.target - p.shown) * (1 - Math.exp(-dt / 30));
      if (Math.abs(p.shown - p.target) < .002) p.shown = p.target;
      paint();
      if (p.shown === p.target) {
        if (p.target === 1) land(p.to);
        else if (p.target === 0) land(p.at);
      } else frame = requestAnimationFrame(animate);
    }
    jumpRef.current = (targetSpread: number) => {
      const destIndex = single ? targetSpread * 2 : targetSpread;
      if (destIndex < 0 || destIndex > last || destIndex === p.at) return;
      if (reduced) { land(destIndex); return; }
      p.to = destIndex; p.target = 1;
      setStop({ at: p.at, to: destIndex });
      if (!frame) { prevFrame = performance.now(); frame = requestAnimationFrame(animate); }
    };
    function move(delta: number, kind: InputKind, startedOnLeaf: boolean) {
      const sign = Math.sign(delta);
      if (!sign) return;
      if (p.at === p.to) {
        const dest = p.at + sign;
        if (dest < -1 || dest > last) return;
        if (boundarySign !== sign) boundary = 0;
        boundarySign = sign;
        boundary += Math.abs(delta);
        const gate = kind === "keyboard" ? 0 : startedOnLeaf ? 36 : 10;
        if (boundary < gate) return;
        delta = sign * (boundary - gate);
        boundary = 0;
        p.to = dest;
        setStop({ at: p.at, to: dest });
      }
      const direction = Math.sign(p.to - p.at);
      if (kind === "keyboard") focusOnLanding = true;
      const distance = Math.min(360, Math.max(180, stage!.clientHeight * (kind === "touch" ? .3 : .4)));
      p.target =
        kind === "keyboard" || reduced
          ? sign === direction ? 1 : 0
          : clamp(p.target + (delta * direction) / distance);
      if (p.target === 1 || p.target === 0) tail = sign;
      else tail = 0;
      if (reduced) { land(p.target === 1 ? p.to : p.at); return; }
      if (!frame) { prevFrame = performance.now(); frame = requestAnimationFrame(animate); }
    }
    function leafOf(target: EventTarget | null) {
      return target instanceof Element ? target.closest<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]") : null;
    }
    function canScroll(leaf: HTMLElement | null, delta: number) {
      if (!leaf) return false;
      return delta > 0 ? leaf.scrollTop + leaf.clientHeight < leaf.scrollHeight - 2 : leaf.scrollTop > 2;
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const now = performance.now(), sign = Math.sign(event.deltaY);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage!.clientHeight : 1;
      const delta = event.deltaY * unit, size = Math.abs(delta);
      const notch = event.deltaMode === 1 || size === 100 || size === 120;
      const fresh = sign !== wheelSign || now - wheelTime > 160 ||
        (size >= 12 && size > Math.max(4, wheelSize) * 1.8) || (notch && now - wheelTime >= 95);
      const hit = leafOf(event.target);
      if (fresh) { tail = 0; nativeGesture = false; wheelLeaf = hit; }
      if (now - wheelTime > 260) boundary = 0;
      wheelTime = now; wheelSize = size; wheelSign = sign;
      if (tail && sign === tail) { event.preventDefault(); return; }
      const leaf = wheelLeaf?.isConnected ? wheelLeaf : null;
      if (leaf && p.at === p.to && canScroll(leaf, delta)) {
        nativeGesture = true; boundary = 0;
        if (hit !== leaf) { event.preventDefault(); leaf.scrollBy({ top: delta, behavior: "instant" }); }
        return;
      }
      event.preventDefault();
      if (nativeGesture) return;
      move(delta, "wheel", !!leaf);
    }
    function touchStart(event: TouchEvent) {
      if (event.touches.length !== 1) { touch = null; return; }
      const point = event.touches[0];
      tail = 0; boundary = 0;
      touch = { id: point.identifier, x: point.clientX, y: point.clientY, lastY: point.clientY, owner: "pending", leaf: leafOf(event.target) };
    }
    function touchMove(event: TouchEvent) {
      if (!touch || event.touches.length !== 1) return;
      const point = event.touches[0];
      if (point.identifier !== touch.id) return;
      const dy = touch.y - point.clientY, dx = touch.x - point.clientX;
      if (touch.owner === "pending") {
        if (Math.max(Math.abs(dy), Math.abs(dx)) < 7) return;
        touch.owner = Math.abs(dx) > Math.abs(dy) ? "other" : p.at === p.to && canScroll(touch.leaf, dy) ? "page" : "book";
      }
      if (touch.owner === "book") {
        const delta = touch.lastY - point.clientY;
        const sign = Math.sign(delta);
        if (event.cancelable) event.preventDefault();
        if (sign !== tail) { tail = 0; move(delta, "touch", !!touch.leaf); }
      }
      touch.lastY = point.clientY;
    }
    function endTouch() { touch = null; }
    function pointerOver(event: PointerEvent) { pointedLeaf = leafOf(event.target); }
    function key(event: KeyboardEvent) {
      const target = event.target;
      if (target !== document.body && !(target instanceof Node && stage!.contains(target))) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        (target instanceof Element && target.closest("input,textarea,select,summary,[contenteditable=true],[role=slider],[role=tab],[role=radio],[role=menuitem],[role=option],[role=checkbox]"))) return;
      const sign = ["ArrowDown", "PageDown"].includes(event.key) ? 1 :
        ["ArrowUp", "PageUp"].includes(event.key) ? -1 : event.key === " " ? (event.shiftKey ? -1 : 1) : 0;
      if (!sign || (event.key === " " && target instanceof Element && target.closest("button,a,[role=button]"))) return;
      event.preventDefault();
      const leaf = leafOf(target) || (pointedLeaf?.isConnected ? leafOf(pointedLeaf) : null) ||
        stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]");
      if (p.at === p.to && canScroll(leaf, sign)) {
        leaf!.scrollBy({ top: sign * (event.key.includes("Arrow") ? 54 : leaf!.clientHeight * .85), behavior: "instant" });
      } else if (!event.repeat || p.at !== p.to) move(sign * 500, "keyboard", !!leaf);
    }
    paint();
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("touchstart", touchStart, { passive: true });
    stage.addEventListener("touchmove", touchMove, { passive: false });
    stage.addEventListener("touchend", endTouch);
    stage.addEventListener("touchcancel", endTouch);
    stage.addEventListener("pointerover", pointerOver);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      jumpRef.current = null;
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("touchstart", touchStart);
      stage.removeEventListener("touchmove", touchMove);
      stage.removeEventListener("touchend", endTouch);
      stage.removeEventListener("touchcancel", endTouch);
      stage.removeEventListener("pointerover", pointerOver);
      window.removeEventListener("keydown", key);
    };
  }, [desk, single, reduced, count, enabled]);

  return { ...stop, progress, jumpToSpread: (s: number) => jumpRef.current?.(s) };
}

// ---- DuoKarma Inside-Book Spreads ----
function ContentsPage({
  projects,
  onJump,
}: {
  projects: PortfolioProjectEntry[];
  onJump?: (spread: number) => void;
}) {
  const { brand, year } = useContent();
  return (
    <div className="fw-page">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">{brand} · Selected Works</span>
        <span className="fw-dk-tag">{year}</span>
      </div>
      <h2 className="fw-dk-contents-title">Contents.</h2>
      <ul className="fw-dk-contents-list">
        {projects.slice(0, 8).map((project, idx) => (
          <li key={project.number}>
            <button
              type="button"
              className="fw-dk-contents-btn"
              onClick={() => onJump?.(idx + 1)}
              aria-label={`Jump to ${project.name} spread`}
            >
              <span className="fw-dk-contents-left">
                <span className="fw-dk-contents-num">{project.number}</span>
                <span className="fw-dk-contents-name">{project.name}</span>
              </span>
              <span className="fw-dk-contents-cat">{project.sector}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function OverviewMosaicPage({ projects }: { projects: PortfolioProjectEntry[] }) {
  const previewItems = projects
    .filter((p) => p.images.length > 0)
    .slice(0, 4)
    .map((p) => ({
      number: p.number,
      name: p.name,
      image: p.images[0],
    }));

  return (
    <div className="fw-page fw-dk-visual-page">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">Edition Sneak Peek</span>
        <span className="fw-dk-tag">Production Archive</span>
      </div>
      <div className="fw-dk-mosaic">
        {previewItems.map((item) => (
          <div key={item.number} className="fw-dk-mosaic-tile">
            <img
              src={item.image.src}
              alt={item.image.alt}
              draggable={false}
              style={{ objectPosition: item.image.position ?? "center top" }}
            />
            <span className="fw-dk-mosaic-label">
              {item.number} · {item.name}
            </span>
          </div>
        ))}
      </div>
      <div className="fw-dk-visual-foot">
        <span className="fw-dk-caption">Selected interfaces engineered by DuoKarma</span>
        <span className="fw-dk-pagenum">01 / {String(projects.length + 2).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

function ProjectInfoPage({ project }: { project: PortfolioProjectEntry }) {
  return (
    <div className="fw-page">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">
          {project.number} · {project.sector}
        </span>
        <span className="fw-dk-tag">{project.status}</span>
      </div>
      <div className="fw-dk-info-body">
        <div className="fw-dk-title-block">
          <h2 className="fw-dk-title">{project.name}</h2>
          <p className="fw-dk-subtitle">{project.subtitle}</p>
        </div>
        <p className="fw-dk-copy">{project.overview}</p>
        {project.highlights.length > 0 && (
          <ul className="fw-dk-highlights">
            {project.highlights.slice(0, 3).map((item, i) => (
              <li key={item}>
                <span>0{i + 1}</span>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
      <dl className="fw-dk-foot">
        <div className="fw-dk-foot-item">
          <dt>Domain</dt>
          <dd>{project.sector}</dd>
        </div>
        <div className="fw-dk-foot-item">
          <dt>Format</dt>
          <dd>{project.delivery}</dd>
        </div>
      </dl>
    </div>
  );
}

function ProjectVisualPage({
  project,
  totalSpreads,
}: {
  project: PortfolioProjectEntry;
  totalSpreads: number;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const images = project.images;
  const active = images[selectedIdx] ?? images[0];

  return (
    <div className="fw-page fw-dk-visual-page">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">
          {project.number} · {project.name}
        </span>
        {images.length > 1 ? (
          <div className="fw-dk-view-tabs" role="tablist" aria-label={`${project.name} screenshots`}>
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                role="tab"
                aria-selected={i === selectedIdx}
                data-selected={i === selectedIdx}
                className="fw-dk-view-tab"
                onClick={() => setSelectedIdx(i)}
              >
                View 0{i + 1}
              </button>
            ))}
          </div>
        ) : (
          <span className="fw-dk-tag">Project Preview</span>
        )}
      </div>

      <div className="fw-dk-stage">
        {active && (
          <div
            className="fw-dk-frame"
            style={{
              aspectRatio: active.aspect ?? "1280 / 860",
            }}
          >
            <img
              src={active.src}
              alt={active.alt}
              draggable={false}
              style={{
                objectFit: active.fit ?? "cover",
                objectPosition: active.position ?? "center top",
              }}
            />
          </div>
        )}
        {images.length > 1 && (
          <div className="fw-dk-thumbs">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                className="fw-dk-thumb"
                data-selected={i === selectedIdx}
                aria-label={`Select ${project.name} view ${i + 1}`}
                onClick={() => setSelectedIdx(i)}
              >
                <img src={img.src} alt="" draggable={false} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="fw-dk-visual-foot">
        <span className="fw-dk-caption">{active?.caption ?? project.subtitle}</span>
        <span className="fw-dk-pagenum">
          {String(Number(project.number) + 1).padStart(2, "0")} / {String(totalSpreads).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

function PrivateSystemsPage({ items }: { items: PortfolioPrivateEntry[] }) {
  return (
    <div className="fw-page">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">Custom Deployments</span>
        <span className="fw-dk-tag">Client & Internal</span>
      </div>
      <div className="fw-dk-info-body">
        <div className="fw-dk-title-block">
          <h2 className="fw-dk-title">Private Systems.</h2>
          <p className="fw-dk-subtitle">Dedicated retail, salon & internal operations software</p>
        </div>
        <div className="fw-dk-private-list">
          {items.map((item) => (
            <div key={item.name} className="fw-dk-private-item">
              <strong>
                {item.name} — {item.subtitle}
              </strong>
              <span>{item.summary}</span>
            </div>
          ))}
        </div>
      </div>
      <dl className="fw-dk-foot">
        <div className="fw-dk-foot-item">
          <dt>Organization</dt>
          <dd>DuoKarma</dd>
        </div>
        <div className="fw-dk-foot-item">
          <dt>Co-Founders</dt>
          <dd>Hatim Suttar & Moiz Dheela</dd>
        </div>
      </dl>
    </div>
  );
}

function BackPage() {
  const { brand, edition } = useContent();
  return (
    <div className="fw-page fw-back">
      <div className="fw-dk-head">
        <span className="fw-dk-eyebrow">{edition}</span>
        <span className="fw-dk-tag">2026</span>
      </div>
      <div className="fw-end-signature">
        <DkGoldLogo className="fw-end-logo" idPrefix="dkEnd" />
        <h2>{brand}.</h2>
        <p>Independent Technology & Software Company</p>
      </div>
      <div className="fw-dk-visual-foot">
        <span className="fw-dk-caption">Selected Works · End of Volume</span>
        <span className="fw-dk-pagenum">End</span>
      </div>
    </div>
  );
}

type PageProps = {
  index: number;
  side: "left" | "right";
  active: boolean;
  onJump?: (spread: number) => void;
};

function PageContent({ index, side, active, onJump }: PageProps) {
  const { projects, privateSystems = [] } = useContent();
  const totalSpreads = projects.length + 2;
  const left = side === "left";

  let page: React.ReactNode;
  if (index === 0) {
    page = left ? <ContentsPage projects={projects} onJump={onJump} /> : <OverviewMosaicPage projects={projects} />;
  } else if (index >= 1 && index <= projects.length) {
    const project = projects[index - 1];
    page = left ? (
      <ProjectInfoPage project={project} />
    ) : (
      <ProjectVisualPage project={project} totalSpreads={totalSpreads} />
    );
  } else {
    page = left ? <PrivateSystemsPage items={privateSystems} /> : <BackPage />;
  }

  return (
    <div className="fw-sheet" data-active={active} inert={!active} aria-hidden={!active}>
      <div className="fw-leaf-scroll" data-fw-scroll="" tabIndex={active ? 0 : -1}>
        {page}
      </div>
    </div>
  );
}

// ---- PageTurn.tsx (exact verbatim 18-band matrix3d curl mesh + specular glint + cast shadow) ----
type PageTurnProps = {
  from: number;
  to: number;
  direction: 1 | -1;
  progress: RefObject<number>;
  single: boolean;
};
type Point = { x: number; y: number };
type SpatialPoint = Point & { z: number };

const bands = Array.from({ length: 18 }, (_, i) => i);
const nx = Math.cos(-.45);
const ny = Math.sin(-.45);
const dot = (p: Point, height: number) => p.x * nx + (p.y - height / 2) * ny;

function clip(points: Point[], value: number, side: 1 | -1, height: number) {
  const result: Point[] = [];
  let a = points[points.length - 1];
  for (const b of points) {
    const da = (dot(a, height) - value) * side;
    const db = (dot(b, height) - value) * side;
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    if (db >= 0) result.push(b);
    a = b;
  }
  return result;
}

function shadowOutline(points: Point[]) {
  const sorted = points.sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (input: Point[]) => {
    const line: Point[] = [];
    for (const p of input) {
      while (line.length >= 2) {
        const a = line[line.length - 2],
          b = line[line.length - 1];
        if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > .01) break;
        line.pop();
      }
      line.push(p);
    }
    line.pop();
    return line;
  };
  return [...half(sorted), ...half(sorted.reverse())].map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
}

function PageTurn({ from, to, direction, progress, single }: PageTurnProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const rightPrint = direction === 1 ? from : to;
  const leftPrint = direction === 1 ? to : from;
  const print = (n: number, side: "left" | "right") => ({
    index: single ? Math.floor(n / 2) : n,
    side: single ? (n % 2 ? ("right" as const) : ("left" as const)) : side,
  });

  useLayoutEffect(() => {
    const root = overlay.current;
    if (!root) return;
    const pieces = Array.from(root.querySelectorAll<HTMLElement>(".fw-turn-piece"));
    const shadows = Array.from(root.querySelectorAll<SVGPolygonElement>(".fw-turn-shadow polygon"));
    const stage = root.closest(".fw-desk");
    const blur = root.querySelector<SVGFEGaussianBlurElement>("#fw-turn-blur feGaussianBlur");
    let width = 0,
      height = 0,
      startS = 0,
      step = 1,
      lastPose = -1;
    let perimeter: Point[] = [];

    function paint() {
      if (progress.current === lastPose) return;
      const speed = lastPose < 0 ? 0 : Math.abs(progress.current - lastPose);
      const smear = Math.min(5, speed * width * .045);
      blur?.setAttribute("stdDeviation", smear.toFixed(2) + " " + (smear * .12).toFixed(2));
      root!.style.setProperty("--fw-turn-filter", smear > .25 ? "url(#fw-turn-blur)" : "none");
      lastPose = progress.current;
      const t = direction === 1 ? lastPose : 1 - lastPose;
      const lift = Math.sin(Math.PI * t);
      const hinge = Math.PI * t - .86 * lift;
      const hingeCos = Math.cos(hinge),
        hingeSin = Math.sin(hinge);
      const radius = width * (.215 + .06 * (1 - lift));
      const onset = (-height / 2) * ny + width * (.075 + .46 * (1 - t) ** 2);
      const endAngle = Math.min(2.72 * lift, Math.PI - hinge);
      const angleAt = (s: number) => Math.min(endAngle, Math.max(0, (s - onset) / radius));
      function crossSection(s: number) {
        if (s <= onset) return { u: s, z: 0 };
        const a = angleAt(s);
        const free = Math.max(0, s - onset - radius * a);
        return {
          u: onset + radius * Math.sin(a) + free * Math.cos(a),
          z: radius * (1 - Math.cos(a)) + free * Math.sin(a),
        };
      }
      function place(p: Point, u: number, z: number): SpatialPoint {
        const axis = -ny * p.x + nx * (p.y - height / 2);
        const x = nx * u - ny * axis;
        return { x: x * hingeCos - z * hingeSin, y: ny * u + nx * axis + height / 2, z: x * hingeSin + z * hingeCos };
      }
      const projectShadow = (p: Point) => {
        const s = crossSection(dot(p, height));
        const q = place(p, s.u, s.z);
        return { x: q.x + (single ? 0 : width) + q.z * .92, y: q.y + q.z * .46 };
      };
      const shadow = shadowOutline(perimeter.map(projectShadow));
      for (const layer of shadows) layer.setAttribute("points", shadow);
      root!.style.setProperty("--fw-shadow-alpha", String(Math.pow(lift, .78)));
      root!.style.setProperty("--fw-penumbra", (3 + lift * width * .017).toFixed(1) + "px");
      for (const [i, piece] of pieces.entries()) {
        const s0 = startS + i * step;
        const a = crossSection(s0),
          b = crossSection(s0 + step);
        const du = (b.u - a.u) / step,
          dz = (b.z - a.z) / step;
        const origin = { x: 0, y: 0 };
        const along = dot(origin, height) - s0;
        const o = place(origin, a.u + along * du, a.z + along * dz);
        const xx = nx * nx * du + ny * ny,
          xy = nx * ny * (du - 1),
          yy = ny * ny * du + nx * nx;
        const ax = xx * hingeCos - nx * dz * hingeSin,
          ay = xy,
          az = xx * hingeSin + nx * dz * hingeCos;
        const bx = xy * hingeCos - ny * dz * hingeSin,
          by = yy,
          bz = xy * hingeSin + ny * dz * hingeCos;
        const normal = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
        piece.style.transform =
          "matrix3d(" +
          [ax, ay, az, 0, bx, by, bz, 0, ...normal, 0, o.x, o.y, o.z, 1].map((n) => n.toFixed(5)).join(",") +
          ")";
        for (const [edge, s] of [
          ["start", s0],
          ["end", s0 + step],
        ] as const) {
          const ang = angleAt(s);
          const normalAngle = hinge + ang;
          const glint = Math.exp(-((normalAngle - 1.60) ** 2) / .16);
          const shade = Math.sin(normalAngle * .80);
          piece.style.setProperty("--fw-light-" + edge, (lift * (.01 + .17 * glint)).toFixed(3));
          piece.style.setProperty("--fw-shade-" + edge, (lift * (.07 + .34 * shade)).toFixed(3));
        }
      }
    }

    function resize() {
      width = root!.clientWidth / (single ? 1 : 2);
      height = root!.clientHeight;
      if (!width || !height) return;
      root!.style.setProperty("--fw-leaf-width", width + "px");
      const corners = [
        { x: 0, y: 0 },
        { x: width, y: 0 },
        { x: width, y: height },
        { x: 0, y: height },
      ];
      startS = Math.min(...corners.map((p) => dot(p, height)));
      step = (Math.max(...corners.map((p) => dot(p, height))) - startS) / pieces.length;
      perimeter = corners;
      for (const [i, piece] of pieces.entries()) {
        const a = startS + i * step,
          b = a + step;
        const points = clip(clip(corners, a - .7, 1, height), b + .7, -1, height);
        const poly = (back: boolean) =>
          "polygon(" + points.map((p) => (back ? width - p.x : p.x).toFixed(2) + "px " + p.y.toFixed(2) + "px").join(",") + ")";
        piece.style.setProperty("--fw-cut-front", poly(false));
        piece.style.setProperty("--fw-cut-back", poly(true));
        piece.style.setProperty("--fw-start", (100 * i) / pieces.length + "%");
        piece.style.setProperty("--fw-end", (100 * (i + 1)) / pieces.length + "%");
        perimeter = perimeter.concat(points);
      }
      lastPose = -1;
      paint();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    stage?.addEventListener("fw-sheet-pose", paint);
    return () => {
      stage?.removeEventListener("fw-sheet-pose", paint);
      observer.disconnect();
    };
  }, [from, to, direction, progress, single]);

  return (
    <div className="fw-turn" ref={overlay} data-single={single} aria-hidden="true" inert>
      <svg className="fw-turn-shadow" aria-hidden="true">
        <defs>
          <filter id="fw-turn-blur" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="0 0" />
          </filter>
        </defs>
        <polygon className="fw-turn-shadow-soft" />
        <polygon className="fw-turn-shadow-core" />
      </svg>
      {bands.map((i) => (
        <div className="fw-turn-piece" key={i}>
          <div className="fw-turn-face fw-turn-face-front">
            <div className="fw-turn-print">
              <PageContent {...print(rightPrint, "right")} active={false} />
            </div>
          </div>
          <div className="fw-turn-face fw-turn-face-back">
            <div className="fw-turn-print">
              <PageContent {...print(leftPrint, "left")} active={false} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Cover.tsx ----
function BrandMark() {
  return (
    <span className="fw-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function DkGoldLogo({ className, idPrefix = "dkCover" }: { className?: string; idPrefix?: string }) {
  const g1 = `${idPrefix}Gold1`;
  const g2 = `${idPrefix}Gold2`;
  return (
    <svg
      viewBox="90 116 367 312"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DuoKarma DK Logo"
    >
      <defs>
        <linearGradient id={g1} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f6e4bc" />
          <stop offset="45%" stopColor="#c69d5c" />
          <stop offset="100%" stopColor="#6f5228" />
        </linearGradient>
        <linearGradient id={g2} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e5c88d" />
          <stop offset="50%" stopColor="#9e7840" />
          <stop offset="100%" stopColor="#5a411f" />
        </linearGradient>
      </defs>
      <g>
        <path
          d="M 94 120 L 210 120 A 152 152 0 0 1 355.74 228.83 L 322 271.02 A 112 112 0 0 0 210 160 L 134 160 L 134 172 L 168 172 L 220 234 L 192 258 L 134 189 L 134 349 L 266 193 L 294 217 L 164 372 L 134 372 L 134 384 L 210 384 A 112 112 0 0 0 283.48 356.53 L 313.66 383.17 A 152 152 0 0 1 210 424 L 94 424 Z"
          fill={`url(#${g1})`}
          stroke="#f9eccd"
          strokeWidth="1.2"
          strokeOpacity="0.35"
        />
        <path
          d="M 453 120 L 396 120 A 152 152 0 0 0 307.73 148.25 L 334.18 178.6 A 112 112 0 0 1 396 160 L 414 160 L 414 166 Q 402 188 382 212 L 301 320 L 328 347 L 408 254 Q 453 200 453 152 Z"
          fill={`url(#${g2})`}
          stroke="#f9eccd"
          strokeWidth="1.1"
          strokeOpacity="0.28"
        />
        <path
          d="M 258 280 L 230 304 C 275 378 332 422 398 424 L 453 424 L 453 392 Q 446 324 398 280 L 372 304 Q 404 346 414 384 L 394 384 C 344 382 298 342 258 280 Z"
          fill={`url(#${g1})`}
          stroke="#f9eccd"
          strokeWidth="1.1"
          strokeOpacity="0.3"
        />
      </g>
    </svg>
  );
}

function Cover({ closed }: { closed: boolean }) {
  const { brand, edition } = useContent();
  return (
    <div className="fw-frontboard" aria-hidden={!closed}>
      <div
        className="fw-cover-face fw-matte-board"
        role="img"
        aria-label={edition + ". A thin matte black cover with a golden DK emblem and white " + brand + " wordmark."}
      >
        <DkGoldLogo className="fw-cover-logo" idPrefix="dkCover" />
        <span className="fw-cover-word">{brand}</span>
        <span className="fw-cover-sub">{edition} · Selected works</span>
      </div>
      <div className="fw-cover-inside fw-endpaper" aria-hidden="true">
        <BrandMark />
      </div>
    </div>
  );
}

// ---- Main Component ----
function useMedia(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

type ScrollableHeroPortfolioProps = PortfolioContentInput & {
  theme?: "system" | "dark" | "light";
  className?: string;
  sectionId?: string;
  sectionRef?: RefObject<HTMLElement | null>;
  hideHeader?: boolean;
  embedded?: boolean;
  onBookStateChange?: (state: { bookOpen: boolean; chapter: number; at: number }) => void;
};

function App({
  theme,
  className,
  sectionId,
  externalRef,
  hideHeader = false,
  embedded = false,
  onBookStateChange,
}: {
  theme: "system" | "dark" | "light";
  className?: string;
  sectionId?: string;
  externalRef?: RefObject<HTMLElement | null>;
  hideHeader?: boolean;
  embedded?: boolean;
  onBookStateChange?: (state: { bookOpen: boolean; chapter: number; at: number }) => void;
}) {
  const { brand, edition, eyebrow, headline, headlineAccent, intro, scrollHint, year, projects } = useContent();
  const internalRunway = useRef<HTMLElement>(null);
  const runwayRef = externalRef ?? internalRunway;
  const deskRef = useRef<HTMLDivElement>(null);
  const single = useMedia("(max-width: 699px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const chapters = ["Contents", ...projects.map((p) => `${p.number} · ${p.name}`), "Colophon"];
  const spreadCount = chapters.length;

  const embeddedPath = useEmbeddedBookScroll(runwayRef, deskRef, single, reduced, spreadCount);
  const standalonePath = useStandaloneBookPath(deskRef, single, reduced, spreadCount, !embedded);
  const { at, to, progress, jumpToSpread } = embedded ? embeddedPath : standalonePath;

  const traveling = at !== to;
  const closed = at < 0 && !traveling;
  const bookOpen = at >= 0 && to >= 0;
  const curling = bookOpen && traveling;
  const forward = to > at;
  const chapterOf = (n: number) => (single ? Math.floor(Math.max(0, n) / 2) : Math.max(0, n));
  const bounds = (side: "left" | "right") => {
    if (!curling) return Math.max(0, at, to);
    if (single) return forward ? to : at;
    return side === "left" ? Math.min(at, to) : Math.max(at, to);
  };
  const chapter = chapterOf(at);
  const visibleSide = single ? bounds("left") % 2 : 0;
  const count = spreadCount * (single ? 2 : 1);
  const phase = closed ? "closed" : bookOpen ? "open" : "cover-turn";
  const last = !traveling && at === count - 1;

  useEffect(() => {
    onBookStateChange?.({ bookOpen, chapter, at });
  }, [bookOpen, chapter, at, onBookStateChange]);

  const TitleTag = embedded ? "h2" : "h1";
  const turns = Math.max(1, count - 1);
  const runwayHeight = single ? `${100 + 18 + 45 + turns * 28 + 25}svh` : `${100 + 20 + 52 + turns * 44 + 28}svh`;

  const deskElement = (
    <div
      ref={deskRef}
      id={!embedded ? sectionId : undefined}
      tabIndex={!embedded && sectionId ? -1 : undefined}
      className={"fw-desk" + (!embedded && className ? " " + className : "")}
      data-theme={theme}
      data-embedded={embedded ? "true" : undefined}
      data-phase={phase}
      data-side={visibleSide}
      role="region"
      aria-label={edition + " interactive portfolio"}
    >
      <div className="fw-scenery" aria-hidden="true" />
      {!hideHeader && (
        <header className="fw-desk-header">
          <span className="fw-brand">{brand}</span>
          <span className="fw-edition-head">{edition}</span>
        </header>
      )}
      <div className="fw-intro" aria-hidden={!closed}>
        <TitleTag className="fw-intro-heading" aria-label={headline + " " + headlineAccent}>
          {headline}
          <br />
          <em>{headlineAccent}</em>
        </TitleTag>
        <p className="fw-intro-copy">{intro}</p>
        <p className="fw-scroll-cue">
          <span className="fw-scroll-groove" aria-hidden="true" />
          {scrollHint}
        </p>
      </div>
      <p id="fw-instructions" className="fw-sr">
        Scroll down to open the cover and turn through each project spread before continuing.
      </p>
      <div
        className="fw-book-rig"
        role="region"
        tabIndex={0}
        aria-describedby="fw-instructions"
        aria-label={closed ? edition + ", closed hardcover" : edition + ", " + (chapters[chapter] ?? edition)}
      >
        <div className="fw-boards" aria-hidden="true">
          <span />
          <span />
        </div>
        <div className="fw-spread">
          {(["left", "right"] as const).map((side, i) => {
            const n = chapterOf(bounds(side));
            const active = !closed && !traveling && (!single || visibleSide === i);
            return (
              <div key={side} className={"fw-leaf fw-leaf-" + (i ? "r" : "l")} inert={!active} aria-hidden={!active}>
                <PageContent key={n} index={n} side={side} active={active} onJump={jumpToSpread} />
              </div>
            );
          })}
          {curling && !reduced && (
            <PageTurn
              key={at + "/" + to}
              from={at}
              to={to}
              direction={forward ? 1 : -1}
              progress={progress}
              single={single}
            />
          )}
        </div>
        <Cover closed={closed} />
      </div>
      <footer className="fw-readerbar">
        <div className="fw-reading-cue">
          {closed ? "" : last ? "Scroll down to continue" : "Scroll to turn pages"}
        </div>
        <div className="fw-page-meter" aria-live="polite" aria-atomic="true">
          <b>{at < 0 ? "" : chapters[chapter] ?? edition}</b>
        </div>
        <div className="fw-volume-track" aria-hidden="true">
          <i />
        </div>
      </footer>
    </div>
  );

  if (!embedded) return deskElement;

  return (
    <section
      ref={runwayRef}
      id={sectionId}
      tabIndex={sectionId ? -1 : undefined}
      className={"fw-runway" + (className ? " " + className : "")}
      style={{ height: runwayHeight }}
      aria-label={edition + " interactive portfolio section"}
    >
      {deskElement}
    </section>
  );
}

function Portfolio({
  theme = "system",
  className,
  sectionId,
  sectionRef,
  hideHeader,
  embedded,
  onBookStateChange,
  ...content
}: ScrollableHeroPortfolioProps) {
  return (
    <ContentProvider value={content}>
      <App
        theme={theme}
        className={className}
        sectionId={sectionId}
        externalRef={sectionRef}
        hideHeader={hideHeader}
        embedded={embedded}
        onBookStateChange={onBookStateChange}
      />
    </ContentProvider>
  );
}

export function ScrollableHeroPortfolio(props: ScrollableHeroPortfolioProps) {
  return (
    <>
      <style>{STYLES}</style>
      <Portfolio {...props} />
    </>
  );
}

export type {
  ScrollableHeroPortfolioProps,
  PortfolioContent,
  PortfolioNote,
  PortfolioProjectEntry,
  PortfolioProjectImage,
  PortfolioPrivateEntry,
};
export default ScrollableHeroPortfolio;
