import * as THREE from 'three';
import { type FolioProject, folioLabels } from './folioData';
import * as TX from './folioTextures';

const W = 3.5;
const H = 4.74;
const TH = 0.42;
const BT = 0.072;
const G = 0.0065;
const COLS = 44;
const PI = Math.PI;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (t: number) => t * t * (3 - 2 * t);

export interface FolioOptions {
  projects: FolioProject[];
  variant?: TX.LeatherVariant;
  sound?: boolean;
  onChange?: (index: number, label: string) => void;
}

export interface FolioController {
  next(): void;
  prev(): void;
  goTo(i: number): void;
  setSound(on: boolean): void;
  setVariant(v: TX.LeatherVariant): void;
  dispose(): void;
  readonly labels: string[];
}

interface Leaf {
  g: THREE.Group;
  k: number;
  rigid: boolean;
  geo: THREE.BufferGeometry;
  u: number;
  t: number;
  e: number;
  w: number;
  h: number;
  init?: boolean;
  ch?: boolean;
}

function makeSound() {
  let ctx: AudioContext | null = null;
  const play = (kind: 'page' | 'cover') => {
    try {
      ctx ??= new AudioContext();
      if (ctx.state === 'suspended') void ctx.resume();
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * 0.46);
      const buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = kind === 'cover' ? 'lowpass' : 'bandpass';
      f.Q.value = 0.72;
      f.frequency.setValueAtTime(kind === 'cover' ? 280 : 1380, ctx.currentTime);
      if (kind === 'page') {
        f.frequency.exponentialRampToValueAtTime(3400, ctx.currentTime + 0.42);
      }
      const g = ctx.createGain();
      g.gain.setValueAtTime(kind === 'cover' ? 0.36 : 0.11, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.46);
      src.connect(f);
      f.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch {
      /* audio blocked by browser policy */
    }
  };
  return {
    play,
    close: () => {
      if (ctx && ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    },
  };
}

export function createFolio(host: HTMLElement, opt: FolioOptions): FolioController {
  const P = opt.projects;
  const N = P.length + 1; // Cover (leaf 0) + P.length interior leaves
  const labels = folioLabels(P);

  let currentVariant: TX.LeatherVariant = opt.variant ?? 'black';
  let soundOn = opt.sound ?? false;
  let disposed = false;
  let ready = false;
  let visible = true;
  let s = 0;
  let mx = 0;
  let my = 0;
  let raf = 0;
  let pendingTimers: number[] = [];

  const audio = makeSound();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const leaves: Leaf[] = [];
  const defs: { c: HTMLCanvasElement; draw: (c: CanvasRenderingContext2D) => void; t: THREE.CanvasTexture }[] = [];
  const disposables: { dispose(): void }[] = [];

  const ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.18;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFShadowMap; // Modern Three.js shadow map (zero deprecation warnings)

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0806);
  scene.fog = new THREE.Fog(0x0a0806, 17, 34);

  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 65);
  const aniso = ren.capabilities.getMaxAnisotropy();
  const book = new THREE.Group();
  scene.add(book);

  let blk: THREE.Mesh[] = [];
  let spine: THREE.Mesh | null = null;
  let spineRibs: THREE.Group | null = null;
  let sheen: THREE.Mesh | null = null;
  let coverMat: THREE.MeshStandardMaterial | null = null;
  let leatherMat: THREE.MeshStandardMaterial | null = null;
  let activeCoverMaps: ReturnType<typeof TX.buildCoverMaps> | null = null;
  let activeLeatherTile: ReturnType<typeof TX.buildLeatherTile> | null = null;

  function rs() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    ren.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }

  function pageGeo(w: number, h: number) {
    const g = new THREE.BufferGeometry();
    const n = COLS + 1;
    const pos = new Float32Array(n * 6);
    const uv = new Float32Array(n * 4);
    const idx: number[] = [];
    for (let j = 0; j < n; j++) {
      for (let r = 0; r < 2; r++) {
        const i = j * 2 + r;
        pos.set([(j / COLS) * w, 0, r ? h / 2 : -h / 2], i * 3);
        uv.set([j / COLS, r ? 0 : 1], i * 2);
      }
      if (j < COLS) {
        const a = j * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    disposables.push(g);
    return g;
  }

  function page(draw: (c: CanvasRenderingContext2D) => void, back: boolean) {
    const c = TX.makeCanvas(TX.PW, TX.PH);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = aniso;
    t.colorSpace = THREE.SRGBColorSpace;
    if (back) {
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.x = -1;
      t.offset.x = 1;
    }
    defs.push({ c, draw, t });
    disposables.push(t);
    const m = new THREE.MeshStandardMaterial({
      map: t,
      roughness: 0.9,
      metalness: 0,
      envMapIntensity: 0.3,
      side: back ? THREE.BackSide : THREE.FrontSide,
    });
    disposables.push(m);
    return m;
  }

  const rebuildPagesAndCover = () => {
    defs.forEach((d) => {
      d.draw(d.c.getContext('2d')!);
      d.t.needsUpdate = true;
    });
    if (coverMat && activeCoverMaps) {
      const next = TX.buildCoverMaps(currentVariant, aniso, P.length);
      activeCoverMaps.map.dispose();
      activeCoverMaps.bump.dispose();
      activeCoverMaps.met.dispose();
      activeCoverMaps.rough.dispose();
      activeCoverMaps = next;
      coverMat.map = next.map;
      coverMat.bumpMap = next.bump;
      coverMat.metalnessMap = next.met;
      coverMat.roughnessMap = next.rough;
      coverMat.needsUpdate = true;
    }
    if (sheen) {
      sheen.scale.x = ((TX.epi.ruleW / TX.PW) * (W - 0.03)) / 1.18;
      sheen.position.set(
        (TX.epi.centerX / TX.PW) * (W - 0.03),
        BT + 0.008,
        (TX.epi.ruleY / TX.PH - 0.5) * (H - 0.06)
      );
    }
  };

  function applyVariant(variant: TX.LeatherVariant) {
    currentVariant = variant;
    if (!coverMat || !leatherMat) return;
    const cm = TX.buildCoverMaps(variant, aniso, P.length);
    const lt = TX.buildLeatherTile(variant, aniso);

    if (activeCoverMaps) {
      activeCoverMaps.map.dispose();
      activeCoverMaps.bump.dispose();
      activeCoverMaps.met.dispose();
      activeCoverMaps.rough.dispose();
    }
    if (activeLeatherTile) {
      activeLeatherTile.map.dispose();
      activeLeatherTile.bump.dispose();
    }

    activeCoverMaps = cm;
    activeLeatherTile = lt;

    coverMat.map = cm.map;
    coverMat.bumpMap = cm.bump;
    coverMat.metalnessMap = cm.met;
    coverMat.roughnessMap = cm.rough;
    coverMat.needsUpdate = true;

    leatherMat.map = lt.map;
    leatherMat.bumpMap = lt.bump;
    leatherMat.needsUpdate = true;
  }

  function bend(L: Leaf) {
    const e = L.e;
    const th = PI * e;
    const k = (2 * e - 1) * Math.sin(th) * 1.25;
    const ds = L.w / COLS;
    const p = L.geo.attributes.position as THREE.BufferAttribute;
    let x = 0;
    let y = 0;
    for (let j = 0; j <= COLS; j++) {
      if (j > 0) {
        const a = clamp(th + k * (j / COLS), 0, PI);
        x += Math.cos(a) * ds;
        y += Math.sin(a) * ds;
      }
      p.setXYZ(j * 2, x, y, -L.h / 2);
      p.setXYZ(j * 2 + 1, x, y, L.h / 2);
    }
    p.needsUpdate = true;
    L.geo.computeVertexNormals();
  }

  async function init() {
    await TX.loadFonts();
    if (disposed) return;

    // Warm studio environment reflections (for embossed gold foil & gilded page block)
    const pm = new THREE.PMREMGenerator(ren);
    const es = new THREE.Scene();
    es.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(20, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x16110b, side: THREE.BackSide })
      )
    );
    (
      [
        [-6, 8, 4, 7, 5, 0xffe6c0, 5.2],
        [7, 6, -3, 4, 3, 0xfff2de, 3.2],
        [0, 9, -8, 10, 2, 0xffffff, 2.2],
        [0, 5, 9, 8, 3, 0xffd9a0, 1.4],
      ] as number[][]
    ).forEach((a) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(a[3], a[4]),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(a[5]).multiplyScalar(a[6]),
          side: THREE.DoubleSide,
        })
      );
      m.position.set(a[0], a[1], a[2]);
      m.lookAt(0, 0, 0);
      es.add(m);
    });
    const envRT = pm.fromScene(es, 0.03);
    scene.environment = envRT.texture;
    disposables.push(envRT);
    pm.dispose();

    // Physically calibrated lighting + grazing rim light to pop pebbled leather & gold foil
    const sp = new THREE.SpotLight(0xffe6c2, 1.65 * PI, 0, 0.65, 0.85, 0);
    sp.position.set(-5.2, 10.5, 6.2);
    sp.castShadow = true;
    sp.shadow.mapSize.set(2048, 2048);
    sp.shadow.bias = -0.0004;
    sp.shadow.normalBias = 0.028;
    sp.shadow.camera.near = 4;
    sp.shadow.camera.far = 28;
    scene.add(sp, sp.target);

    const rim = new THREE.DirectionalLight(0xffd79e, 0.42 * PI);
    rim.position.set(7.5, 4.2, -5.0);
    scene.add(rim);

    scene.add(new THREE.HemisphereLight(0x76634c, 0x0b0a08, 0.55 * PI));

    // Walnut studio desk
    const deskTex = TX.buildDeskTexture(aniso);
    const deskGeo = new THREE.PlaneGeometry(60, 60);
    const deskMat = new THREE.MeshStandardMaterial({
      map: deskTex,
      roughness: 0.58,
      metalness: 0.05,
      envMapIntensity: 0.42,
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -PI / 2;
    desk.position.y = -0.003;
    desk.receiveShadow = true;
    scene.add(desk);
    disposables.push(deskTex, deskGeo, deskMat);

    // Materials
    activeCoverMaps = TX.buildCoverMaps(currentVariant, aniso, P.length);
    activeLeatherTile = TX.buildLeatherTile(currentVariant, aniso);
    const edgeTex = TX.buildEdgeTexture(aniso);

    coverMat = new THREE.MeshStandardMaterial({
      map: activeCoverMaps.map,
      bumpMap: activeCoverMaps.bump,
      bumpScale: 1.65,
      metalnessMap: activeCoverMaps.met,
      metalness: 1,
      roughnessMap: activeCoverMaps.rough,
      roughness: 1,
      envMapIntensity: 1.25,
    });
    leatherMat = new THREE.MeshStandardMaterial({
      map: activeLeatherTile.map,
      bumpMap: activeLeatherTile.bump,
      bumpScale: 1.05,
      roughness: 0.58,
      envMapIntensity: 0.72,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      metalness: 0.86,
      roughness: 0.3,
      envMapIntensity: 1.05,
    });
    const goldBandMat = new THREE.MeshStandardMaterial({
      color: 0xc9a45c,
      metalness: 0.9,
      roughness: 0.28,
      envMapIntensity: 1.1,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0x7a1c22,
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    disposables.push(coverMat, leatherMat, edgeMat, edgeTex, goldBandMat, ribbonMat);

    const drawL = (i: number) => (c: CanvasRenderingContext2D) => TX.drawLeftPage(c, P[i], i, P.length);
    const drawR = (i: number) => (c: CanvasRenderingContext2D) => TX.drawRightPage(c, P[i], i, P.length);

    function addLeaf(
      k: number,
      fd: ((c: CanvasRenderingContext2D) => void) | null,
      bd: (c: CanvasRenderingContext2D) => void
    ) {
      const g = new THREE.Group();
      book.add(g);
      const rigid = k === 0;
      const w = rigid ? W + 0.06 : W - 0.03;
      const h = rigid ? H + 0.09 : H - 0.06;
      const geo = pageGeo(w, h);
      const fm = new THREE.Mesh(geo, rigid ? coverMat! : page(fd!, false));
      const bm = new THREE.Mesh(geo, page(bd, true));
      [fm, bm].forEach((m) => {
        m.frustumCulled = false;
        m.receiveShadow = true;
        m.castShadow = true;
        g.add(m);
      });

      if (rigid) {
        const bxGeo = new THREE.BoxGeometry(w, BT - 0.004, h);
        const bx = new THREE.Mesh(bxGeo, leatherMat!);
        bx.position.x = w / 2 - 0.02;
        bx.castShadow = true;
        bx.receiveShadow = true;
        g.add(bx);
        disposables.push(bxGeo);
        fm.position.set(-0.02, BT / 2, 0);
        bm.position.set(-0.02, -BT / 2, 0);
        fm.castShadow = false;
      }
      leaves.push({ g, k, rigid, geo, u: 0, t: 0, e: 0, w, h });
    }

    // Dynamic leaf stack for ALL projects (N = P.length + 1)
    addLeaf(0, null, drawL(0));
    for (let k = 1; k < P.length; k++) {
      addLeaf(k, drawR(k - 1), drawL(k));
    }
    addLeaf(P.length, drawR(P.length - 1), (c) => TX.drawEndpaper(c, P.length));

    // Epilogue board + animated gold shimmer rule
    const emGeo = new THREE.PlaneGeometry(W - 0.03, H - 0.06);
    const em = new THREE.Mesh(emGeo, page(TX.drawEpilogue, false));
    em.rotation.x = -PI / 2;
    em.position.set((W - 0.03) / 2, BT + 0.001, 0);
    em.receiveShadow = true;
    book.add(em);

    const bbGeo = new THREE.BoxGeometry(W + 0.06, BT, H + 0.09);
    const bb = new THREE.Mesh(bbGeo, leatherMat);
    bb.position.set((W + 0.06) / 2 - 0.02, BT / 2, 0);
    bb.castShadow = true;
    bb.receiveShadow = true;
    book.add(bb);

    const sheenGeo = new THREE.PlaneGeometry(1.18, 0.055);
    const sheenMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 } },
      vertexShader:
        'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 vUv;uniform float uT;void main(){float c=fract(uT*.24)*1.6-.3;float b=exp(-pow((vUv.x-c)*7.,2.));float e=sin(3.14159*vUv.x);float v=1.-abs(vUv.y-.5)*2.;gl_FragColor=vec4(vec3(1.,.93,.7)*b*e*v*1.35,b*e*v);}',
    });
    sheen = new THREE.Mesh(sheenGeo, sheenMat);
    sheen.rotation.x = -PI / 2;
    book.add(sheen);
    disposables.push(emGeo, bbGeo, sheenGeo, sheenMat);

    // Gilded page blocks
    blk = [1, -1].map((sd) => {
      const geo = new THREE.BoxGeometry(1, 1, 1);
      const m = new THREE.Mesh(geo, edgeMat);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.s = sd;
      book.add(m);
      disposables.push(geo);
      return m;
    });

    // Leather spine + 4 raised gold-trimmed binding ribs
    const spineGeo = new THREE.BoxGeometry(0.08, 1, H + 0.09);
    spine = new THREE.Mesh(spineGeo, leatherMat);
    spine.position.x = -0.05;
    spine.castShadow = true;
    book.add(spine);

    spineRibs = new THREE.Group();
    [-1.48, -0.5, 0.5, 1.48].forEach((rz) => {
      const ribGeo = new THREE.BoxGeometry(0.095, 1, 0.075);
      const rib = new THREE.Mesh(ribGeo, goldBandMat);
      rib.position.set(-0.052, 0, rz);
      spineRibs!.add(rib);
      disposables.push(ribGeo);
    });
    book.add(spineRibs);
    disposables.push(spineGeo);

    // Classic crimson silk bookmark ribbon emerging cleanly from the lower edge
    const ribGeo = new THREE.PlaneGeometry(0.11, 0.85, 1, 8);
    const ribPos = ribGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < ribPos.count; i++) {
      const vy = ribPos.getY(i);
      const t = (0.425 - vy) / 0.85;
      ribPos.setZ(i, Math.sin(t * PI) * 0.04);
    }
    ribGeo.computeVertexNormals();
    const bookmark = new THREE.Mesh(ribGeo, ribbonMat);
    bookmark.rotation.x = -PI / 2;
    bookmark.position.set(0.06, BT + 0.008, H * 0.5 + 0.24);
    book.add(bookmark);
    disposables.push(ribGeo);

    TX.loadShots(P, rebuildPagesAndCover);
    rebuildPagesAndCover();

    host.appendChild(ren.domElement);
    rs();
    ready = true;
    opt.onChange?.(s, labels[s]);
  }

  function step(d: number) {
    if (!ready) return;
    const i = d > 0 ? s : s - 1;
    if (i < 0 || i >= N) return;
    leaves[i].t = d > 0 ? 1 : 0;
    s += d;
    if (soundOn) audio.play(i === 0 ? 'cover' : 'page');
    opt.onChange?.(s, labels[s]);
  }

  function go(target: number) {
    const clampedTarget = clamp(target, 0, N);
    if (clampedTarget === s) return;
    pendingTimers.forEach((id) => window.clearTimeout(id));
    pendingTimers = [];
    const d = clampedTarget > s ? 1 : -1;
    const n = Math.abs(clampedTarget - s);
    for (let j = 0; j < n; j++) {
      const tid = window.setTimeout(() => step(d), j * 140);
      pendingTimers.push(tid);
    }
  }

  let last = performance.now();
  let cx = 0;
  let cy = 0;

  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!ready || !visible) return;

    const speed = reduce ? 1 / 0.24 : 1 / 1.4;
    let p = 0;
    leaves.forEach((l) => {
      const o = l.u;
      l.u += clamp(l.t - l.u, -dt * speed, dt * speed);
      l.e = sm(l.u);
      p += l.e;
      l.ch = o !== l.u || !l.init;
    });

    const hR = (TH * (N - p)) / N;
    const hL = (TH * p) / N;
    leaves.forEach((l) => {
      const e = l.e;
      let yr: number;
      let yl: number;
      if (l.k === 0) {
        yr = BT + hR + N * G + BT / 2 + 0.012;
        yl = BT / 2;
        l.g.rotation.z = PI * e;
      } else {
        yr = BT + hR + (N - l.k) * G;
        yl = BT + hL + l.k * G + 0.01;
        if (l.ch) {
          bend(l);
          l.init = true;
        }
      }
      l.g.position.y = yr + (yl - yr) * e;
    });

    blk.forEach((m) => {
      const h = m.userData.s > 0 ? hR : hL;
      m.visible = h > 0.003;
      m.scale.set(W - 0.03, Math.max(h, 0.001), H - 0.06);
      m.position.set((m.userData.s * (W - 0.03)) / 2, BT + h / 2, 0);
    });

    const q = sm(clamp(p * 2));
    const full = BT * 2 + TH + N * G + 0.04;
    const top = full + (BT + 0.02 - full) * q;
    if (spine) {
      spine.visible = q < 0.98;
      spine.scale.y = top;
      spine.position.y = top / 2;
    }
    if (spineRibs) {
      spineRibs.visible = q < 0.98;
      spineRibs.scale.y = top;
      spineRibs.position.y = top / 2;
    }

    if (sheen) {
      (sheen.material as THREE.ShaderMaterial).uniforms.uT.value = now / 1000;
    }

    const e0 = leaves[0].e;
    book.position.x = -(W * 0.5) * (1 - e0);

    // Responsive framing: portrait mobile fits whole book cleanly; desktop opens wide
    const portrait = cam.aspect < 0.92;
    const t = Math.tan((17 * PI) / 180);
    const halfW = portrait ? 2.48 + 1.75 * e0 : 4.22;
    const el = ((portrait ? 64 : 56) * PI) / 180;
    const D = Math.max(halfW / (t * cam.aspect), 2.55 / t) * (portrait ? 1 : 0.72 + 0.28 * e0);
    cx += (mx * 0.85 - cx) * 0.05;
    cy += (my * 0.45 - cy) * 0.05;
    cam.position.set(cx, D * Math.sin(el) - cy * 0.55, D * Math.cos(el) + cy);
    cam.lookAt(0, 0.08, 0.28);

    ren.render(scene, cam);
  }

  let dragStartX: number | null = null;
  const onPointerDown = (e: PointerEvent) => {
    dragStartX = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = null;
    if (Math.abs(dx) > 42) {
      step(dx < 0 ? 1 : -1);
      return;
    }
    const r = host.getBoundingClientRect();
    step(s > 0 && e.clientX - r.left < r.width / 2 ? -1 : 1);
  };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    my = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
  };
  const onKey = (e: KeyboardEvent) => {
    if (!visible) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape' && s > 0) go(0);
  };

  host.addEventListener('pointerdown', onPointerDown);
  host.addEventListener('pointerup', onPointerUp);
  host.addEventListener('pointermove', onMove);
  window.addEventListener('keydown', onKey);

  const ro = new ResizeObserver(rs);
  ro.observe(host);
  const io = new IntersectionObserver(
    ([en]) => {
      visible = en.isIntersecting;
    },
    { threshold: 0.05 }
  );
  io.observe(host);

  void init();
  raf = requestAnimationFrame(loop);

  return {
    labels,
    next: () => step(1),
    prev: () => step(-1),
    goTo: go,
    setSound: (on) => {
      soundOn = on;
    },
    setVariant: applyVariant,
    dispose() {
      disposed = true;
      pendingTimers.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      if (activeCoverMaps) {
        activeCoverMaps.map.dispose();
        activeCoverMaps.bump.dispose();
        activeCoverMaps.met.dispose();
        activeCoverMaps.rough.dispose();
      }
      if (activeLeatherTile) {
        activeLeatherTile.map.dispose();
        activeLeatherTile.bump.dispose();
      }
      disposables.forEach((d) => d.dispose());
      audio.close();
      ren.dispose();
      ren.domElement.remove();
    },
  };
}
