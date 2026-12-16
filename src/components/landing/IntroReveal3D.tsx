import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface IntroReveal3DProps {
  onComplete: () => void;
}

// Convert measured coordinates from the 520x520 DuoKarma emblem (centered at 273.5, 272) into Three.js world space
const CX = 273.5;
const CY = 272.0;
const SCALE = 1 / 128;

function wx(px: number): number {
  return (px - CX) * SCALE;
}

function wy(py: number): number {
  return -(py - CY) * SCALE;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function rangeProgress(elapsed: number, start: number, end: number): number {
  return clamp01((elapsed - start) / (end - start));
}

/**
 * Generates high-resolution anisotropic brushed-bronze bump & roughness maps
 * purely procedurally in memory.
 */
function createBrushedBronzeMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  rCtx.fillStyle = 'rgb(76, 76, 76)';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  rCtx.save();
  bCtx.save();
  rCtx.translate(size / 2, size / 2);
  bCtx.translate(size / 2, size / 2);
  rCtx.rotate(-0.42);
  bCtx.rotate(-0.42);

  for (let i = 0; i < 1400; i++) {
    const x = (rand() - 0.5) * size * 1.5;
    const y = (rand() - 0.5) * size * 1.5;
    const len = 40 + rand() * 170;
    const alpha = 0.035 + rand() * 0.08;
    const vR = Math.round(58 + rand() * 42);
    const vB = Math.round(102 + rand() * 52);

    rCtx.strokeStyle = `rgba(${vR}, ${vR}, ${vR}, ${alpha})`;
    rCtx.lineWidth = 0.6 + rand() * 0.9;
    rCtx.beginPath();
    rCtx.moveTo(x - len * 0.5, y);
    rCtx.lineTo(x + len * 0.5, y);
    rCtx.stroke();

    bCtx.strokeStyle = `rgba(${vB}, ${vB}, ${vB}, ${alpha * 0.85})`;
    bCtx.lineWidth = 0.5 + rand() * 0.8;
    bCtx.beginPath();
    bCtx.moveTo(x - len * 0.5, y);
    bCtx.lineTo(x + len * 0.5, y);
    bCtx.stroke();
  }
  rCtx.restore();
  bCtx.restore();

  const cx = size * 0.58;
  const cy = size * 0.52;
  for (let i = 0; i < 180; i++) {
    const radius = 20 + rand() * (size * 0.85);
    const startA = rand() * Math.PI * 2;
    const span = 0.25 + rand() * 1.1;
    const alpha = 0.025 + rand() * 0.05;
    const v = Math.round(110 + rand() * 38);

    bCtx.strokeStyle = `rgba(${v}, ${v}, ${v}, ${alpha})`;
    bCtx.lineWidth = 0.6;
    bCtx.beginPath();
    bCtx.arc(cx, cy, radius, startA, startA + span);
    bCtx.stroke();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(0.38, 0.38);
  roughnessMap.offset.set(0.5, 0.5);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(0.38, 0.38);
  bumpMap.offset.set(0.5, 0.5);

  return { roughnessMap, bumpMap };
}

/**
 * Generates a smoothly curved 3D metallic surface mesh for macro studio titanium waves.
 */
function createSculptedTitaniumShell(
  width: number,
  height: number,
  segX: number,
  segY: number,
  zDisplacement: (x: number, y: number) => number
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, zDisplacement(x, y));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a fine linear brushed black-titanium micro-texture for background shells.
 */
function createBrushedTitaniumMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  rCtx.fillStyle = 'rgb(88, 88, 88)';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  let seed = 7919;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 30 + rand() * 140;
    const alpha = 0.04 + rand() * 0.09;
    const vr = Math.round(55 + rand() * 65);
    const vb = Math.round(105 + rand() * 48);

    rCtx.strokeStyle = `rgba(${vr}, ${vr}, ${vr}, ${alpha})`;
    rCtx.lineWidth = 0.7;
    rCtx.beginPath();
    rCtx.moveTo(x - len * 0.5, y);
    rCtx.lineTo(x + len * 0.5, y);
    rCtx.stroke();

    bCtx.strokeStyle = `rgba(${vb}, ${vb}, ${vb}, ${alpha * 0.85})`;
    bCtx.lineWidth = 0.6;
    bCtx.beginPath();
    bCtx.moveTo(x - len * 0.5, y);
    bCtx.lineTo(x + len * 0.5, y);
    bCtx.stroke();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { roughnessMap, bumpMap };
}

/**
 * Exact 3D geometry of the two interwoven geometric ribbon forms reconstructed
 * directly from D:\duo-karma54\public\duokarma-emblem.png:
 * - Ribbon A (Left): Left structural arch + upper/lower curves & cross-bars (`dShape`).
 * - Ribbon B (Right): Interweaving curved right ribbon (`kUpperShape` + `kLowerShape`).
 */
function buildMonogramShapes(): {
  dShape: THREE.Shape;
  kUpperShape: THREE.Shape;
  kLowerShape: THREE.Shape;
} {
  // ── Ribbon A: Left Geometric Arch & Cross-Arms ──
  const d = new THREE.Shape();
  const cxD = wx(210);
  const cy0 = wy(272);
  const rOut = 152 * SCALE;
  const rIn = 112 * SCALE;

  d.moveTo(wx(94), wy(120));
  d.lineTo(cxD, wy(120));
  d.absarc(cxD, cy0, rOut, degToRad(90), degToRad(16.5), true);
  d.lineTo(cxD + rIn * Math.cos(degToRad(0.5)), cy0 + rIn * Math.sin(degToRad(0.5)));
  d.absarc(cxD, cy0, rIn, degToRad(0.5), degToRad(90), false);
  d.lineTo(wx(134), wy(160));
  d.lineTo(wx(134), wy(172));
  d.lineTo(wx(168), wy(172));
  d.lineTo(wx(220), wy(234));
  d.lineTo(wx(192), wy(258));
  d.lineTo(wx(134), wy(189));
  d.lineTo(wx(134), wy(349));
  d.lineTo(wx(266), wy(193));
  d.lineTo(wx(294), wy(217));
  d.lineTo(wx(164), wy(372));
  d.lineTo(wx(134), wy(372));
  d.lineTo(wx(134), wy(384));
  d.lineTo(cxD, wy(384));
  d.absarc(cxD, cy0, rIn, degToRad(-90), degToRad(-49.0), false);
  d.lineTo(cxD + rOut * Math.cos(degToRad(-47.0)), cy0 + rOut * Math.sin(degToRad(-47.0)));
  d.absarc(cxD, cy0, rOut, degToRad(-47.0), degToRad(-90), true);
  d.lineTo(wx(94), wy(424));
  d.closePath();

  // ── Ribbon B (Upper Weave): Passes behind Ribbon A upper arch ──
  const kUpper = new THREE.Shape();
  const cxK = wx(396);
  kUpper.moveTo(wx(453), wy(120));
  kUpper.lineTo(cxK, wy(120));
  kUpper.absarc(cxK, cy0, rOut, degToRad(90), degToRad(125.5), false);
  kUpper.lineTo(cxK + rIn * Math.cos(degToRad(123.5)), cy0 + rIn * Math.sin(degToRad(123.5)));
  kUpper.absarc(cxK, cy0, rIn, degToRad(123.5), degToRad(90), true);
  kUpper.lineTo(wx(414), wy(160));
  kUpper.lineTo(wx(414), wy(166));
  kUpper.quadraticCurveTo(wx(402), wy(188), wx(382), wy(212));
  kUpper.lineTo(wx(301), wy(320));
  kUpper.lineTo(wx(328), wy(347));
  kUpper.lineTo(wx(408), wy(254));
  kUpper.quadraticCurveTo(wx(453), wy(200), wx(453), wy(152));
  kUpper.closePath();

  // ── Ribbon B (Lower Weave): Sweeps in front of Ribbon A lower arch & Ribbon B upper arm ──
  const kLower = new THREE.Shape();
  kLower.moveTo(wx(258), wy(280));
  kLower.lineTo(wx(230), wy(304));
  kLower.bezierCurveTo(wx(275), wy(378), wx(332), wy(422), wx(398), wy(424));
  kLower.lineTo(wx(453), wy(424));
  kLower.lineTo(wx(453), wy(392));
  kLower.quadraticCurveTo(wx(446), wy(324), wx(398), wy(280));
  kLower.lineTo(wx(372), wy(304));
  kLower.quadraticCurveTo(wx(404), wy(346), wx(414), wy(384));
  kLower.lineTo(wx(394), wy(384));
  kLower.bezierCurveTo(wx(344), wy(382), wx(298), wy(342), wx(258), wy(280));
  kLower.closePath();

  return {
    dShape: d,
    kUpperShape: kUpper,
    kLowerShape: kLower,
  };
}

function MonogramStage({ onReady }: { onReady: () => void }) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const dRef = useRef<THREE.Mesh>(null);
  const kGroupRef = useRef<THREE.Group>(null);
  const kUpperRef = useRef<THREE.Mesh>(null);
  const kLowerRef = useRef<THREE.Mesh>(null);
  const shellMidRef = useRef<THREE.Mesh>(null);
  const shellFrontRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const leftCatchRef = useRef<THREE.PointLight>(null);
  const rightCatchRef = useRef<THREE.PointLight>(null);
  const titaniumSweepRef = useRef<THREE.PointLight>(null);
  const titaniumCoolRef = useRef<THREE.PointLight>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const startTimeRef = useRef<number | null>(null);
  const readySignaledRef = useRef(false);

  const validateMode = useMemo(
    () =>
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('validate')
        : null,
    []
  );

  const {
    dGeo,
    kUpperGeo,
    kLowerGeo,
    shellRearGeo,
    shellMidGeo,
    shellFrontGeo,
    material,
    titaniumRearMat,
    titaniumMidMat,
    titaniumFrontMat,
  } = useMemo(() => {
    const { dShape, kUpperShape, kLowerShape } = buildMonogramShapes();

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.145,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.015,
      bevelOffset: 0,
      bevelSegments: 4,
      curveSegments: 32,
    };

    const gD = new THREE.ExtrudeGeometry(dShape, extrudeSettings);
    const gKU = new THREE.ExtrudeGeometry(kUpperShape, extrudeSettings);
    const gKL = new THREE.ExtrudeGeometry(kLowerShape, extrudeSettings);

    const zShift = -(extrudeSettings.depth! / 2);
    gD.translate(0, 0, zShift);
    gKU.translate(0, 0, zShift);
    gKL.translate(0, 0, zShift);

    gD.computeVertexNormals();
    gKU.computeVertexNormals();
    gKL.computeVertexNormals();

    // Three layered C-infinity sculpted black-titanium & liquid-bronze curved automotive surfaces
    // Aligned along local Y rows so specular curves render razor-smooth with zero diagonal aliasing.
    const gShellRear = createSculptedTitaniumShell(
      56,
      40,
      28,
      20,
      (x, y) => 0.008 * x * x + 0.007 * y * y - Math.cos(x * 0.14) * 0.2
    );
    const gShellMid = createSculptedTitaniumShell(
      54,
      36,
      56,
      44,
      (x, y) => 0.24 * Math.cos(x * 0.14) - 1.85 * (0.5 + 0.5 * Math.tanh((-y - 0.55) * 0.42))
    );
    const gShellFront = createSculptedTitaniumShell(
      54,
      36,
      56,
      44,
      (x, y) => 0.24 * Math.sin(x * 0.15) - 1.95 * (0.5 + 0.5 * Math.tanh((y - 0.75) * 0.42))
    );

    const { roughnessMap, bumpMap } = createBrushedBronzeMaps();
    const { roughnessMap: tiRough, bumpMap: tiBump } = createBrushedTitaniumMaps();

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B8894F'),
      metalness: 0.93,
      roughness: 0.3,
      roughnessMap,
      bumpMap,
      bumpScale: 0.007,
      anisotropy: 0.65,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.14,
      clearcoatRoughness: 0.26,
      envMapIntensity: 1.85,
    });

    const tiRear = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0B1018'),
      metalness: 0.78,
      roughness: 0.64,
      roughnessMap: tiRough,
      bumpMap: tiBump,
      bumpScale: 0.0035,
      anisotropy: 0.68,
      clearcoat: 0,
      envMapIntensity: 0.14,
    });

    const tiMid = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#181E2A'),
      metalness: 0.8,
      roughness: 0.62,
      roughnessMap: tiRough,
      bumpMap: tiBump,
      bumpScale: 0.0035,
      anisotropy: 0.72,
      anisotropyRotation: 0.36,
      clearcoat: 0,
      envMapIntensity: 0.15,
    });

    const tiFront = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#131924'),
      metalness: 0.82,
      roughness: 0.58,
      roughnessMap: tiRough,
      bumpMap: tiBump,
      bumpScale: 0.0035,
      anisotropy: 0.74,
      anisotropyRotation: -0.34,
      clearcoat: 0,
      envMapIntensity: 0.15,
    });

    return {
      dGeo: gD,
      kUpperGeo: gKU,
      kLowerGeo: gKL,
      shellRearGeo: gShellRear,
      shellMidGeo: gShellMid,
      shellFrontGeo: gShellFront,
      material: mat,
      titaniumRearMat: tiRear,
      titaniumMidMat: tiMid,
      titaniumFrontMat: tiFront,
    };
  }, []);

  useEffect(() => {
    return () => {
      dGeo.dispose();
      kUpperGeo.dispose();
      kLowerGeo.dispose();
      shellRearGeo.dispose();
      shellMidGeo.dispose();
      shellFrontGeo.dispose();
      material.roughnessMap?.dispose();
      material.bumpMap?.dispose();
      material.dispose();
      titaniumRearMat.roughnessMap?.dispose();
      titaniumRearMat.bumpMap?.dispose();
      titaniumRearMat.dispose();
      titaniumMidMat.dispose();
      titaniumFrontMat.dispose();
    };
  }, [
    dGeo,
    kUpperGeo,
    kLowerGeo,
    shellRearGeo,
    shellMidGeo,
    shellFrontGeo,
    material,
    titaniumRearMat,
    titaniumMidMat,
    titaniumFrontMat,
  ]);

  useFrame((state) => {
    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      onReady();
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.getElapsedTime();
    }

    const elapsed = state.clock.getElapsedTime() - startTimeRef.current;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const isPortrait = aspect < 1;

    // ── Scene 1: Awakening (0.0s -> 0.72s) golden studio illumination swells up from midnight shadow ──
    const awaken = validateMode ? 1 : easeOutCubic(rangeProgress(elapsed, 0.0, 0.72));
    const lightFade = 0.22 + 0.78 * awaken;
    if (keyLightRef.current) keyLightRef.current.intensity = 2.15 * lightFade;
    if (rimLightRef.current) rimLightRef.current.intensity = 1.85 * lightFade;
    if (leftCatchRef.current) leftCatchRef.current.intensity = 2.0 * lightFade;
    if (rightCatchRef.current) rightCatchRef.current.intensity = 1.65 * lightFade;

    // Liquid bronze & cool-graphite softbox reflections gliding across rear titanium shells
    if (titaniumSweepRef.current) {
      const tiSweep = validateMode ? 0.45 : rangeProgress(elapsed, 0.0, 4.0);
      titaniumSweepRef.current.position.set(
        THREE.MathUtils.lerp(-6.2, 6.2, tiSweep),
        THREE.MathUtils.lerp(2.6, -1.6, tiSweep),
        0.65
      );
      titaniumSweepRef.current.intensity = (validateMode ? 1 : 0.45 + 0.55 * awaken) * 4.4;
    }

    if (titaniumCoolRef.current) {
      const tiCool = validateMode ? 0.45 : rangeProgress(elapsed, 0.0, 4.0);
      titaniumCoolRef.current.position.set(
        THREE.MathUtils.lerp(5.8, -5.2, tiCool),
        THREE.MathUtils.lerp(-2.4, 1.4, tiCool),
        0.4
      );
      titaniumCoolRef.current.intensity = (validateMode ? 1 : 0.5 + 0.5 * awaken) * 2.8;
    }

    if (shellMidRef.current) {
      shellMidRef.current.position.x = validateMode ? 0 : Math.sin(elapsed * 0.42) * 0.14;
      shellMidRef.current.rotation.y = validateMode ? 0 : Math.sin(elapsed * 0.25) * 0.012;
    }
    if (shellFrontRef.current) {
      shellFrontRef.current.position.x = validateMode ? 0 : -Math.sin(elapsed * 0.38) * 0.16;
      shellFrontRef.current.rotation.y = validateMode ? 0 : -Math.cos(elapsed * 0.24) * 0.012;
    }

    // ── Scene 2 & 3: Orbital choreography (0.18s -> 2.32s) ──
    const pOrb =
      validateMode === 'assembled'
        ? 1
        : validateMode === 'ribbonA' || validateMode === 'ribbonB'
          ? 0
          : easeInOutQuart(rangeProgress(elapsed, 0.18, 2.32));
    const orbArc = validateMode ? 0 : Math.sin(pOrb * Math.PI);
    const orbitSpreadX = isPortrait ? 1.48 : 1.92;

    // Ribbon A (Left) sweeps along upper-forward elliptical orbit into center
    if (dRef.current) {
      dRef.current.visible = validateMode !== 'ribbonB';
      dRef.current.position.set(
        validateMode === 'ribbonA' ? 0.35 : THREE.MathUtils.lerp(-orbitSpreadX, 0, pOrb),
        orbArc * (isPortrait ? 0.36 : 0.46),
        orbArc * 0.68
      );
      dRef.current.rotation.set(
        validateMode ? 0 : -orbArc * 0.22,
        validateMode ? 0 : THREE.MathUtils.lerp(0.55, 0, pOrb),
        validateMode ? 0 : THREE.MathUtils.lerp(-0.14, 0, pOrb)
      );
    }

    // Ribbon B (Right) counters along lower-rear mirrored orbital arc without colliding
    if (kGroupRef.current) {
      kGroupRef.current.visible = validateMode !== 'ribbonA';
      kGroupRef.current.position.set(
        validateMode === 'ribbonB' ? -0.55 : THREE.MathUtils.lerp(orbitSpreadX, 0, pOrb),
        -orbArc * (isPortrait ? 0.34 : 0.42),
        -orbArc * 0.56
      );
      kGroupRef.current.rotation.set(
        validateMode ? 0 : orbArc * 0.24,
        validateMode ? 0 : THREE.MathUtils.lerp(-0.58, 0, pOrb),
        validateMode ? 0 : THREE.MathUtils.lerp(0.16, 0, pOrb)
      );
    }

    // Scene 4: Over-under Z weave locks accurately right before magnetic snap
    const pWeave =
      validateMode === 'assembled'
        ? 1
        : validateMode
          ? 0
          : easeInOutQuart(rangeProgress(elapsed, 0.65, 2.28));
    const weaveArc = validateMode ? 0 : Math.sin(pWeave * Math.PI);
    if (kUpperRef.current) {
      kUpperRef.current.position.set(0, 0, THREE.MathUtils.lerp(0, -0.05, pWeave) - weaveArc * 0.24);
    }
    if (kLowerRef.current) {
      kLowerRef.current.position.set(0, 0, THREE.MathUtils.lerp(0, 0.05, pWeave) + weaveArc * 0.26);
    }

    // Magnetic snap harmonic impulse (2.22s -> 2.58s) + subtle settle micro-pivot
    const pSnap = validateMode ? 0 : rangeProgress(elapsed, 2.22, 2.58);
    const snapPulse = Math.sin(pSnap * Math.PI) * 0.026;
    const pHold = validateMode ? 0 : rangeProgress(elapsed, 2.35, 3.95);
    const pHeroFrame = validateMode ? 1 : easeOutQuint(rangeProgress(elapsed, 0.1, 2.45));
    if (rootGroupRef.current) {
      rootGroupRef.current.position.y = validateMode ? 0.15 : THREE.MathUtils.lerp(0.18, 0.38, pHeroFrame);
      rootGroupRef.current.rotation.y = validateMode ? 0 : THREE.MathUtils.lerp(0.08, 0.0, pHeroFrame) - pHold * 0.03;
      rootGroupRef.current.rotation.x = validateMode ? 0 : THREE.MathUtils.lerp(0.04, 0.0, pHeroFrame);
      const scale = 1 + snapPulse;
      rootGroupRef.current.scale.set(scale, scale, scale);
    }

    // Cinematic orbital camera sweep into symmetrical portrait framing (full headroom on mobile)
    const responsiveZScale = isPortrait ? Math.min(2.35, 1.08 / aspect) : 1;
    const pCam = validateMode ? 1 : easeInOutQuart(rangeProgress(elapsed, 0.0, 2.45));
    const camSettle = validateMode ? 0 : rangeProgress(elapsed, 2.45, 3.95);
    const baseZ = THREE.MathUtils.lerp(9.6, 7.15, pCam) + camSettle * 0.12;
    const camZ = baseZ * responsiveZScale;
    state.camera.position.set(
      validateMode ? 0 : THREE.MathUtils.lerp(isPortrait ? -0.3 : -0.82, 0, pCam),
      validateMode ? 0 : THREE.MathUtils.lerp(0.32, 0.0, pCam),
      camZ
    );
    state.camera.lookAt(0, isPortrait ? -0.1 : 0.02, 0);

    // ── Scene 5: Golden Brand Sweep across assembled bevels (2.38s -> 3.48s) ──
    if (sweepLightRef.current) {
      const sweep = rangeProgress(elapsed, 2.38, 3.48);
      const sweepCurve = easeInOutQuart(sweep);
      sweepLightRef.current.position.set(
        THREE.MathUtils.lerp(-4.5, 4.5, sweepCurve),
        THREE.MathUtils.lerp(1.8, -0.6, sweepCurve),
        2.9
      );
      const envelope = Math.sin(sweep * Math.PI);
      sweepLightRef.current.intensity = envelope * 9.5;
    }
  });

  return (
    <>
      {/* Lightweight Studio HDR Lightformers (sculptural champagne & deep bronze reflections) */}
      <Environment resolution={128} frames={1}>
        <group>
          {/* Soft frontal warm diffuser preserving midtone metallic sheen */}
          <Lightformer
            form="circle"
            intensity={0.95}
            color="#F2DFBE"
            position={[0.2, 0.8, 7.8]}
            rotation={[0, Math.PI, 0]}
            scale={[7.5, 7.5, 1]}
          />
          {/* Primary left champagne-gold softbox catching D spine & upper chamfer */}
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFF0D2"
            position={[-4.8, 3.6, 5.0]}
            rotation={[0.3, -2.25, 0]}
            scale={[6.5, 6.5, 1]}
          />
          {/* Overhead specular crown strip */}
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#FFE8C2"
            position={[0, 7.2, -0.5]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[11, 1.4, 1]}
          />
          {/* Right warm-bronze diagonal reflection strip (illuminates K outer sweep cleanly) */}
          <Lightformer
            form="rect"
            intensity={2.45}
            color="#F0CFA0"
            position={[5.6, 1.4, 4.4]}
            rotation={[0.15, 2.15, 0]}
            scale={[5.5, 6.0, 1]}
          />
          {/* Crisp rear warm-gold rim edge light */}
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#E5B976"
            position={[0, 1.6, -6.2]}
            rotation={[0, 0, 0]}
            scale={[12, 1.8, 1]}
          />
        </group>
      </Environment>

      {/* Sculpted Reference Lighting: Left Spine Champagne Hot-spot, Key Shadow, Rim & Deep Midnight Fill */}
      <ambientLight intensity={0.14} color="#8BA4C7" />
      <hemisphereLight args={['#2E405E', '#1C130C', 0.52]} />
      <directionalLight
        ref={keyLightRef}
        castShadow
        position={[-3.4, 4.6, 4.2]}
        intensity={2.25}
        color="#FFF0D4"
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
        shadow-camera-near={1}
        shadow-camera-far={15}
        shadow-bias={-0.0002}
        shadow-radius={3}
      />
      <directionalLight position={[4.8, -1.4, 2.8]} intensity={0.9} color="#7697C2" />
      <directionalLight ref={rimLightRef} position={[0.2, 2.2, -4.0]} intensity={1.85} color="#E6BD7D" />
      {/* Focused warm gold catchlights grazing both Ribbon A (left) and Ribbon B (right) */}
      <pointLight ref={leftCatchRef} position={[-1.6, 0.25, 2.3]} intensity={2.0} distance={6.5} decay={1.8} color="#FFE5B8" />
      <pointLight ref={rightCatchRef} position={[2.45, 0.35, 2.8]} intensity={1.65} distance={7.5} decay={1.65} color="#FFE5B8" />
      <pointLight ref={titaniumSweepRef} position={[-1.2, 1.0, 0.65]} intensity={4.4} distance={26} decay={0.85} color="#9E632B" />
      <pointLight ref={titaniumCoolRef} position={[2.8, -1.2, 0.4]} intensity={2.8} distance={26} decay={0.85} color="#2B4D7A" />
      <pointLight position={[0, 0.4, 3.2]} intensity={0.4} distance={9} color="#C79F69" />
      <pointLight ref={sweepLightRef} position={[-4.5, 1.8, 2.9]} intensity={0} distance={9.5} color="#FFE8C2" />

      {/* Three Layered 3D Black-Titanium & Liquid-Bronze Curved Macro Surfaces */}
      <mesh position={[0, 0, -7.0]} geometry={shellRearGeo} material={titaniumRearMat} />
      <mesh
        ref={shellMidRef}
        position={[0, 0, -5.0]}
        rotation={[0, 0, 0.34]}
        geometry={shellMidGeo}
        material={titaniumMidMat}
      />
      <mesh
        ref={shellFrontRef}
        position={[0, 0, -4.5]}
        rotation={[0, 0, 0.31]}
        geometry={shellFrontGeo}
        material={titaniumFrontMat}
      />

      {/* Two Interwoven Geometric Ribbon Objects: Ribbon A (Left) & Ribbon B (Right) */}
      <group ref={rootGroupRef}>
        <mesh ref={dRef} geometry={dGeo} material={material} castShadow receiveShadow />
        <group ref={kGroupRef}>
          <mesh ref={kUpperRef} geometry={kUpperGeo} material={material} castShadow receiveShadow />
          <mesh ref={kLowerRef} geometry={kLowerGeo} material={material} castShadow receiveShadow />
        </group>
      </group>
    </>
  );
}

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [exiting, setExiting] = useState(false);
  const [showWordmark, setShowWordmark] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const finishedRef = useRef(false);
  const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 768;

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 580);
  };

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finish();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const failsafeTimer = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        setExiting(true);
        onComplete();
      }
    }, 5800);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(failsafeTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    if (!sceneReady) return;
    const wordmarkTimer = window.setTimeout(() => setShowWordmark(true), 2300);
    const completeTimer = window.setTimeout(() => finish(), 3950);
    return () => {
      window.clearTimeout(wordmarkTimer);
      window.clearTimeout(completeTimer);
    };
  }, [sceneReady]);

  return (
    <div
      id="dk-intro-overlay"
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] transition-opacity duration-[580ms] ease-out select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 74% 66% at 50% 42%, #191C22 0%, #14171D 48%, #111318 100%)',
      }}
    >
      {/* Overhead atmospheric studio radiance */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 10%, rgba(185,160,120,0.04) 0%, rgba(185,160,120,0.01) 30%, transparent 58%)',
        }}
      />

      {/* 3D WebGL Studio Canvas */}
      <div className="absolute inset-0">
        <Canvas
          shadows="percentage"
          frameloop={exiting ? 'never' : 'always'}
          dpr={isCompactViewport ? 1 : [1, 1.5]}
          camera={{ position: [0, 0.08, 8.5], fov: 34, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <MonogramStage onReady={() => setSceneReady(true)} />
        </Canvas>
      </div>

      {/* Subtle Anti-Banding Micro-Grain + Restrained Edge Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 76% 68% at 50% 44%, rgba(185,160,120,0.02) 0%, transparent 58%, rgba(17,19,24,0.34) 100%)',
        }}
      />
      <svg className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.025] mix-blend-overlay" aria-hidden="true">
        <filter id="dk-studio-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dk-studio-grain)" />
      </svg>

      {/* Crisp Wordmark Lockup Below Monogram (Zero Geometric Overlap) */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[13%] sm:bottom-[14%] flex flex-col items-center text-center px-6 transition-all duration-700 ease-out ${
          showWordmark ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <div
          style={{ fontFamily: "'Fraunces', serif" }}
          className="text-[#F1F1EF] text-2xl sm:text-[2.1rem] tracking-[0.26em] uppercase font-normal"
        >
          DuoKarma
        </div>
        <div
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          className="mt-2.5 text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#B9A078]/90"
        >
          Your Vision, Engineered.
        </div>
      </div>
    </div>
  );
}
