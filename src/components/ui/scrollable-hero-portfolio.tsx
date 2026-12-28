"use client";
/* Scrollable Hero Portfolio by AutomateFlows.
   A portfolio book on a desk, light or dark: scroll to open the cover and turn its pages.
   Adapted for clean section embedding inside DuoKarma while preserving exact geometry, CSS, and interactions. */
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";

const STYLES = `
.fw-cover-face.fw-linen-board {
overflow: hidden;
pointer-events: none;
background: #18231a;
border: 0;
box-shadow: 0 1px 1px #060b08, 0 2px 2px #171814;
}
.fw-linen-board img {
display: block;
width: 100%;
height: 100%;
object-fit: fill;
user-select: none;
}
.fw-cover-face.fw-linen-board::before { display: none; }
.fw-linen-board::after {
content: "";
position: absolute;
inset: 0;
border-radius: inherit;
pointer-events: none;
box-shadow: inset 0 0 0 1px #b4a28340, inset -1px -2px 1px #0308059c;
background: linear-gradient(115deg, #f5ede007, transparent 40%, #10150f19);
}
.fw-cover-inside.fw-endpaper {
background-color: #a5a18b;
background-image: linear-gradient(93deg, #ddd6b030, transparent 55%, #3f412d3a), url("https://cdn.21st.dev/assets/mirror/f2/f22ffec16ef12d4ed07b8a622467e1b830f3012b1ac4b5abb6e50a6aa3cc6719.png");
background-size: cover, 115px;
background-blend-mode: normal, soft-light;
box-shadow: inset -1.5cqw 0 2cqw #22241530, inset 0 0 0 1px #696b5680;
}
.fw-minisite, .fw-leaf-viewport { position:absolute; inset:0; }
.fw-leaf-viewport {
overflow-x:clip; overflow-y:auto; scrollbar-width:none; touch-action:pan-y pinch-zoom;
scroll-behavior:auto; overflow-anchor:none; isolation:isolate;
}
.fw-leaf-viewport::-webkit-scrollbar { display:none; }
.fw-leaf-viewport:focus-visible { outline:2px solid #daaa64; outline-offset:-3px; }
.fw-leaf-runway { position:relative; height:143cqh; }
.fw-leaf-scene { position:sticky; top:0; height:100cqh; overflow:clip; }
.fw-minisite[data-frozen=true] .fw-leaf-viewport { overflow:clip; }
.fw-minisite[data-frozen=true] .fw-leaf-scene {
position:absolute; left:0; right:0; top:calc(-100cqh * max(0, var(--leaf-offset) - .43));
}
.fw-minisite[data-frozen=true] .fw-site-detail { transform:translateY(calc(-100cqh * var(--leaf-offset))); }
.fw-leaf-gauge { position:absolute; z-index:4; pointer-events:none; bottom:1.8%; right:6%; width:9%; height:1px; background:#948f838c; }
.fw-leaf-gauge i { display:block; height:100%; width:100%; transform:scaleX(calc(.12 + .88 * var(--leaf-progress))); transform-origin:left; background:#bf8956; }
.fw-site-detail {
--detail-ink:#292b24; --detail-paper:#ece8dd;
position:relative; width:100%; min-height:100cqh; overflow:clip; display:flex;
flex-direction:column; padding:7% 8%; gap:4cqh; color:var(--detail-ink); background:var(--detail-paper);
}
.fw-site-detail header, .fw-spec-caption, .fw-site-detail dl, .fw-site-counter {
font:500 clamp(8px,2.25cqw,12px)/1.35 "Courier New",monospace;
}
.fw-site-detail header { display:flex; justify-content:space-between; gap:3cqw; align-items:center; border-bottom:1px solid color-mix(in srgb,currentColor 30%,transparent); padding-bottom:2.3cqh; }
.fw-site-detail h3 { margin:0; max-width:15ch; font:430 clamp(24px,8.5cqw,55px)/.99 "Literata Variable",Georgia,serif; letter-spacing:-.075em; }
.fw-site-detail p { margin:0; max-width:38ch; font:470 clamp(11px,3cqw,18px)/1.4 "Manrope Variable","Manrope",Arial,sans-serif; letter-spacing:-.025em; }
.fw-site-detail figure { margin:0; position:relative; flex:1 0 24cqh; overflow:hidden; }
.fw-site-detail figure img { display:block; position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.fw-site-detail dl { margin:auto 0 0; display:flex; flex-direction:column; gap:.7cqh; }
.fw-site-detail dl div { display:flex; justify-content:space-between; align-items:baseline; gap:4%; padding-top:1cqh; border-top:1px solid color-mix(in srgb,currentColor 25%,transparent); }
.fw-site-detail dd { margin:0; text-align:right; }
.fw-site-detail[data-theme=night] { --detail-paper:#182124;--detail-ink:#ede8d8; }
.fw-site-detail[data-theme=optic] { --detail-paper:#0a1429;--detail-ink:#e3edfa; }
.fw-site-detail[data-theme=ice] { --detail-paper:#d2dfe7;--detail-ink:#172b37; }
.fw-site-detail[data-theme=moss] { --detail-paper:#ccd8bb;--detail-ink:#24362e; }
.fw-site-detail[data-theme=sand] { --detail-paper:#eee0c6;--detail-ink:#3a3027; }
.fw-site-cue { position:absolute; z-index:3; bottom:1.8%; right:7%; font:550 clamp(7px,1.8cqw,10px)/1 "Courier New",monospace; color:inherit; opacity:.74; }
@property --fw-assembly {
syntax:"<number>";
inherits:true;
initial-value:0;
}
.fw-page.fw-gpu {
isolation: isolate;
color: #ecece3;
background: radial-gradient(ellipse at 42% 44%,#343a3c 0%,#24282a 42%,#16191b 78%,#101214 100%);
}
.fw-gpu .fw-mast { color:#cdcfc4; }
.fw-gpu .fw-gpu-title {
position:absolute; z-index:2; top:13%; left:8%; margin:0;
color:#f0eee3; font:400 10.6cqw/.95 "Literata Variable",Georgia,serif; letter-spacing:-.083em;
}
.fw-gpu-title span { color:#d7aa7f; }
.fw-gpu-product {
position:absolute; left:50%; top:52%; width:min(78cqw,72cqh); aspect-ratio:1196/836;
transform:translate(-50%,calc(-50% - 34% * var(--fw-assembly))) scale(calc(1 + .24 * var(--fw-assembly))); pointer-events:none; isolation:isolate;
--fw-assembly:0;
transition:--fw-assembly 620ms cubic-bezier(.28,.64,.22,1);
}
.fw-gpu[data-assembled="true"] .fw-gpu-product { --fw-assembly:1; }
.fw-gpu-layer,.fw-gpu-layer img {
display:block; position:absolute; inset:0; width:100%; height:100%; object-fit:contain;
user-select:none; -webkit-user-drag:none;
}
.fw-gpu-layer {
transform:translateY(calc(var(--seat) * var(--fw-assembly)))
scaleX(calc(1 - (1 - var(--squeeze)) * var(--fw-assembly)));
filter:drop-shadow(calc(.5cqw - .3cqw * var(--fw-assembly)) calc(1.5cqw - 1.1cqw * var(--fw-assembly))
calc(1.4cqw - .9cqw * var(--fw-assembly)) #04060a9e);
}
.fw-gpu-layer[data-hide] { opacity:clamp(0,calc((1 - var(--fw-assembly)) / .28),1); }
.fw-gpu-foot {
position:absolute; inset:auto 8% 6.5%; display:flex; align-items:flex-end; justify-content:space-between;
gap:3%; z-index:3;
}
.fw-gpu-part {
display:block; color:#d8af89; font:500 clamp(8px,1.8cqw,12px)/1.3 ui-monospace,Consolas,monospace;
letter-spacing:.08em;
}
.fw-page .fw-gpu-spec p {
margin:.65em 0 0; color:#efeee6; font:400 4.1cqw/1.05 "Literata Variable",Georgia,serif; letter-spacing:-.048em;
}
.fw-page .fw-gpu-switch {
flex:none; display:flex; align-items:center; gap:1.2cqw; padding:1.5cqw 0;
border-bottom:1px solid #d6c6ad7a; color:#e3d7c3; font:500 clamp(10px,2.6cqw,16px)/1 "Manrope Variable","Manrope",Arial,sans-serif;
}
@media(prefers-reduced-motion:reduce) {
.fw-gpu-product { transition:none!important; }
}
.fw-k12-photo {
position: relative;
height: min(100%, 54cqh);
width: auto;
max-width: 100%;
aspect-ratio: 3 / 4;
background: url("https://cdn.21st.dev/assets/mirror/39/394eff1e59c2213b1bcc70292a3ce57fca53b18d262a33844afdcd41402405df.webp") center / 100% 100% no-repeat;
transform: perspective(120cqw) rotateX(0deg) rotateY(0deg) rotateZ(0deg);
filter: drop-shadow(0 1.1cqw 1.5cqw #05080bb0);
transition: transform .7s cubic-bezier(.22,.85,.22,1), filter .7s;
user-select: none;
}
.fw-k12-photo[data-angled="true"] {
transform: perspective(120cqw) rotateX(27deg) rotateY(-18deg) rotateZ(7deg);
filter: drop-shadow(.6cqw .95cqw .1cqw #302c27) drop-shadow(.7cqw 2.8cqw 2.1cqw #060607cf);
}
.fw-k12-keys {
position: absolute;
inset: 13.25% 9.6% 6.6% 9.95%;
display: grid;
grid-template-columns: repeat(3, minmax(0,1fr));
grid-template-rows: repeat(4, minmax(0,1fr));
gap: .65%;
}
.fw-k12-keys button {
position: relative;
appearance: none;
border: 0;
background: transparent;
touch-action: manipulation;
}
.fw-k12-keys button::after {
content: "";
position: absolute;
inset: 11% 13% 16%;
pointer-events: none;
border-radius: 13%;
opacity: 0;
transition: opacity .16s;
background: linear-gradient(115deg, #ffc88d4d, #ec8c302c);
box-shadow: inset 0 1px 2px #ffc78c80, 0 2px 7px #d794332a;
}
.fw-k12-keys button[aria-pressed="true"]::after,
.fw-k12-keys button:focus-visible::after { opacity: 1; }
@media (hover: hover) {
.fw-k12-keys button:hover::after { opacity: .8; }
}
@media (prefers-reduced-motion: reduce) {
.fw-k12-photo, .fw-k12-keys button::after { transition: none; }
}
.fw-sheet {
position: relative;
width: 100%;
height: 100%;
overflow: hidden;
container-type: size;
isolation: isolate;
color: #23231f;
background: #ece8dd;
font-family: Arial, Helvetica, sans-serif;
text-align: left;
}
.fw-sheet *, .fw-sheet *::before, .fw-sheet *::after { box-sizing: border-box; }
.fw-page { position: absolute; inset: 0; overflow: hidden; }
.fw-page h2, .fw-page p, .fw-page ul, .fw-page dl, .fw-page dd { margin: 0; }
.fw-page button {
color: inherit; border: 0; padding: 0; border-radius: 0; background: none;
cursor: pointer; font: inherit; letter-spacing: inherit; text-align: inherit;
touch-action: manipulation; -webkit-tap-highlight-color: transparent;
}
.fw-page button:focus-visible, .fw-carousel:focus-visible { outline: 2px solid #db7849; outline-offset: 3px; }
.fw-page :is(button,.fw-carousel) { user-select: none; }
.fw-mast, .fw-pad-controls > span, .fw-terrain-foot > span, .fw-notes-details dt, .fw-carousel-caption small {
font: 500 clamp(8px,2.3cqw,12px)/1.2 "Courier New", monospace;
}
.fw-mast {
position: absolute; top: 6%; left: 8%; right: 8%; z-index: 2;
letter-spacing: .035em;
}
.fw-heading, .fw-contents-title, .fw-end-signature h2, .fw-front-caption h2 { font: 400 14cqw/.88 Georgia,"Times New Roman",serif; letter-spacing: -.078em; }
.fw-heading, .fw-subhead { position: absolute; top: 17%; left: 8%; right: 6%; z-index: 1; }
.fw-page .fw-heading span, .fw-contents-title span { color: #a84e2f; }
.fw-heading i, .fw-front-caption i, .fw-end-signature i { font-weight: 400; }
.fw-subhead { font: 500 8.7cqw/.98 Arial,Helvetica,sans-serif; letter-spacing: -.068em; }
.fw-page .fw-action, .fw-page .fw-portal-button {
display: inline-flex; align-items: center; justify-content: center; gap: 2.2cqw;
padding: 2.2cqw 3.5cqw; border: 1px solid currentColor; border-radius: 100vmax;
font-size: clamp(10px,3.05cqw,17px); line-height: 1.1;
transition: color .22s, background .22s, border-color .22s;
}
.fw-page .fw-text-btn {
display: inline-flex; align-items: center; gap: 1.8cqw; font-size: clamp(10px,3.1cqw,16px);
padding-block: 1.7cqw; border-bottom: 1px solid currentColor;
}
.fw-arrow { font-family: Arial,Helvetica,sans-serif; line-height: 1; font-weight: 400; }
.fw-text-btn .fw-arrow, .fw-action .fw-arrow { transition: transform .2s; }
.fw-text-btn:hover .fw-arrow, .fw-action:hover .fw-arrow { transform: translateX(2px); }
.fw-index, .fw-notes, .fw-back {
background:
repeating-linear-gradient(42deg,#00000002 0 1px,transparent 1px 4px),
linear-gradient(110deg,#f5f2e8,#e5e0d3);
}
.fw-contents-title { position: absolute; left: 8%; top: 18%; font-size: 14.8cqw; }
.fw-index-list {
position: absolute; left: 8%; right: 8%; top: 37%; bottom: 8%;
display: grid; grid-template-rows: repeat(5,minmax(0,1fr)); list-style: none; padding: 0;
border-bottom: 1px solid #2a2b2438;
}
.fw-index-list li { min-height: 0; display: flex; align-items: center; border-top: 1px solid #2a2b2438; }
.fw-index-name { font-size: clamp(12px,4.35cqw,26px); line-height: 1; font-weight: 550; letter-spacing: -.055em; }
.fw-index-name small { display: block; margin-top: .65cqw; color: #64645a; font-size: clamp(8px,2.35cqw,13px); letter-spacing: -.015em; font-weight: 400; }
.fw-front { background: #251711; color: #fff5e7; }
.fw-copper-photo, .fw-copper-glow, .fw-lens-image, .fw-dune-image, .fw-arrival-layer, .fw-terrain-art { position: absolute; inset: 0; }
.fw-copper-photo {
background: url("https://cdn.21st.dev/assets/mirror/c3/c34662b4d3347133a868413e5850019ed64806e509e8123aa434d9595a75bfd4.webp") center / cover;
transform:scale(calc(1.016 + var(--leaf-preview,0) * .08 + var(--leaf-progress,0) * .16)) translateX(calc(var(--leaf-preview,0) * -.7%));
}
.fw-copper-glow { pointer-events: none; background: linear-gradient(180deg,#0a06083b,transparent 24%,transparent 56%,#100809b0); }
.fw-front-caption { position: absolute; bottom: 9%; left: 8%; }
.fw-front-caption h2 { font-size: 12.6cqw; line-height: .92; }
.fw-field { color:#fcf1e4; background:#201f1b; }
.fw-field-prism { position:absolute; inset:0; background:linear-gradient(180deg,#12151dc4,#161a1a14 42%,#1519181c 61%,#101510bd),url("https://cdn.21st.dev/assets/mirror/eb/eb78b87536a71cdc5d81d492f70792e091c5177a14028b13c9c50cc61a450151.webp") center/cover; transform:scale(calc(1.03 + var(--optic-sweep) * .12)) translateX(calc(var(--optic-sweep) * -1.3%)); }
.fw-spectrum { position:absolute; left:8%; right:5%; top:40%; height:32%; pointer-events:none; background:linear-gradient(134deg,transparent 28%,#a5cffa2b 44%,#bdb4ff43 46%,#c3f4be29 49%,transparent 54%); mix-blend-mode:screen; opacity:var(--optic-sweep); transform:translateX(calc(-9% + var(--optic-sweep) * 20%)); }
.fw-field .fw-heading { font-size:13cqw; }
.fw-field .fw-heading i { color:#c4ddf3; }
.fw-plate-caption { position: absolute; bottom: 7%; left: 8%; right: 8%; border-top: 1px solid #ffffff4c; padding-top: 2.3cqw; display: flex; gap: 3cqw; justify-content: space-between; align-items: baseline; }
.fw-plate-caption p { font-size: clamp(9px,2.8cqw,16px); line-height: 1.1; letter-spacing: -.035em; }
.fw-lens { color: #e9f3ff; background: radial-gradient(circle at center,#325e9e,#0d203f 65%,#08111d); }
.fw-lens-image { background: linear-gradient(#0a112a44 0%,transparent 28%,transparent 65%,#051329ba 100%),url("https://cdn.21st.dev/assets/mirror/86/86d3ddecc20137ca339f41b942a80a8f09956e586258bc4cbc67ce3d42d6fd07.webp") center / cover; transition: transform 1.1s cubic-bezier(.22,.8,.18,1),filter .9s; }
.fw-lens-image { scale:calc(1 + var(--optic-sweep,0) * .14); }
.fw-lens[data-near=true] .fw-lens-image { transform: scale(1.46) translate(-3%,1%); filter: saturate(1.23); }
.fw-reticle { width: 54%; aspect-ratio: 1; position: absolute; left: 23%; top: 50%; translate: 0 -50%; border: 1px solid #e8f7ff69; border-radius: 50%; transition: scale .8s; }
.fw-reticle i { position: absolute; background: #eefbff9c; }
.fw-reticle i:nth-child(1), .fw-reticle i:nth-child(2) { width: 1px; height: 3.6cqw; left: 50%; }
.fw-reticle i:nth-child(1) { top: -1.8cqw; }.fw-reticle i:nth-child(2) { bottom: -1.8cqw; }
.fw-reticle i:nth-child(3), .fw-reticle i:nth-child(4) { height: 1px; width: 3.6cqw; top: 50%; }
.fw-reticle i:nth-child(3) { left: -1.8cqw; }.fw-reticle i:nth-child(4) { right: -1.8cqw; }
.fw-lens[data-near=true] .fw-reticle { scale: .78; }
.fw-lens-readout { position: absolute; bottom: 7%; left: 8%; font: 400 10cqw/.9 Georgia,serif; letter-spacing: -.07em; }
.fw-lens-readout small { font: normal 3cqw/1 "Courier New",monospace; letter-spacing: 0; }
.fw-page .fw-lens-switch { position: absolute; right: 8%; bottom: 7%; color: #fff; background: #0815268f; border-color: #e7f4ff88; }
.fw-lens-switch:hover { background: #0b213dcc; }
.fw-focus-icon { width: 2.5cqw; aspect-ratio: 1; border: 1px solid currentColor; border-radius: 40%; }
.fw-keypad { background:radial-gradient(ellipse at 53% 50%,#373a36,#212420 62%,#171a18); color:#f1f0e4; }
.fw-pad-stage { position:absolute; inset:25% 16% 14%; display:grid; place-items:center; perspective:135cqw; }
.fw-photo-stage { display:block; inset:27% 15% 18%; scale:calc(.96 + var(--pad-push,0) * .13); translate:0 calc(var(--pad-push,0) * -1.5%); }
.fw-photo-stage .fw-k12-photo { position:absolute; top:50%; left:50%; height:100%; translate:-50% -50%; }
.fw-keypad .fw-subhead { font-family:"Manrope Variable","Manrope",Arial,sans-serif; overflow:hidden; top:14%; font-size:8.4cqw; }
.fw-keypad .fw-subhead span { display:block; transform:translateY(calc(var(--pad-push,0) * -.12em)); }
.fw-pad-controls { position: absolute; bottom: 7%; left: 8%; right: 8%; display: flex; justify-content: space-between; align-items: center; }
.fw-archive { color:#edf1e7; background:#28343b; }
.fw-archive .fw-heading { font-size:13cqw; text-shadow:0 2px 14px #1d222a38; }
.fw-archive-macro { position:absolute; inset:-2%; background:linear-gradient(180deg,#0c1828ad 0%,#0b16273b 46%,#0e1a26bb 79%,#101e2beb),url("https://cdn.21st.dev/assets/mirror/67/679e733be96314ec3da9b89767c8ba84059b739d52ecbe0e0d5ab6868a116072.webp") 58% 50% / 134% auto; filter:saturate(.46); transform:scale(calc(1.04 + var(--archive-phase)*.11)); }
.fw-page .fw-archive-statement { position:absolute; left:8%; right:10%; bottom:9%; font:440 5.9cqw/1.08 "Literata Variable",Georgia,serif; letter-spacing:-.046em; }
.fw-library { background: #202120; color: #f0efdd; }
.fw-library .fw-subhead { font-family: Georgia,serif; font-weight: 400; font-size: 9.6cqw; }
.fw-carousel { position:absolute; top:30%; left:50%; height:47%; width:min(82cqw,72cqh); transform:translateX(-50%); overflow:hidden; touch-action:pan-y; cursor:grab; }
.fw-carousel:active { cursor: grabbing; }
.fw-object-track { width: 100%; height: 100%; display: flex; transition: transform .58s cubic-bezier(.19,.78,.2,1); }
.fw-object-slide { position:relative; min-width:0; height:100%; flex:0 0 100%; overflow:hidden; background:#c9cdc4; }
.fw-object-slide img { display:block; width:100%; height:100%; object-fit:cover; user-select:none; }
.fw-carousel-caption { position:absolute; left:8%; right:8%; bottom:8%; }
.fw-carousel-caption p { margin-bottom:.8cqw; font:400 5.8cqw/1 Georgia,serif; letter-spacing:-.045em; }
.fw-carousel-caption small { opacity:.72; }
.fw-terrain { color:#263b43; background:#bfdce2; }
.fw-terrain-bed, .fw-terrain-cuts, .fw-terrain-cuts i { position:absolute; inset:0; }
.fw-terrain-bed { background:linear-gradient(#a4c8d6,#cee0e1 62%,#e0ded4 79%,#dfddd3); }
.fw-terrain-cuts { transform:scale(1.025) translateX(calc(var(--relief-depth,0)*1%)); }
.fw-terrain-cuts i { background:url("https://cdn.21st.dev/assets/mirror/ab/abe9e1ba89fec16fb254d94812fb3bf3e3fcfeabaff2689935b021b886fd9c4d.webp") center / cover; }
.fw-terrain-cuts i:nth-child(1) { clip-path:polygon(0 0,100% 0,100% 62%,77% 66%,62% 68%,48% 63%,29% 65%,15% 59%,0 60%); transform:translateY(calc(var(--relief-depth,0)*-3%)); }
.fw-terrain-cuts i:nth-child(2) { clip-path:polygon(0 59.9%,15% 58.9%,29% 64.9%,48% 62.9%,62% 67.9%,77% 65.9%,100% 61.9%,100% 70%,77% 73%,62% 75%,48% 72%,29% 72%,15% 67%,0 68%); }
.fw-terrain-cuts i:nth-child(3) { clip-path:polygon(0 67.9%,15% 66.9%,29% 71.9%,48% 71.9%,62% 74.9%,77% 72.9%,100% 69.9%,100% 100%,0 100%); transform:translateY(calc(var(--relief-depth,0)*2.3%)); }
.fw-terrain-cuts i { transition:transform .3s ease-out; }
.fw-terrain .fw-heading span { color:#457e88; }
.fw-terrain-foot { position:absolute; left:8%; right:8%; bottom:7%; display:flex; align-items:center; justify-content:space-between; gap:2cqw; }
.fw-terrain-foot > span { max-width:40%; }
.fw-terrain-foot .fw-action { color:#28351a; background:#deee86; border-color:#bdcc61; transform:translateY(13%); opacity:0; transition:opacity .4s,transform .5s; }
.fw-terrain[data-discovered=true] .fw-action, .fw-terrain-foot .fw-action:focus-visible { opacity:1; transform:none; }
@media (hover:none) { .fw-terrain-foot .fw-action { opacity:1; transform:none; } }
.fw-portal { background:#b48262; color:#fff5de; }
.fw-dune-image { background:linear-gradient(180deg,#3926196b 0%,transparent 34%,transparent 64%,#61422959),url("https://cdn.21st.dev/assets/mirror/1f/1fcd5ad7238e380515ec8ec008d3514afe33d1295fe07627dde6eb75e95c731a.webp") center / cover; transition:transform .98s cubic-bezier(.24,.63,.24,1); }
.fw-page .fw-portal-frame { position:absolute; left:34%; top:35%; width:32%; height:37%; border:1px solid #fff4c2ad; border-radius:50% 50% 0 0 / 30% 30% 0 0; box-shadow:.6cqw .7cqw 0 #c3a28b,-.4cqw -.3cqw 0 #ffdfa3,inset 0 0 2cqw #ffefd970,1.3cqw 1.5cqw 3cqw #533a2c55; background:linear-gradient(113deg,#e6d5c943,#f7e7dc21 47%,#f6eed49c 50%,#dbcbad28 54%,#faf6e15f); backdrop-filter:blur(3px) saturate(.7); transition:transform .98s cubic-bezier(.45,.1,.25,1),opacity .9s; }
.fw-portal-frame i { position:absolute; left:15%; right:15%; top:8%; bottom:5%; border:1px solid #fff3cd61; border-bottom:0; border-radius:50% 50% 0 0 / 22% 22% 0 0; }
.fw-dune-image { transform:scale(calc(1 + var(--pass-zoom,0) * .8)); transition:transform .15s linear; }
.fw-page .fw-portal-frame { transform:scale(calc(1 + var(--pass-zoom,0) * var(--pass-zoom,0) * 6.5)); transition:transform .17s linear,opacity .35s; }
.fw-portal[data-entered=true] .fw-portal-frame { opacity:0; pointer-events:none; }
.fw-portal .fw-subhead { font:400 8.6cqw/.98 Georgia,serif; letter-spacing:-.055em; }
.fw-page .fw-portal-button { position:absolute; z-index:3; bottom:7%; left:8%; color:#352e23; background:#fff6dd; border-color:transparent; }
.fw-portal[data-entered=true] .fw-portal-button { color:#334448; background:transparent; border-color:#798d8c; }
.fw-arrival-layer { pointer-events:none; opacity:0; background:linear-gradient(135deg,#eff4e9,#bfd0d2); transition:opacity .65s .05s; display:grid; place-items:center; }
.fw-portal[data-entered=true] .fw-arrival-layer { opacity:1; transition-delay:.32s; }
.fw-portal[data-entered=true] :is(.fw-subhead,.fw-mast) { color:#324145; transition:color .6s .25s; }
.fw-pass { position:relative; width:71%; height:33%; margin-top:14%; background:linear-gradient(130deg,#f4f4e4de,#c3d1c9c9); box-shadow:2cqw 5cqw 7cqw #415b5961,inset 0 0 0 1px #f8f8f1; color:#263d3a; transform:translateY(24%) rotate(0deg) scale(.8); transition:transform .9s; overflow:hidden; }
.fw-portal[data-entered=true] .fw-pass { transform:translateY(0) rotate(-10deg) scale(1); transition-delay:.25s; }
.fw-pass-cap { position:absolute; top:12%; left:7%; right:7%; display:flex; justify-content:space-between; align-items:center; font:600 2.2cqw/1 "Courier New",monospace; }
.fw-pass-dest { position:absolute; left:7%; bottom:14%; font:italic 8.4cqw/.9 Georgia,serif; letter-spacing:-.07em; }
.fw-pass-mountains { position:absolute; inset:0 0 0 28%; background:linear-gradient(90deg,#dce0d3,transparent 62%),url("https://cdn.21st.dev/assets/mirror/1f/1fcd5ad7238e380515ec8ec008d3514afe33d1295fe07627dde6eb75e95c731a.webp") 62% 52% / cover; opacity:.67; }
.fw-notes .fw-heading { font-size:13.5cqw; }
.fw-notes-details { position:absolute; top:39%; left:8%; right:8%; bottom:9%; display:flex; flex-direction:column; justify-content:space-between; }
.fw-notes-details p { max-width:18ch; font:400 5.3cqw/1.18 Georgia,serif; letter-spacing:-.035em; }
.fw-notes-details dl > div { display:flex; align-items:baseline; justify-content:space-between; gap:2cqw; padding:1.6cqw 0; border-top:1px solid #31342e50; }
.fw-notes-details dt { color:#55584b; }
.fw-notes-details dd { font-size:3.3cqw; font-weight:500; }
.fw-back { color:#f1e8d8; background:radial-gradient(ellipse at 25% 13%,#414942,#29342c 60%,#213026); }
.fw-end-signature { position:absolute; top:34%; bottom:25%; left:8%; right:8%; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:4cqw; }
.fw-edition-seal { width:27cqw; aspect-ratio:1; border-radius:46% 50%; background:repeating-linear-gradient(15deg,#e2e4c9 0 .6cqw,transparent .7cqw 1.5cqw); transform:rotate(-23deg); }
.fw-end-signature h2 { font-size:9.9cqw; white-space:nowrap; }
.fw-sheet[data-active=false] *, .fw-sheet[data-active=false] *::before, .fw-sheet[data-active=false] *::after { animation-play-state:paused !important; }
@media (prefers-reduced-motion: reduce) {
.fw-sheet *, .fw-sheet *::before, .fw-sheet *::after { animation:none !important; transition-duration:0s !important; transition-delay:0s !important; }
}
.fw-turn {
position:absolute; inset:0; z-index:12; pointer-events:none; user-select:none;
perspective:max(1250px,calc(var(--fw-leaf-width, 450px)*4.8));
perspective-origin:50% 75%;
}
.fw-turn-piece {
position:absolute; top:0; left:50%; height:100%; width:var(--fw-leaf-width);
transform-origin:0 0; transform-style:preserve-3d; will-change:transform;
}
.fw-turn-face {
position:absolute; inset:0; overflow:hidden; background:#c8c7bc;
backface-visibility:hidden; -webkit-backface-visibility:hidden;
}
.fw-turn-face-front { clip-path:var(--fw-cut-front); transform:translateZ(.48px); }
.fw-turn-face-back {
clip-path:var(--fw-cut-back); transform:rotateY(180deg) translateZ(.48px);
--fw-gradient-angle:295.8deg;
}
.fw-turn-face::after {
content:""; position:absolute; inset:0; z-index:2; pointer-events:none;
border:1px solid rgb(219 222 213 / 48%);
box-shadow:inset 0 -1px 0 #514e45, inset 0 1px 0 #e7e4cd77;
background:
linear-gradient(var(--fw-gradient-angle,64.2deg),rgb(225 233 255 / var(--fw-light-start,0)) var(--fw-start),rgb(225 233 255 / var(--fw-light-end,0)) var(--fw-end)),
linear-gradient(var(--fw-gradient-angle,64.2deg),rgb(12 16 26 / var(--fw-shade-start,0)) var(--fw-start),rgb(12 16 26 / var(--fw-shade-end,0)) var(--fw-end));
}
.fw-turn-print { position:absolute; inset:0; color:var(--ink,#29261c); background:var(--paper,#e9e4d8); }
.fw-turn-print::after { content:""; position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#13131f56,transparent 9%); }
.fw-turn-face-back .fw-turn-print::after { background:linear-gradient(270deg,#13131f56,transparent 9%); }
.fw-turn-print *, .fw-turn-print *::before,.fw-turn-print *::after { animation-play-state:paused!important; }
.fw-turn-shadow {
position:absolute; inset:0; width:100%; height:100%; overflow:visible;
pointer-events:none; opacity:var(--fw-shadow-alpha,0);
}
.fw-turn-shadow-soft { fill:#080911; opacity:.46; filter:blur(calc(2.2*var(--fw-penumbra,5px))); }
.fw-turn-shadow-core { fill:#06070d; opacity:.84; filter:blur(var(--fw-penumbra,5px)); }
.fw-desk {
font-family:"Manrope Variable","Manrope",Arial,sans-serif; color:#f4eee2; background:#241c16;
font-synthesis:none; text-rendering:optimizeLegibility; -webkit-font-smoothing:antialiased;
}
.fw-desk,.fw-desk *,.fw-desk *::before,.fw-desk *::after { box-sizing:border-box; }
.fw-desk button { font:inherit; }
.fw-desk button:enabled { cursor:pointer; }
.fw-desk :focus-visible { outline:2px solid #eab678; outline-offset:4px; }
.fw-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.fw-desk {
--paper:#efe5cf; --ink:#252923; --copper:#eeb181; --fw-open:0; --fw-volume-progress:0;
--leaf-w:min(44vw,calc((100svh - 158px) * 1.1),615px);
position:relative; isolation:isolate; height:100svh; min-height:320px; width:100%;
overflow:clip; background:#100f15; overscroll-behavior:none;
}
.fw-scenery {
--desk-photo:url("https://cdn.21st.dev/assets/mirror/f6/f6fb9eac765f6a8d4543f71fe4839de512bce0c5d6f5fe8d9257f92063ab4257.webp") center 24% / cover no-repeat;
position:absolute; z-index:-2; inset:-1%; pointer-events:none; isolation:isolate;
background:#131219; transform:scale(calc(1 + .055 * var(--fw-open)));
}
.fw-scenery::before,.fw-scenery::after {
content:""; position:absolute; inset:0; background:var(--desk-photo);
}
.fw-scenery::before { filter:saturate(.48) brightness(.43) contrast(1.09); }
.fw-scenery::after {
filter:grayscale(1) sepia(.27) hue-rotate(190deg) saturate(1.1) contrast(.87) brightness(1.9);
mask-image:radial-gradient(ellipse 41% 57% at calc(39% - 5% * var(--fw-open)) calc(84% + 7% * var(--fw-open)),
#000 1%,#000f 18%,#000a 42%,#0003 64%,transparent 88%);
}
.fw-desk::before { content:""; position:absolute; z-index:-1; inset:0; pointer-events:none;
background:radial-gradient(ellipse 35% 52% at calc(37% - 5% * var(--fw-open)) calc(84% + 7% * var(--fw-open)),
#bdcafa32, #a6b4e524 37%,#949dcc0c 68%,transparent 100%),
radial-gradient(ellipse 84% 106% at 43% 63%,transparent 44%,#0706115c 74%,#040309c4 100%); }
.fw-desk-header { position:absolute; z-index:30; inset:0 0 auto; padding:clamp(16px,3.5vh,40px) clamp(20px,4.5vw,76px); display:flex; justify-content:space-between; align-items:center; gap:20px; pointer-events:none; }
.fw-brand { display:inline-flex; align-items:center; gap:.66em; font-weight:700; font-size:clamp(17px,1.7vw,24px); letter-spacing:-.055em; }
.fw-mark { position:relative; flex:none; width:1.12em; height:1.12em; display:inline-flex; align-items:center; justify-content:center; gap:.072em; transform:skewY(-22deg); }
.fw-mark i { background:currentColor; display:block; height:.82em; width:.22em; transform:skewY(34deg); }
.fw-mark i:nth-child(2) { height:1.1em; } .fw-mark i:nth-child(3) { height:.70em; }
.fw-edition-head,.fw-label,.fw-reading-cue { font:500 10px/1.4 ui-monospace,"Cascadia Mono",Consolas,monospace; letter-spacing:.10em; }
.fw-edition-head { color:#f2e2c9; text-transform:uppercase; }
.fw-intro { position:absolute; z-index:3; left:clamp(27px,7.3vw,140px); top:48%; width:34%; pointer-events:none;
opacity:clamp(0,calc(1 - 2.8 * var(--fw-open)),1); transform:translate(calc(-24px * var(--fw-open)),-45%); }
.fw-label { margin:0 0 clamp(15px,3vh,32px); display:flex; gap:10px; align-items:center; color:#ead3b5; text-transform:uppercase; letter-spacing:.17em; }
.fw-label i { width:6px; height:6px; background:#e9a16b; }
.fw-intro h1, .fw-intro .fw-intro-heading { margin:0; color:#f2eee2; font:410 clamp(58px,7.35vw,130px)/.96 "Literata Variable",Georgia,serif; letter-spacing:-.083em; }
.fw-intro h1 em, .fw-intro .fw-intro-heading em { font-weight:430; }
.fw-intro-copy { max-width:25ch; font-size:clamp(13px,1.08vw,17px); line-height:1.6; color:#e2d9c9; margin:clamp(17px,3.1vh,32px) 0 21px; }
.fw-scroll-cue { display:flex; align-items:center; gap:11px; color:#f6ead5; font-size:13px; font-weight:650; margin:0; }
.fw-scroll-groove { display:block; width:14px; height:24px; border:1px solid #dac8ab9c; border-radius:12px; position:relative; }
.fw-scroll-groove::before { content:""; position:absolute; left:5px; top:4px; width:2px; height:6px; background:#ebc69c; border-radius:2px; animation:fw-wheel-hint 2.6s ease-in-out infinite; }
@keyframes fw-wheel-hint { 0%,70%,100%{transform:translateY(0); opacity:.65;} 35%{transform:translateY(6px); opacity:1;} }
.fw-book-rig { position:absolute; z-index:4; left:50%; top:50%; width:calc(2 * var(--leaf-w)); height:calc(var(--leaf-w) / 1.10);
transform:translate(-50%,-50%) perspective(1800px) rotateX(calc(21deg - 11deg * var(--fw-open))) rotateY(calc(-5deg + 5deg * var(--fw-open))) rotateZ(calc(-7deg + 6deg * var(--fw-open))) scale(calc(.73 + .27 * var(--fw-open)));
transform-origin:50% 50%; }
.fw-book-rig:focus-visible { outline:1px solid #dcb579; outline-offset:12px; }
.fw-boards,.fw-spread { position:absolute; inset:0; }
.fw-boards { pointer-events:none; }
.fw-boards > span { position:absolute; width:50%; height:100%; top:0; border-radius:3px 5px 5px 3px; background:#20271f;
box-shadow:0 2px 0 #c6c1b3,0 4px 0 #9c998e,0 5px 0 #d3cfc2,0 6px 0 #77766d,
0 8px 0 #303330,1px 9px 1px #111313,2px 10px 3px #030408db,
6px 6px 11px #020209a3,14px -3px 23px #03040a99,23px -9px 45px #02020869; }
.fw-boards > span::after { content:""; position:absolute; top:100%; left:.3%; right:.3%; height:6px; border-radius:0 0 3px 1px;
background:linear-gradient(90deg,#25242a0d,transparent 35%,#24222859),
repeating-linear-gradient(178.8deg,#77756b66 0 .6px,#e4dfd977 1px 1.8px,#93918a55 2px 2.6px); }
.fw-boards > span:first-child { left:0; opacity:var(--fw-open); } .fw-boards > span:last-child { right:0; }
.fw-spread { display:flex; isolation:isolate; }
.fw-leaf { position:relative; width:50%; height:100%; min-width:0; overflow:clip; isolation:isolate; background:var(--paper); color:var(--ink); }
.fw-leaf-l { border-radius:4px 1px 0 3px; opacity:var(--fw-open); }
.fw-leaf-r { border-radius:1px 4px 3px 0; }
.fw-leaf::after { content:""; position:absolute; inset:0; z-index:5; pointer-events:none; }
.fw-leaf-l::after { background:linear-gradient(90deg,transparent 81%,#18182433 97%,#0a0c1485),
radial-gradient(ellipse 85% 110% at 25% 116%,#bfd0ff30,transparent 68%); }
.fw-leaf-r::after { background:linear-gradient(90deg,#11111e80,#26233221 2.8%,#d5d9f31b 7%,transparent 23%),
linear-gradient(125deg,#ced9ff07,transparent 42%,#1112220e); }
.fw-frontboard { position:absolute; z-index:16; top:0; left:50%; width:50%; height:100%; transform-origin:left center; transform-style:preserve-3d; pointer-events:none;
transform:perspective(1450px) rotateY(calc(-180deg * var(--fw-open))); }
.fw-desk[data-phase="open"] .fw-frontboard { visibility:hidden; }
.fw-desk[data-phase="cover-turn"] .fw-frontboard { opacity:clamp(0,calc((1 - var(--fw-open)) * 12),1); }
.fw-cover-face,.fw-cover-inside { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:3px 6px 6px 3px; }
.fw-cover-face { container-type:inline-size; }
.fw-cover-inside { display:grid; place-content:center; transform:rotateY(180deg) translateZ(.4px); color:#656656; }
.fw-readerbar { position:absolute; z-index:20; bottom:clamp(14px,3.3vh,39px); left:clamp(18px,4.5vw,76px); right:clamp(18px,4.5vw,76px); display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:12px; pointer-events:none; }
.fw-reading-cue { color:#e4d4be; letter-spacing:.04em; }
.fw-page-meter { font-size:12px; }
.fw-page-meter b { font-weight:560; }
.fw-volume-track { justify-self:end; width:clamp(45px,7vw,100px); height:2px; background:#e1cfb742; }
.fw-volume-track i { display:block; height:100%; background:#e2b284; transform:scaleX(var(--fw-volume-progress)); transform-origin:left; }
.fw-turn[data-single="true"] .fw-turn-piece { left:0; }
.fw-leaf-viewport { overscroll-behavior:contain; }
@media (min-width:700px) and (max-height:570px) {
.fw-desk { --leaf-w:min(40vw,calc((100svh - 92px) * 1.1)); }
.fw-desk-header { padding-block:9px; } .fw-readerbar { bottom:9px; }
.fw-intro h1, .fw-intro .fw-intro-heading {font-size:clamp(43px,6.5vw,92px);} .fw-intro-copy{margin:9px 0;}
}
@media (max-width:699px) {
.fw-desk { --leaf-w:min(88vw,calc((100svh - 128px)*.85),455px); }
.fw-desk-header { padding:16px 20px; }
.fw-intro { left:6.5vw; top:clamp(61px,10svh,115px); width:88%; transform:none; }
.fw-label { margin-bottom:9px; font-size:8px; } .fw-intro h1, .fw-intro .fw-intro-heading { font-size:clamp(38px,10.6vw,66px); line-height:1.05; }
.fw-intro h1 br, .fw-intro .fw-intro-heading br { display:none; } .fw-intro h1 em, .fw-intro .fw-intro-heading em { margin-inline-start:.14em; }
.fw-intro-copy {font-size:12px; margin:9px 0; max-width:none;} .fw-scroll-cue { font-size:11px; }
.fw-book-rig { width:var(--leaf-w); height:calc(var(--leaf-w) / .85); top:calc(63% - 13% * var(--fw-open));
transform:translate(-50%,-50%) perspective(1250px) rotateX(calc(14deg - 14deg * var(--fw-open))) rotateZ(calc(-7deg + 7deg * var(--fw-open))) scale(calc(.78 + .22 * var(--fw-open))); }
.fw-frontboard,.fw-leaf,.fw-boards > span { width:100%;left:0; }
.fw-leaf { position:absolute; inset:0; border-radius:3px; opacity:1; }
.fw-leaf::after { background:linear-gradient(90deg,#1e201b23,transparent 4%); }
.fw-desk[data-side="0"] .fw-leaf-r,.fw-desk[data-side="1"] .fw-leaf-l,.fw-desk[data-phase="closed"] .fw-spread { visibility:hidden; }
.fw-boards > span:first-child { display:none; }
.fw-readerbar { left:16px;right:16px;bottom:19px;grid-template-columns:1fr auto;gap:8px; }
.fw-reading-cue { font-size:9px; } .fw-page-meter {font-size:11px;}
.fw-volume-track { position:absolute; bottom:-7px; left:0; right:0; width:100%;height:1px; }
}
@media (prefers-reduced-motion: reduce) {
.fw-desk *,.fw-desk *::before,.fw-desk *::after {animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0s!important;scroll-behavior:auto!important;}
}
.fw-desk {
--paper:#f3f3f1; --ink:#141416; --copper:#d8d8d4;
--fw-sans:"Manrope Variable","Manrope",Arial,Helvetica,sans-serif;
--leaf-w:min(37vw,calc((100svh - 230px) * 1.28),600px);
}
.fw-desk {
--fw-bg:var(--color-background,#e9e8e4);
--fw-fg:var(--color-foreground,#111113);
--fw-muted:var(--color-muted-foreground,#55565b);
--fw-ring:var(--color-ring,#5b6cff);
--fw-desk-filter:grayscale(.94) brightness(1.5) contrast(.62);
--fw-pool-filter:grayscale(1) brightness(1.5) contrast(.82);
--fw-pool-tint:#ffffff38;
--fw-wash:radial-gradient(ellipse 86% 100% at 52% 52%, transparent 38%, #f3f2ee8c 72%, #f1f0ecd9 100%);
--fw-left-wash:linear-gradient(90deg,#f2f1edc4,#f2f1ed70 30%,transparent 55%);
color-scheme:light;
}
.fw-desk[data-theme="dark"], :where(.dark) .fw-desk[data-theme="system"] {
--fw-bg:var(--color-background,#030304);
--fw-fg:var(--color-foreground,#f4f4f2);
--fw-muted:var(--color-muted-foreground,#a6a7aa);
--fw-ring:var(--color-ring,#cfd6ff);
--fw-desk-filter:grayscale(.85) brightness(.34) contrast(1.35);
--fw-pool-filter:grayscale(1) brightness(1.25) contrast(1.28) sepia(.12) hue-rotate(175deg) saturate(.9);
--fw-pool-tint:#dfe8ff1c;
--fw-wash:radial-gradient(ellipse 86% 100% at 52% 52%, transparent 42%, #01010280 72%, #000000c8 100%);
--fw-left-wash:linear-gradient(transparent,transparent);
color-scheme:dark;
}
.fw-desk { background:var(--fw-bg); color:var(--fw-fg); }
.fw-scenery { background:var(--fw-bg); transform:scale(calc(1.04 + .04 * var(--fw-open))); }
.fw-scenery::before { filter:var(--fw-desk-filter); }
.fw-scenery::after {
filter:var(--fw-pool-filter);
mask-image:radial-gradient(ellipse 46% 58% at 52% 54%, #000 0%, #000e 26%, #0008 50%, #0003 70%, transparent 90%);
}
.fw-desk::before {
background:
radial-gradient(ellipse 34% 44% at 50% 52%, var(--fw-pool-tint), transparent 75%),
var(--fw-left-wash),
var(--fw-wash);
}
.fw-edition-head, .fw-reading-cue { color:var(--fw-muted); }
.fw-brand { color:var(--fw-fg); }
.fw-label { color:var(--fw-muted); letter-spacing:.14em; }
.fw-label i { background:var(--fw-fg); border-radius:50%; }
.fw-intro { top:46%; width:30%; }
.fw-intro h1, .fw-intro .fw-intro-heading { font:700 clamp(40px,4.7vw,84px)/.98 var(--fw-sans); letter-spacing:-.06em; color:var(--fw-fg); }
.fw-intro h1 em, .fw-intro .fw-intro-heading em { font-style:normal; font-weight:300; color:var(--fw-muted); }
.fw-intro-copy { color:var(--fw-muted); }
.fw-scroll-cue { color:var(--fw-fg); font-weight:600; }
.fw-scroll-groove { border-color:color-mix(in srgb,var(--fw-fg) 40%,transparent); }
.fw-scroll-groove::before { background:var(--fw-fg); }
.fw-page-meter { color:var(--fw-fg); }
.fw-volume-track { background:color-mix(in srgb,var(--fw-fg) 14%,transparent); }
.fw-volume-track i { background:var(--fw-fg); }
.fw-desk :focus-visible { outline-color:var(--fw-ring); }
.fw-book-rig:focus-visible { outline-color:color-mix(in srgb,var(--fw-fg) 30%,transparent); }
.fw-book-rig {
height:calc(var(--leaf-w) / 1.28);
transform:translate(-50%,-48%) perspective(2200px)
rotateX(calc(26deg - 12deg * var(--fw-open)))
rotateY(calc(-3deg + 3deg * var(--fw-open)))
rotateZ(calc(-9deg + 8deg * var(--fw-open)))
scale(calc(.66 + .34 * var(--fw-open)));
}
.fw-boards > span {
border-radius:2px 3px 3px 2px; background:#0b0b0c;
box-shadow:0 1px 0 #dedede, 0 2px 0 #a7a7a6, 0 3px 0 #151516,
0 5px 6px #000000d9, 10px 14px 30px #000000b3, 26px 30px 60px #00000080;
}
.fw-boards > span::after { height:3px; background:repeating-linear-gradient(178.8deg,#9b9b9a55 0 .6px,#ededeb66 1px 1.8px); }
.fw-leaf { background:var(--paper); }
.fw-leaf-l { border-radius:2px 0 0 2px; }
.fw-leaf-r { border-radius:0 2px 2px 0; }
.fw-leaf-l::after { background:linear-gradient(90deg,transparent 88%,#0000001f 97%,#00000052),
linear-gradient(118deg,#ffffff10,transparent 34%,transparent 70%,#ffffff08); }
.fw-leaf-r::after { background:linear-gradient(90deg,#00000052,#0000001a 3%,transparent 12%),
linear-gradient(118deg,#ffffff0c,transparent 40%,transparent 72%,#ffffff07); }
.fw-cover-face.fw-matte-board {
overflow:hidden; display:grid; place-content:center; justify-items:center; gap:2.2cqw;
background:
radial-gradient(ellipse 80% 70% at 42% 38%, #ffffff0a, transparent 70%),
linear-gradient(160deg,#141416,#0a0a0b 60%,#050506);
box-shadow:inset 0 0 0 1px #ffffff0d, inset -1px -2px 1px #00000099, inset 1.4cqw 0 1.2cqw -1cqw #ffffff0a;
color:#ecece9;
}
.fw-matte-board::after {
content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; opacity:.16;
background-image:url("https://cdn.21st.dev/assets/mirror/f2/f22ffec16ef12d4ed07b8a622467e1b830f3012b1ac4b5abb6e50a6aa3cc6719.png"); background-size:90px; mix-blend-mode:overlay;
}
.fw-cover-word { display:inline-flex; align-items:center; gap:.55em; font:700 3.4cqw/1 var(--fw-sans); letter-spacing:-.04em; }
.fw-cover-sub { font:500 1.35cqw/1 ui-monospace,"Cascadia Mono",Consolas,monospace; letter-spacing:.22em; text-transform:uppercase; color:#8e8f92; }
.fw-cover-inside.fw-endpaper { background:#161618; background-image:none; color:#4b4c50; box-shadow:inset -1.5cqw 0 2cqw #00000055, inset 0 0 0 1px #ffffff0a; }
.fw-sheet { background:#f3f3f1; color:#141416; font-family:var(--fw-sans); }
.fw-index, .fw-notes { background:linear-gradient(120deg,#f7f7f5,#e9e9e6); }
.fw-back { color:#f2f2f0; background:radial-gradient(ellipse at 30% 20%,#232326,#0d0d0f 70%); }
.fw-turn-print { background:var(--paper,#f3f3f1); }
.fw-turn-face { background:#dcdcd9; }
.fw-heading, .fw-contents-title, .fw-end-signature h2, .fw-front-caption h2,
.fw-subhead, .fw-library .fw-subhead, .fw-portal .fw-subhead, .fw-lens-readout,
.fw-page .fw-archive-statement, .fw-carousel-caption p, .fw-pass-dest, .fw-notes-details p,
.fw-site-detail h3, .fw-gpu .fw-gpu-title, .fw-page .fw-gpu-spec p {
font-family:var(--fw-sans); font-style:normal;
}
.fw-heading, .fw-contents-title, .fw-end-signature h2, .fw-front-caption h2, .fw-gpu .fw-gpu-title {
font-weight:750; letter-spacing:-.065em; line-height:.9;
font-size:min(var(--fw-head,12cqw),17cqh);
}
.fw-contents-title { --fw-head:12.6cqw; }
.fw-front-caption h2 { --fw-head:11cqw; }
.fw-end-signature h2 { --fw-head:8.4cqw; }
.fw-gpu .fw-gpu-title { --fw-head:9.4cqw; }
.fw-subhead, .fw-library .fw-subhead, .fw-portal .fw-subhead { font-weight:700; letter-spacing:-.06em; font-size:min(7.6cqw,11cqh); }
.fw-heading i, .fw-front-caption i, .fw-end-signature i, .fw-contents-title i { font-style:normal; font-weight:300; opacity:.62; }
.fw-page .fw-heading span, .fw-contents-title span, .fw-terrain .fw-heading span, .fw-gpu-title span { color:inherit; opacity:.4; }
.fw-lens-readout { font-weight:700; letter-spacing:-.06em; font-size:min(9cqw,13cqh); }
.fw-page .fw-archive-statement { font-weight:600; letter-spacing:-.04em; font-size:min(5cqw,7.4cqh); }
.fw-carousel-caption p { font-weight:650; letter-spacing:-.04em; }
.fw-pass-dest { font-weight:750; letter-spacing:-.06em; }
.fw-notes-details p { font-weight:500; letter-spacing:-.03em; font-size:min(4.6cqw,6.6cqh); }
.fw-site-detail h3 { font-weight:700; letter-spacing:-.06em; }
.fw-page .fw-gpu-spec p { font-weight:600; letter-spacing:-.035em; }
.fw-index-name { font-weight:700; }
.fw-index-list { top:34%; }
.fw-index-name { font-size:min(4cqw,5.6cqh); }
.fw-index-name small { color:#6f7074; font-size:min(2.2cqw,3.2cqh); }
.fw-mast { font:600 min(2cqw,2.9cqh)/1.2 var(--fw-sans); letter-spacing:.14em; text-transform:uppercase; }
.fw-edition-seal { background:repeating-linear-gradient(15deg,#e6e6e3 0 .6cqw,transparent .7cqw 1.5cqw); }
.fw-page button:focus-visible, .fw-carousel:focus-visible { outline-color:#5b6cff; }
.fw-turn { filter:var(--fw-turn-filter,none); }
.fw-turn-face::after { border-color:#ffffff40; box-shadow:inset 0 -1px 0 #3c3c3e, inset 0 1px 0 #ffffff55; }
@media (max-width:699px) {
.fw-desk { --leaf-w:min(88vw,calc((100svh - 150px)*.8),455px); }
.fw-book-rig { height:calc(var(--leaf-w) / .8); }
.fw-desk { --fw-left-wash:linear-gradient(180deg,#f2f1ede8,#f2f1edb8 34%,transparent 52%); }
.fw-desk[data-theme="dark"] { --fw-left-wash:linear-gradient(180deg,#030304d8,#03030488 38%,transparent 60%); }
.fw-intro { top:clamp(72px,11svh,120px); width:88%; transform:none; }
.fw-intro h1, .fw-intro .fw-intro-heading { font-size:clamp(34px,9.5vw,58px); }
.fw-book-rig { top:calc(68% - 18% * var(--fw-open));
transform:translate(-50%,-50%) perspective(1400px) rotateX(calc(18deg - 18deg * var(--fw-open))) rotateZ(calc(-8deg + 8deg * var(--fw-open))) scale(calc(.6 + .4 * var(--fw-open))); }
}
@media (max-width:699px) and (max-height:640px) {
.fw-intro-copy { display:none; }
.fw-book-rig { top:calc(72% - 22% * var(--fw-open)); }
}
@media (min-width:700px) and (max-height:570px) {
.fw-desk { --leaf-w:min(38vw,calc((100svh - 100px) * 1.28)); }
}
.fw-cover-word { color:#fff; }
.fw-end-signature h2 { color:#fff; }`;

// ---- art.ts ----
const ART: Record<string, string> = {
  "cloth.png": "https://cdn.21st.dev/assets/mirror/f2/f22ffec16ef12d4ed07b8a622467e1b830f3012b1ac4b5abb6e50a6aa3cc6719.png",
  "copper.webp": "https://cdn.21st.dev/assets/mirror/c3/c34662b4d3347133a868413e5850019ed64806e509e8123aa434d9595a75bfd4.webp",
  "desk.webp": "https://cdn.21st.dev/assets/mirror/f6/f6fb9eac765f6a8d4543f71fe4839de512bce0c5d6f5fe8d9257f92063ab4257.webp",
  "dune.webp": "https://cdn.21st.dev/assets/mirror/1f/1fcd5ad7238e380515ec8ec008d3514afe33d1295fe07627dde6eb75e95c731a.webp",
  "gpu/rtx-base.webp": "https://cdn.21st.dev/assets/mirror/a7/a7c4c5bafffe3f3301323c2c7964736ebdb41c34c6005c26c23d3e24030f7b83.webp",
  "gpu/rtx-board.webp": "https://cdn.21st.dev/assets/mirror/7d/7dd72af68270ae2cf2e63ca42e23a500e0b83a26fedc2b857e9362ceaf5f94a5.webp",
  "gpu/rtx-fins.webp": "https://cdn.21st.dev/assets/mirror/a5/a54037ccd7aa8b5c7026871e851f0e42ddc96e77a9d56431db4f68c92d59174f.webp",
  "gpu/rtx-hero.webp": "https://cdn.21st.dev/assets/mirror/56/56ce8990e66c7faa47c834fb29fddc7d5027a406193945770aa8a1be1dd26899.webp",
  "gpu/rtx-shroud.webp": "https://cdn.21st.dev/assets/mirror/15/1527501a920e18b53b93ba7917b43d688d692760419fe690c09b6f94f9d3332d.webp",
  "gpu/rtx-vapor.webp": "https://cdn.21st.dev/assets/mirror/68/68b61fd7e7ae52afa5cf5f8b4c1d84673a2428558f4f873d72c9d135a90366ba.webp",
  "keypad.webp": "https://cdn.21st.dev/assets/mirror/39/394eff1e59c2213b1bcc70292a3ce57fca53b18d262a33844afdcd41402405df.webp",
  "object-prism.webp": "https://cdn.21st.dev/assets/mirror/eb/eb78b87536a71cdc5d81d492f70792e091c5177a14028b13c9c50cc61a450151.webp",
  "object-receiver.webp": "https://cdn.21st.dev/assets/mirror/67/679e733be96314ec3da9b89767c8ba84059b739d52ecbe0e0d5ab6868a116072.webp",
  "object-spool.webp": "https://cdn.21st.dev/assets/mirror/5a/5a6fdb78a39e64ca533989f7e860def7b9dcd266e54f98d23660e3c1bbd0c6dc.webp",
  "optics.webp": "https://cdn.21st.dev/assets/mirror/86/86d3ddecc20137ca339f41b942a80a8f09956e586258bc4cbc67ce3d42d6fd07.webp",
  "terrain.webp": "https://cdn.21st.dev/assets/mirror/ab/abe9e1ba89fec16fb254d94812fb3bf3e3fcfeabaff2689935b021b886fd9c4d.webp"
};
const art = (path: string) => ART[path] ?? path;

// ---- content.tsx ----
/** One detail panel. Each page of the book opens one when the reader scrolls past its study. */
type PortfolioNote = {
  eyebrow: string;
  title: string;
  copy: string;
  /** Panel colour: paper, sand, optic, night, ice or moss. */
  theme?: "paper" | "sand" | "optic" | "night" | "ice" | "moss";
  /** Image URL, or a file name from the built-in art set. */
  image?: string;
  alt?: string;
  /** CSS object-position for the image crop. */
  position?: string;
  specs?: [string, string][];
};

type PortfolioContent = {
  /** Brand or company name: header, cover wordmark, contents page and sign-off. */
  brand: string;
  /** Name of the book: header, cover and page labels. */
  edition: string;
  /** Small label above the headline. */
  eyebrow: string;
  headline: string;
  /** Second, lighter line of the headline. */
  headlineAccent: string;
  intro: string;
  scrollHint: string;
  /** Shown in the reader bar while the book is closed. */
  year: string;
  /**
   * Detail panels in reading order, two per spread (left page, then right page), twelve in all.
   * Missing entries fall back to the built-in studies.
   */
  notes?: PortfolioNote[];
};

const DEFAULT_CONTENT: PortfolioContent = {
  brand: "DuoKarma",
  edition: "Engineering Folio",
  eyebrow: "Interactive portfolio",
  headline: "Selected",
  headlineAccent: "works.",
  intro: "Custom software, web platforms, mobile apps, and intelligent business systems.",
  scrollHint: "Scroll to open the book",
  year: "2026",
};

type PortfolioContentInput = { [K in keyof PortfolioContent]?: PortfolioContent[K] };

const ContentContext = createContext(DEFAULT_CONTENT);

function ContentProvider({ value, children }: { value: PortfolioContentInput; children: ReactNode }) {
  const merged: { [key: string]: unknown } = { ...DEFAULT_CONTENT };
  for (const [key, entry] of Object.entries(value)) if (entry !== undefined) merged[key] = entry;
  return <ContentContext.Provider value={merged as PortfolioContent}>{children}</ContentContext.Provider>;
}

function useContent() {
  return useContext(ContentContext);
}

// ---- useBookPath.ts ----
type Stop = { at: number; to: number };
type InputKind = "wheel" | "touch" | "keyboard";
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function useBookPath(
  desk: RefObject<HTMLElement | null>,
  single: boolean,
  reduced: boolean,
  count: number,
  embedded = false
) {
  const [stop, setStop] = useState<Stop>({ at: -1, to: -1 });
  const path = useRef({ at: -1, to: -1, target: 0, shown: 0 });
  const progress = useRef(0);
  const previousSingle = useRef(single);

  useEffect(() => {
    const stage = desk.current;
    if (!stage) return;
    const p = path.current;
    const last = count * (single ? 2 : 1) - 1;
    const resting = p.shown >= .5 ? p.to : p.at;
    const index = resting < 0 || single === previousSingle.current ? resting :
      single ? resting * 2 : Math.floor(resting / 2);
    previousSingle.current = single;
    Object.assign(p, { at: index, to: index, target: 0, shown: 0 });
    setStop({ at: index, to: index });
    let frame = 0, prevFrame = 0;
    let wheelTime = -Infinity, wheelSize = 0, wheelSign = 0, tail = 0;
    let wheelLeaf: HTMLElement | null = null;
    let nativeGesture = false;
    let boundary = 0, boundarySign = 0;
    let touch: { id: number; x: number; y: number; lastY: number; owner: "pending" | "page" | "book" | "other"; leaf: HTMLElement | null } | null = null;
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
          const destination = stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]") ||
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
      p.target = kind === "keyboard" || reduced
        ? (sign === direction ? 1 : 0)
        : clamp(p.target + delta * direction / distance);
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
    function isEmbeddedTurnReady(sign: number) {
      if (!embedded) return true;
      const rect = stage!.getBoundingClientRect();
      // Only hijack scroll once this section fills the viewport; otherwise let normal page scroll dock it first.
      if (p.at !== p.to || p.at >= 0) return true;
      if (sign > 0 && rect.top > 120) return false;
      if (sign < 0 && rect.bottom < window.innerHeight - 120) return false;
      return true;
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
      const now = performance.now(), sign = Math.sign(event.deltaY);
      if (p.at === p.to && (p.at + sign < -1 || p.at + sign > last) && !canScroll(leafOf(event.target), event.deltaY)) {
        return;
      }
      if (!isEmbeddedTurnReady(sign)) return;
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
        const sign = Math.sign(dy);
        const atBoundary = p.at === p.to && (p.at + sign < -1 || p.at + sign > last);
        if (atBoundary || !isEmbeddedTurnReady(sign)) {
          touch.owner = "other";
        } else {
          touch.owner = Math.abs(dx) > Math.abs(dy) ? "other" : p.at === p.to && canScroll(touch.leaf, dy) ? "page" : "book";
        }
      }
      if (touch.owner === "book") {
        const delta = touch.lastY - point.clientY;
        const sign = Math.sign(delta);
        if (p.at === p.to && (p.at + sign < -1 || p.at + sign > last)) {
          touch.lastY = point.clientY;
          return;
        }
        if (event.cancelable) event.preventDefault();
        if (sign !== tail) { tail = 0; move(delta, "touch", !!touch.leaf); }
      }
      touch.lastY = point.clientY;
    }
    function endTouch() { touch = null; }
    function pointerOver(event: PointerEvent) { pointedLeaf = leafOf(event.target); }
    function key(event: KeyboardEvent) {
      const target = event.target;
      if (embedded && !(target instanceof Node && stage!.contains(target))) return;
      if (!embedded && target !== document.body && !(target instanceof Node && stage!.contains(target))) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        (target instanceof Element && target.closest("input,textarea,select,summary,[contenteditable=true],[role=slider],[role=tab],[role=radio],[role=menuitem],[role=option],[role=checkbox]"))) return;
      const sign = ["ArrowDown","PageDown"].includes(event.key) ? 1 :
        ["ArrowUp","PageUp"].includes(event.key) ? -1 : event.key === " " ? (event.shiftKey ? -1 : 1) : 0;
      if (!sign || (event.key === " " && target instanceof Element && target.closest("button,a,[role=button]"))) return;
      const leaf = leafOf(target) || (pointedLeaf?.isConnected ? leafOf(pointedLeaf) : null) ||
        stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]");
      if (p.at === p.to && (p.at + sign < -1 || p.at + sign > last) && !canScroll(leaf, sign)) return;
      event.preventDefault();
      if (p.at === p.to && canScroll(leaf, sign)) {
        leaf!.scrollBy({ top: sign * (event.key.includes("Arrow") ? 54 : leaf!.clientHeight * .85), behavior: "instant" });
      } else if (!event.repeat || p.at !== p.to) move(sign * 500, "keyboard", !!leaf);
    }
    paint();
    stage.addEventListener("wheel", wheel, { passive: false, capture: true });
    stage.addEventListener("touchstart", touchStart, { passive: true, capture: true });
    stage.addEventListener("touchmove", touchMove, { passive: false, capture: true });
    stage.addEventListener("touchend", endTouch);
    stage.addEventListener("touchcancel", endTouch);
    stage.addEventListener("pointerover", pointerOver);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("wheel", wheel, true);
      stage.removeEventListener("touchstart", touchStart, true);
      stage.removeEventListener("touchmove", touchMove, true);
      stage.removeEventListener("touchend", endTouch);
      stage.removeEventListener("touchcancel", endTouch);
      stage.removeEventListener("pointerover", pointerOver);
      window.removeEventListener("keydown", key);
    };
  }, [desk, single, reduced, count, embedded]);
  return { ...stop, progress };
}

// ---- LeafTimeline.tsx ----
type ReadingState = { progress: number; offset: number; preview: number; hovered: boolean };
const initial: ReadingState = { progress: 0, offset: 0, preview: 0, hovered: false };
const Timeline = createContext({ ...initial, active: false });
const Bookmarks = createContext<Map<string, ReadingState> | null>(null);

function LeafBookmarks({ children }: { children: ReactNode }) {
  const marks = useRef(new Map<string, ReadingState>());
  return <Bookmarks.Provider value={marks.current}>{children}</Bookmarks.Provider>;
}

function useLeafTimeline() {
  return useContext(Timeline);
}

type LeafProps = {
  id: string;
  label: string;
  active: boolean;
  children: ReactNode;
  detail: ReactNode;
};

function LeafTimeline({ id, label, active, children, detail }: LeafProps) {
  const marks = useContext(Bookmarks);
  const viewport = useRef<HTMLDivElement>(null);
  const saved = marks?.get(id) ?? initial;
  const [position, setPosition] = useState(() => ({ progress: saved.progress, offset: saved.offset }));
  const [hovered, setHovered] = useState(false);
  const [preview, setPreview] = useState(0);
  const motion = useRef(0);
  const reading = active ? { ...position, hovered, preview } : saved;

  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node || !active) return;
    const progress = marks?.get(id)?.progress ?? 0;
    node.scrollTop = progress * (node.scrollHeight - node.clientHeight);
    setPosition({ progress, offset: node.scrollTop / Math.max(1, node.clientHeight) });
  }, [active, id, marks]);

  useLayoutEffect(() => {
    if (active) marks?.set(id, { ...position, hovered, preview });
  }, [active, marks, id, position, hovered, preview]);

  useEffect(() => {
    if (!active) { setHovered(false); setPreview(0); motion.current = 0; return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function animate() {
      cancelAnimationFrame(frame);
      const from = motion.current;
      const to = hovered && !reduced.matches ? 1 : 0;
      if (to === from) return;
      const started = performance.now();
      const duration = reduced.matches ? 0 : to > from ? 2200 : 520;
      function tick(now: number) {
        const t = duration ? Math.min(1, (now - started) / duration) : 1;
        motion.current = from + (to - from) * (t * t * (3 - 2 * t));
        setPreview(motion.current);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    animate();
    reduced.addEventListener("change", animate);
    return () => { cancelAnimationFrame(frame); reduced.removeEventListener("change", animate); };
  }, [active, hovered]);

  return <Timeline.Provider value={{ ...reading, active }}>
    <div className="fw-minisite" data-site={id} data-previewing={reading.hovered} data-frozen={!active}
      style={{ "--leaf-progress": reading.progress, "--leaf-offset": reading.offset, "--leaf-preview": reading.preview } as CSSProperties}>
      <div className="fw-leaf-viewport" ref={viewport} data-fw-scroll=""
        role="region" aria-label={label + ", scrollable page"} tabIndex={active ? 0 : -1}
        onPointerEnter={active ? event => { if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true); } : undefined}
        onPointerLeave={active ? () => setHovered(false) : undefined}
        onScroll={active ? event => {
          const node = event.currentTarget;
          const limit = node.scrollHeight - node.clientHeight;
          setPosition({
            progress: limit > 0 ? Math.max(0, Math.min(1, node.scrollTop / limit)) : 0,
            offset: node.scrollTop / Math.max(1, node.clientHeight),
          });
        } : undefined}>
        <div className="fw-leaf-runway">
          <div className="fw-leaf-scene">{children}</div>
        </div>
        {detail}
      </div>
      <div className="fw-leaf-gauge" aria-hidden="true"><i /></div>
    </div>
  </Timeline.Provider>;
}

// ---- PhotographicKeypad.tsx ----
const KEYPAD_KEYS = [
  "Wave", "Pulse", "Ramp",
  "Rise", "Noise", "Filter",
  "Back", "Stop", "Play",
  "Loop", "Shift", "Target"
];

type KeypadProps = {
  selected: number;
  onSelect: (index: number) => void;
  angled: boolean;
};

function PhotographicKeypad({ selected, onSelect, angled }: KeypadProps) {
  return (
    <div className="fw-k12-photo" data-angled={angled} role="group" aria-label="Signal pad">
      <div className="fw-k12-keys">
        {KEYPAD_KEYS.map((name, index) => (
          <button key={name} type="button" data-fw-control
            aria-label={name + " key"} aria-pressed={index === selected}
            onClick={() => onSelect(index)} />
        ))}
      </div>
    </div>
  );
}

// ---- GpuAssembly.tsx ----
const layers = [
  {name:"base", seat:"0%", squeeze:1, hide:false},
  {name:"vapor", seat:"19.1%", squeeze:.9, hide:true},
  {name:"board", seat:"38.3%", squeeze:.94, hide:true},
  {name:"fins", seat:"45.5%", squeeze:.8, hide:true},
  {name:"shroud", seat:"68.4%", squeeze:1, hide:false}
];

function GpuAssembly() {
  const {hovered} = useLeafTimeline();
  const [override, setOverride] = useState<boolean | null>(null);
  useEffect(() => { setOverride(null); }, [hovered]);
  const assembled = override ?? hovered;
  return <article className="fw-page fw-gpu" data-assembled={assembled}>
    <div className="fw-mast">System architecture</div>
    <h2 className="fw-gpu-title">Keyform<span>.</span></h2>
    <div className="fw-gpu-product" role="img" aria-label={assembled
      ? "Assembled dual-fan hardware module seated cleanly on its frame"
      : "Exploded hardware module layers showing thermal and board stackup"}>
      {layers.map(({name, seat, squeeze, hide}) =>
        <div key={name} className="fw-gpu-layer" data-part={name} data-hide={hide || undefined} style={{
          "--seat":seat, "--squeeze":squeeze
        } as CSSProperties}>
          <img src={art("gpu/rtx-"+name+".webp")} alt="" draggable={false}/>
        </div>)}
    </div>
    <div className="fw-gpu-foot">
      <div className="fw-gpu-spec">
        <span className="fw-gpu-part">{assembled ? "Assembled" : "Six layers"}</span>
        <p>{assembled ? "Engineered as one." : "System anatomy."}</p>
      </div>
      <button type="button" data-fw-control className="fw-gpu-switch" aria-pressed={assembled}
        onClick={() => setOverride(!assembled)}>{assembled ? "Explode view" : "Assemble"}</button>
    </div>
  </article>;
}

// ---- Spreads.tsx ----
const CHAPTERS = ["Contents", "Afterimage", "Keyform", "Index System", "Meridian", "Colophon"];
const disciplines = ["Web platforms & portals", "Desktop & terminal systems", "Mobile & PWA engineering", "CRM & automation", "Architecture notes"];

const initialSettings = { near: false, key: 1, front: false, object: 0, lifted: false, entered: false };
type Settings = typeof initialSettings;
const SettingsContext = createContext<{ values: Settings; update: Dispatch<SetStateAction<Settings>> } | null>(null);

function StudyStateProvider({ children }: { children: ReactNode }) {
  const [values, update] = useState(initialSettings);
  return <SettingsContext.Provider value={{ values, update }}><LeafBookmarks>{children}</LeafBookmarks></SettingsContext.Provider>;
}

function useStudySetting<K extends keyof Settings>(key: K): [Settings[K], (next: Settings[K]) => void] {
  const book = useContext(SettingsContext);
  const [local, setLocal] = useState(initialSettings[key]);
  return book ? [book.values[key], next => book.update(old => ({ ...old, [key]: next }))] : [local, setLocal];
}

type PageProps = {
  index: number;
  side: "left" | "right";
  active: boolean;
};

function Mast({ label }: { label: string }) {
  return <div className="fw-mast">{label}</div>;
}

function IndexPage() {
  const { brand } = useContent();
  return <div className="fw-page fw-index">
    <Mast label={brand} />
    <h2 className="fw-contents-title">Contents<span>.</span></h2>
    <ul className="fw-index-list">
      {CHAPTERS.slice(1).map((title, i) =>
        <li key={title}>
          <span className="fw-index-name">{title}<small>{disciplines[i]}</small></span>
        </li>)}
    </ul>
  </div>;
}

function Frontispiece() {
  return <div className="fw-page fw-front">
    <div className="fw-copper-photo" />
    <div className="fw-copper-glow" />
    <Mast label="Material study" />
    <div className="fw-front-caption"><h2>Copper<br /><i>in motion.</i></h2></div>
  </div>;
}

function OpticalField() {
  const { progress, preview } = useLeafTimeline();
  const sweep = Math.max(preview, Math.min(1, progress * 3));
  return <div className="fw-page fw-field" style={{ "--optic-sweep": sweep } as CSSProperties}>
    <div className="fw-field-prism" aria-hidden="true" />
    <div className="fw-spectrum" aria-hidden="true" />
    <Mast label="Interface systems" />
    <h2 className="fw-heading">After<i>image.</i></h2>
    <div className="fw-plate-caption"><p>Clarity, structured by craft.</p></div>
  </div>;
}

function Lens() {
  const [near, setNear] = useStudySetting("near");
  const { progress, preview } = useLeafTimeline();
  const sweep = Math.max(preview, Math.min(1, progress * 3));
  return <div className="fw-page fw-lens" data-near={near} style={{ "--optic-sweep": sweep } as CSSProperties}>
    <div className="fw-lens-image" />
    <div className="fw-reticle" aria-hidden="true"><i /><i /><i /><i /></div>
    <Mast label="Afterimage / Lens test" />
    <div className="fw-lens-readout" aria-hidden="true">{near ? "85" : "35"}<small> mm</small></div>
    <button type="button" data-fw-control aria-pressed={near} className="fw-action fw-lens-switch" onClick={() => setNear(!near)}>
      <span className="fw-focus-icon" aria-hidden="true" /> {near ? "Wide focus" : "Macro focus"}
    </button>
  </div>;
}

function Keypad() {
  const [key, setKey] = useStudySetting("key");
  const [angle, setAngle] = useStudySetting("front");
  const { progress, preview } = useLeafTimeline();
  const scene = progress > .01 ? Math.min(1, progress * 3.8) : preview;
  const push = Math.sin(scene * Math.PI);
  return <div className="fw-page fw-keypad" style={{ "--pad-push": push } as CSSProperties}>
    <Mast label="Keyform / Control surface" />
    <h2 className="fw-subhead" aria-label="Signal pad">
      <span>{scene > .30 && scene < .83 ? "Under pressure." : "Signal pad."}</span>
    </h2>
    <div className="fw-pad-stage fw-photo-stage">
      <PhotographicKeypad selected={key} onSelect={setKey} angled={angle || (scene > .12 && scene < .81)} />
    </div>
    <div className="fw-pad-controls"><span aria-live="polite">{KEYPAD_KEYS[key]}</span>
      <button type="button" data-fw-control className="fw-text-btn" aria-pressed={angle} onClick={() => setAngle(!angle)}>{angle ? "Front view" : "Angle view"}</button>
    </div>
  </div>;
}

const archiveStatement = "An archive feels lighter when every system has a place.".split(" ");
function Archive() {
  const { preview, progress } = useLeafTimeline();
  const completion = progress > .01 ? Math.min(1, progress * 3.5) : preview;
  return <div className="fw-page fw-archive" style={{ "--archive-phase": completion } as CSSProperties}>
    <div className="fw-archive-macro" />
    <Mast label="Product engineering" />
    <h2 className="fw-heading">Index<br/><i>System.</i></h2>
    <p className="fw-archive-statement">{archiveStatement.map((word, i) =>
      <span key={i} style={{ opacity: .48 + .52 * Math.min(1, Math.max(0, completion * 1.35 * archiveStatement.length - i)) }}>{word} </span>
    )}</p>
  </div>;
}

const objects = [
  { name: "Spool", type: "Precision hardware", art: "spool" },
  { name: "Receiver", type: "Connected telemetry", art: "receiver" },
  { name: "Prism", type: "Optical clarity", art: "prism" },
];
function ObjectLibrary() {
  const [selected, setSelected] = useStudySetting("object");
  const { preview, progress, hovered, active } = useLeafTimeline();
  const [manual, setManual] = useState(false);
  const down = useRef<{id:number; x:number; y:number} | null>(null);
  useEffect(() => { if (!hovered && active) setManual(false); }, [hovered, active]);
  const scene = progress > .01 ? Math.min(1, progress * 3.5) : preview;
  const frame = Math.min(2, Math.floor(scene * 3));
  const position = manual ? selected : (selected + frame) % objects.length;
  const item = objects[position];
  function increment(direction: number) {
    setManual(true); setSelected((position + direction + objects.length) % objects.length);
  }
  return <div className="fw-page fw-library" data-item={item.art}>
    <Mast label="Index / Object library" />
    <h2 className="fw-subhead">System components</h2>
    <div className="fw-carousel" data-fw-control data-fw-swipe-lock role="region" aria-label="Object carousel, swipe or use left and right keys" tabIndex={0}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.stopPropagation(); event.preventDefault(); increment(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onPointerDown={event => {
        if (event.button !== 0) return;
        down.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { down.current = null; }}
      onPointerUp={event => {
        const from = down.current; down.current = null;
        if (!from || from.id !== event.pointerId) return;
        const dx = event.clientX - from.x, dy = event.clientY - from.y;
        if (Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy)) increment(dx < 0 ? 1 : -1);
      }}>
      <div className="fw-object-track" style={{ transform: "translateX(" + (-position * 100) + "%)" }}>
        {objects.map(obj => <div className={"fw-object-slide fw-object-" + obj.art} key={obj.art}><img src={art("object-" + obj.art + ".webp")} alt={obj.name + " in " + obj.type.toLowerCase()} draggable={false}/></div>)}
      </div>
    </div>
    <div className="fw-carousel-caption" aria-live="polite"><p>{item.name}</p><small>{item.type}</small></div>
  </div>;
}

function Meridian() {
  const [lifted, setLifted] = useStudySetting("lifted");
  const { progress, preview, hovered } = useLeafTimeline();
  const depth = lifted ? 1 : Math.max(preview * .6, Math.min(1, progress * 3));
  return <div className="fw-page fw-terrain" data-lifted={lifted} data-discovered={hovered || progress > .04 || lifted}
    style={{ "--relief-depth": depth } as CSSProperties}>
    <div className="fw-terrain-bed" />
    <div className="fw-terrain-cuts" aria-hidden="true"><i/><i/><i/></div>
    <Mast label="Spatial workflows" />
    <h2 className="fw-heading">Meridian<span>.</span></h2>
    <div className="fw-terrain-foot"><span>Layered modules<br/>System strata</span>
      <button type="button" className="fw-action" data-fw-control aria-pressed={lifted} onClick={() => setLifted(!lifted)}>{lifted ? "Settle strata" : "Lift strata"}</button>
    </div>
  </div>;
}

function Portal() {
  const [pinned, setPinned] = useStudySetting("entered");
  const { preview, progress, hovered } = useLeafTimeline();
  const [holdAtDunes, setHoldAtDunes] = useState(false);
  useEffect(() => { if (!hovered) setHoldAtDunes(false); }, [hovered]);
  const sequence = progress > .01 ? Math.min(1, progress * 3.3) : preview;
  const entering = pinned ? 1 : holdAtDunes ? 0 : sequence;
  const entered = entering > .72;
  const toggle = () => {
    setPinned(!entered);
    setHoldAtDunes(entered);
  };
  return <div className="fw-page fw-portal" data-entered={entered} style={{ "--pass-zoom": entering } as CSSProperties}>
    <div className="fw-dune-image" />
    <button type="button" className="fw-portal-frame" aria-label="Enter the glass portal" data-fw-swipe-lock disabled={entered} onClick={toggle}><i/></button>
    <div className="fw-arrival-layer" aria-hidden={!entered}>
      <div className="fw-pass"><div className="fw-pass-cap">Automation <span>Live flow</span></div><div className="fw-pass-mountains"/>
        <div className="fw-pass-dest">Al Sayab</div></div>
    </div>
    <Mast label="Meridian / Passage" />
    <h2 className="fw-subhead">{entered ? "Concierge flow" : "Through the pass"}</h2>
    <button type="button" className="fw-portal-button" data-fw-control data-fw-swipe-lock aria-pressed={entered} onClick={toggle}>
      {entered ? "Return to overview" : "Open showcase"}
    </button>
  </div>;
}

function EditionNotes() {
  const { brand, edition } = useContent();
  return <div className="fw-page fw-notes">
    <Mast label="Edition notes" />
    <h2 className="fw-heading">Colophon<span>.</span></h2>
    <div className="fw-notes-details"><p>{edition} documents ten production platforms, custom business systems, and intelligent automation engineered by {brand}.</p>
      <dl><div><dt>Engineering</dt><dd>{brand}</dd></div><div><dt>Format</dt><dd>Interactive edition</dd></div></dl>
    </div>
  </div>;
}

function BackPage() {
  const { brand, edition } = useContent();
  return <div className="fw-page fw-back">
    <Mast label={edition} />
    <div className="fw-end-signature"><div className="fw-edition-seal" aria-hidden="true"/><h2>{brand}.</h2></div>
  </div>;
}

type FieldNote = {
  eyebrow: string; title: string; theme: string; copy: string;
  plate?: string; alt?: string; position?: string; specs: [string, string][];
};
const defaultNotes = (brand: string, edition: string): FieldNote[][] => [
  [
    { eyebrow:"Reader's guide", title:"Inside this volume.", theme:"paper", copy:"Each leaf holds its own study. Hover to see it move, or scroll the paper to follow it from first impression to detail.", specs:[["Navigation","Keep scrolling at the edge to turn"],["Touch","Swipe vertically over the page"]] },
    { eyebrow:"Material study", title:"A band of copper.", theme:"sand", copy:"Hammer marks break the highlights into tiny points. The overlapping ribbon casts its own dark interior.", plate:"copper.webp", alt:"Hammer marks and burnished edges of the copper ribbon", position:"47% 70%", specs:[["Finish","Hammered and burnished"],["Form","Continuous folded strip"]] },
  ], [
    { eyebrow:"Afterimage / Optical notes", title:"A little dispersion.", theme:"optic", copy:"A prism separates the wavelengths in white light. Its polished edges catch a sharper reflection than its broad faces.", plate:"object-prism.webp", alt:"Polished glass prism and the spectrum it casts", specs:[["Specimen","Optical glass"],["Study","Refraction"]] },
    { eyebrow:"Afterimage / Focus", title:"Inside the lens.", theme:"optic", copy:"A close crop reveals the concentric barrel and the violet reflections of the coated glass.", plate:"optics.webp", alt:"Close detail of the blue and violet lens coatings", position:"70% 65%", specs:[["Surface","Coated optical glass"],["Focus range","Wide to macro"]] },
  ], [
    { eyebrow:"Keyform / Construction", title:"Beneath the shroud.", theme:"night", copy:"The machined shell locates the cooling fans. Beneath it, heat-sink fins spread heat across a much larger metal surface.", plate:"gpu/rtx-hero.webp", alt:"Assembled graphics card with a machined shroud, resting on rippled graphite ridges", position:"56% 38%", specs:[["Outer shell","Machined aluminium"],["Cooling face","Dual fan assembly"]] },
    { eyebrow:"Keyform / Interface", title:"Twelve tactile keys.", theme:"night", copy:"The backlit surface maps a signal to each switch. A recessed frame keeps the control surface distinct from the surrounding enclosure.", plate:"keypad.webp", alt:"Macro detail of a tactile keypad", specs:[["Matrix","3 columns × 4 rows"],["Feedback","Selection light"]] },
  ], [
    { eyebrow:"Index System / Component index", title:"Systems, in order.", theme:"ice", copy:"Three distinct disciplines share a unified engineering architecture across client deployments.", plate:"object-receiver.webp", alt:"Brass receiver photographed in the object archive", specs:[["Inventory","Ten production systems"],["Method","Dedicated architecture"]] },
    { eyebrow:"Index System / Specimen notes", title:"Precision engineering.", theme:"ice", copy:"Tightly wound components reflect consistent build standards across web, mobile, and desktop software.", plate:"object-spool.webp", alt:"Fine ridges of the aluminium spool", specs:[["Discipline","Systems engineering"],["Company",brand]] },
  ], [
    { eyebrow:"Meridian / Relief notes", title:"Layered infrastructure.", theme:"moss", copy:"Every interface is supported by structured database schemas and role-based security boundaries.", plate:"terrain.webp", alt:"Basalt strata and moss viewed in close detail", position:"50% 76%", specs:[["Layer","User interface"],["Foundation","Relational persistence"]] },
    { eyebrow:"Meridian / Field record", title:"Production reach.", theme:"sand", copy:"Clean execution across client industries, delivered with predictable performance.", plate:"dune.webp", alt:"Light and shadow on the ridgeline of a sand dune", position:"60% 65%", specs:[["Edition",edition],["Year","2026"]] },
  ], [
    { eyebrow:"Production", title:"Built by DuoKarma.", theme:"paper", copy:"This " + edition + " documents production software built across web platforms, mobile apps, and internal business systems.", specs:[["Company",brand],["Edition","2026"]] },
    { eyebrow:"Endpaper", title:"End of volume.", theme:"night", copy:"Scroll back through the leaves to revisit the projects.", specs:[["Collection","Selected systems"],["Organization",brand]] },
  ],
];

const fromProps = (note: PortfolioNote): FieldNote => ({
  eyebrow: note.eyebrow, title: note.title, copy: note.copy, theme: note.theme ?? "paper",
  plate: note.image, alt: note.alt, position: note.position, specs: note.specs ?? [],
});

function ProjectDetail({ note }: { note: FieldNote }) {
  return <section className="fw-site-detail" data-theme={note.theme} aria-label={note.eyebrow}>
    <header>{note.eyebrow}</header>
    <h3>{note.title}</h3><p>{note.copy}</p>
    {note.plate && <figure><img src={art(note.plate)} alt={note.alt ?? ""} draggable={false} style={{objectPosition: note.position}}/></figure>}
    <dl>{note.specs.map(([label, value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </section>;
}

function PageContent({ index, side, active }: PageProps) {
  const left = side === "left";
  let page: ReactNode;
  switch(index) {
    case 0: page = left ? <IndexPage/> : <Frontispiece/>; break;
    case 1: page = left ? <OpticalField/> : <Lens/>; break;
    case 2: page = left ? <GpuAssembly/> : <Keypad/>; break;
    case 3: page = left ? <Archive/> : <ObjectLibrary/>; break;
    case 4: page = left ? <Meridian/> : <Portal/>; break;
    default: page = left ? <EditionNotes/> : <BackPage/>;
  }
  const id = index + "-" + side;
  const { brand, edition, notes } = useContent();
  const custom = notes?.[index * 2 + (left ? 0 : 1)];
  const note = custom ? fromProps(custom) : defaultNotes(brand, edition)[index][left ? 0 : 1];
  return <div className="fw-sheet" data-active={active} inert={!active} aria-hidden={!active}>
    <LeafTimeline id={id} label={CHAPTERS[index] + ", " + note.eyebrow} active={active} detail={<ProjectDetail note={note}/>}>
      {page}
    </LeafTimeline>
  </div>;
}

// ---- PageTurn.tsx ----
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
      result.push({ x: a.x + (b.x-a.x)*t, y: a.y + (b.y-a.y)*t });
    }
    if (db >= 0) result.push(b);
    a = b;
  }
  return result;
}

function shadowOutline(points: Point[]) {
  const sorted = points.sort((a,b) => a.x - b.x || a.y - b.y);
  const half = (input: Point[]) => {
    const line: Point[] = [];
    for (const p of input) {
      while (line.length >= 2) {
        const a = line[line.length - 2], b = line[line.length - 1];
        if ((b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x) > .01) break;
        line.pop();
      }
      line.push(p);
    }
    line.pop();
    return line;
  };
  return [...half(sorted), ...half(sorted.reverse())].map(p => p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ");
}

function PageTurn({ from, to, direction, progress, single }: PageTurnProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const rightPrint = direction === 1 ? from : to;
  const leftPrint = direction === 1 ? to : from;
  const print = (n: number, side: "left" | "right") => ({
    index: single ? Math.floor(n / 2) : n,
    side: single ? (n % 2 ? "right" as const : "left" as const) : side
  });

  useLayoutEffect(() => {
    const root = overlay.current;
    if (!root) return;
    const pieces = Array.from(root.querySelectorAll<HTMLElement>(".fw-turn-piece"));
    const shadows = Array.from(root.querySelectorAll<SVGPolygonElement>(".fw-turn-shadow polygon"));
    const stage = root.closest(".fw-desk");
    const blur = root.querySelector<SVGFEGaussianBlurElement>("#fw-turn-blur feGaussianBlur");
    let width = 0, height = 0, startS = 0, step = 1, lastPose = -1;
    let perimeter: Point[] = [];

    function paint() {
      if (progress.current === lastPose) return;
      const speed = lastPose < 0 ? 0 : Math.abs(progress.current - lastPose);
      const smear = Math.min(5, speed * width * .045);
      blur?.setAttribute("stdDeviation", smear.toFixed(2) + " " + (smear * .12).toFixed(2));
      root!.style.setProperty("--fw-turn-filter", smear > .25 ? "url(#fw-turn-blur)" : "none");
      lastPose = progress.current;
      const t = direction === 1 ? lastPose : 1 - lastPose;
      const lift = Math.sin(Math.PI*t);
      const hinge = Math.PI*t - .86*lift;
      const hingeCos = Math.cos(hinge), hingeSin = Math.sin(hinge);
      const radius = width * (.215 + .06*(1-lift));
      const onset = -height/2*ny + width*(.075 + .46*(1-t)**2);
      const endAngle = Math.min(2.72*lift, Math.PI-hinge);
      const angleAt = (s: number) => Math.min(endAngle, Math.max(0, (s-onset)/radius));
      function crossSection(s: number) {
        if (s <= onset) return { u:s, z:0 };
        const a = angleAt(s);
        const free = Math.max(0, s-onset-radius*a);
        return { u:onset+radius*Math.sin(a)+free*Math.cos(a), z:radius*(1-Math.cos(a))+free*Math.sin(a) };
      }
      function place(p: Point, u: number, z: number): SpatialPoint {
        const axis = -ny*p.x + nx*(p.y-height/2);
        const x = nx*u - ny*axis;
        return { x:x*hingeCos-z*hingeSin, y:ny*u+nx*axis+height/2, z:x*hingeSin+z*hingeCos };
      }
      const projectShadow = (p: Point) => {
        const s = crossSection(dot(p,height));
        const q = place(p,s.u,s.z);
        return { x:q.x+(single?0:width)+q.z*.92, y:q.y+q.z*.46 };
      };
      const shadow = shadowOutline(perimeter.map(projectShadow));
      for (const layer of shadows) layer.setAttribute("points", shadow);
      root!.style.setProperty("--fw-shadow-alpha", String(Math.pow(lift,.78)));
      root!.style.setProperty("--fw-penumbra", (3+lift*width*.017).toFixed(1)+"px");
      for (const [i, piece] of pieces.entries()) {
        const s0 = startS + i*step;
        const a = crossSection(s0), b = crossSection(s0+step);
        const du = (b.u-a.u)/step, dz = (b.z-a.z)/step;
        const origin = {x:0,y:0};
        const along = dot(origin,height)-s0;
        const o = place(origin, a.u + along*du, a.z + along*dz);
        const xx = nx*nx*du+ny*ny, xy = nx*ny*(du-1), yy = ny*ny*du+nx*nx;
        const ax = xx*hingeCos-nx*dz*hingeSin, ay = xy, az = xx*hingeSin+nx*dz*hingeCos;
        const bx = xy*hingeCos-ny*dz*hingeSin, by = yy, bz = xy*hingeSin+ny*dz*hingeCos;
        const normal = [ay*bz-az*by, az*bx-ax*bz, ax*by-ay*bx];
        piece.style.transform = "matrix3d("+[ax,ay,az,0,bx,by,bz,0,...normal,0,o.x,o.y,o.z,1].map(n=>n.toFixed(5)).join(",")+")";
        for (const [edge,s] of [["start",s0],["end",s0+step]] as const) {
          const a = angleAt(s);
          const normalAngle = hinge + a;
          const glint = Math.exp(-((normalAngle-1.60)**2)/.16);
          const shade = Math.sin(normalAngle*.80);
          piece.style.setProperty("--fw-light-"+edge, (lift*(.01+.17*glint)).toFixed(3));
          piece.style.setProperty("--fw-shade-"+edge, (lift*(.07+.34*shade)).toFixed(3));
        }
      }
    }

    function resize() {
      width = root!.clientWidth / (single ? 1 : 2);
      height = root!.clientHeight;
      if (!width || !height) return;
      root!.style.setProperty("--fw-leaf-width", width+"px");
      const corners = [{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
      startS = Math.min(...corners.map(p=>dot(p,height)));
      step = (Math.max(...corners.map(p=>dot(p,height)))-startS)/pieces.length;
      perimeter = corners;
      for (const [i,piece] of pieces.entries()) {
        const a = startS + i*step, b = a+step;
        const points = clip(clip(corners,a-.7,1,height),b+.7,-1,height);
        const poly = (back:boolean) => "polygon("+points.map(p=> (back?width-p.x:p.x).toFixed(2)+"px "+p.y.toFixed(2)+"px").join(",")+")";
        piece.style.setProperty("--fw-cut-front",poly(false));
        piece.style.setProperty("--fw-cut-back",poly(true));
        piece.style.setProperty("--fw-start", (100*i/pieces.length)+"%");
        piece.style.setProperty("--fw-end", (100*(i+1)/pieces.length)+"%");
        perimeter = perimeter.concat(points);
      }
      lastPose = -1;
      paint();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    stage?.addEventListener("fw-sheet-pose",paint);
    return () => { stage?.removeEventListener("fw-sheet-pose",paint); observer.disconnect(); };
  }, [from,to,direction,progress,single]);

  return <div className="fw-turn" ref={overlay} data-single={single} aria-hidden="true" inert>
    <svg className="fw-turn-shadow" aria-hidden="true">
      <defs><filter id="fw-turn-blur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="0 0"/></filter></defs>
      <polygon className="fw-turn-shadow-soft"/><polygon className="fw-turn-shadow-core"/>
    </svg>
    {bands.map(i => <div className="fw-turn-piece" key={i}>
      <div className="fw-turn-face fw-turn-face-front"><div className="fw-turn-print"><PageContent {...print(rightPrint,"right")} active={false}/></div></div>
      <div className="fw-turn-face fw-turn-face-back"><div className="fw-turn-print"><PageContent {...print(leftPrint,"left")} active={false}/></div></div>
    </div>)}
  </div>;
}

// ---- Cover.tsx ----
function BrandMark() {
  return <span className="fw-mark" aria-hidden="true"><i/><i/><i/></span>;
}

function Cover({ closed }: { closed: boolean }) {
  const { brand, edition } = useContent();
  return (
    <div className="fw-frontboard" aria-hidden={!closed}>
      <div className="fw-cover-face fw-matte-board" role="img" aria-label={edition + ". A thin matte black cover with a white " + brand + " wordmark."}>
        <span className="fw-cover-word">{brand}</span>
        <span className="fw-cover-sub">{edition} · Selected works</span>
      </div>
      <div className="fw-cover-inside fw-endpaper" aria-hidden="true"><BrandMark /></div>
    </div>
  );
}

// ---- main.tsx ----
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
  /** "system" follows a `.dark` class on any ancestor (the shadcn convention). */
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
  const { brand, edition, eyebrow, headline, headlineAccent, intro, scrollHint, year } = useContent();
  const internalDesk = useRef<HTMLElement>(null);
  const desk = externalRef ?? internalDesk;
  const single = useMedia("(max-width: 699px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const { at, to, progress } = useBookPath(desk, single, reduced, CHAPTERS.length, embedded);
  const traveling = at !== to;
  const closed = at < 0 && !traveling;
  const bookOpen = at >= 0 && to >= 0;
  const curling = bookOpen && traveling;
  const forward = to > at;
  const chapterOf = (n: number) => single ? Math.floor(Math.max(0, n) / 2) : Math.max(0, n);
  const bounds = (side: "left" | "right") => {
    if (!curling) return Math.max(0, at, to);
    if (single) return forward ? to : at;
    return side === "left" ? Math.min(at, to) : Math.max(at, to);
  };
  const chapter = chapterOf(at);
  const visibleSide = single ? bounds("left") % 2 : 0;
  const count = CHAPTERS.length * (single ? 2 : 1);
  const phase = closed ? "closed" : bookOpen ? "open" : "cover-turn";
  const last = !traveling && at === count - 1;

  useEffect(() => {
    onBookStateChange?.({ bookOpen, chapter, at });
  }, [bookOpen, chapter, at, onBookStateChange]);

  const TitleTag = embedded ? "h2" : "h1";

  return <section
    ref={desk}
    id={sectionId}
    tabIndex={sectionId ? -1 : undefined}
    className={"fw-desk" + (className ? " " + className : "")}
    data-theme={theme}
    data-phase={phase}
    data-side={visibleSide}
    aria-label={edition + " interactive portfolio"}
  >
    <div className="fw-scenery" aria-hidden="true"/>
    {!hideHeader && (
      <header className="fw-desk-header">
        <span className="fw-brand">{brand}</span>
        <span className="fw-edition-head">{edition}</span>
      </header>
    )}
    <div className="fw-intro" aria-hidden={!closed}>
      <p className="fw-label"><i/> {eyebrow}</p>
      <TitleTag className="fw-intro-heading" aria-label={headline + " " + headlineAccent}>
        {headline}<br/><em>{headlineAccent}</em>
      </TitleTag>
      <p className="fw-intro-copy">{intro}</p>
      <p className="fw-scroll-cue"><span className="fw-scroll-groove" aria-hidden="true"/>{scrollHint}</p>
    </div>
    <p id="fw-instructions" className="fw-sr">Scroll over a page to explore it. At the end, scroll again to turn the sheet. Scroll over the desk to turn directly. Use Page Down and Page Up on the keyboard.</p>
    <div className="fw-book-rig" role="region" tabIndex={0} aria-describedby="fw-instructions"
      aria-label={closed ? edition + ", closed hardcover" : edition + ", " + CHAPTERS[chapter]}>
      <div className="fw-boards" aria-hidden="true"><span/><span/></div>
      <div className="fw-spread">
        {(["left","right"] as const).map((side,i) => {
          const n = chapterOf(bounds(side));
          const active = !closed && !traveling && (!single || visibleSide === i);
          return <div key={side} className={"fw-leaf fw-leaf-" + (i ? "r" : "l")} inert={!active} aria-hidden={!active}>
            <PageContent key={n} index={n} side={side} active={active}/>
          </div>;
        })}
        {curling && !reduced && <PageTurn key={at + "/" + to} from={at} to={to} direction={forward ? 1 : -1} progress={progress} single={single}/>}
      </div>
      <Cover closed={closed}/>
    </div>
    <footer className="fw-readerbar">
      <div className="fw-reading-cue">{closed ? "Portfolio edition" : last ? "Scroll down to continue" : single ? "Scroll to explore and turn" : "Hover to animate · Scroll to explore and turn"}</div>
      <div className="fw-page-meter" aria-live="polite" aria-atomic="true"><b>{at < 0 ? year : CHAPTERS[chapter]}</b></div>
      <div className="fw-volume-track" aria-hidden="true"><i/></div>
    </footer>
  </section>;
}

/** Scroll-driven portfolio book. All copy is optional; omitted fields use the built-in DuoKarma edition. */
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
      <StudyStateProvider>
        <App
          theme={theme}
          className={className}
          sectionId={sectionId}
          externalRef={sectionRef}
          hideHeader={hideHeader}
          embedded={embedded}
          onBookStateChange={onBookStateChange}
        />
      </StudyStateProvider>
    </ContentProvider>
  );
}

/**
 * Scroll-driven portfolio book. Every content prop is optional; omitted fields use the built-in
 * DuoKarma edition. `theme="system"` follows a `.dark` class on any ancestor.
 */
export function ScrollableHeroPortfolio(props: ScrollableHeroPortfolioProps) {
  return <>
    <style>{STYLES}</style>
    <Portfolio {...props}/>
  </>;
}

export type { ScrollableHeroPortfolioProps, PortfolioContent, PortfolioNote };
export default ScrollableHeroPortfolio;
