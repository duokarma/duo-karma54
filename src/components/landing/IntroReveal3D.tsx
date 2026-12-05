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

  const { dGeo, kUpperGeo, kLowerGeo, material } = useMemo(() => {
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

    const { roughnessMap, bumpMap } = createBrushedBronzeMaps();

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
      envMapIntensity: 1.8,
    });

    return {
      dGeo: gD,
      kUpperGeo: gKU,
      kLowerGeo: gKL,
      material: mat,
    };
  }, []);

  useEffect(() => {
    return () => {
      dGeo.dispose();
      kUpperGeo.dispose();
      kLowerGeo.dispose();
      material.roughnessMap?.dispose();
      material.bumpMap?.dispose();
      material.dispose();
    };
  }, [dGeo, kUpperGeo, kLowerGeo, material]);

  useFrame((state) => {
    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      onReady();
    }

    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.getElapsedTime();
    }

    const elapsed = state.clock.getElapsedTime() - startTimeRef.current;

    // ── Keyframe 1: Ribbon A (Left) starts cleanly separated on the left ──
    const pD =
      validateMode === 'assembled'
        ? 1
        : validateMode === 'ribbonA'
          ? 0
          : easeInOutQuart(rangeProgress(elapsed, 0.28, 2.15));
    if (dRef.current) {
      dRef.current.visible = validateMode !== 'ribbonB';
      dRef.current.position.set(
        validateMode === 'ribbonA' ? 0.35 : THREE.MathUtils.lerp(-1.58, 0, pD),
        0,
        0
      );
      dRef.current.rotation.set(
        validateMode ? 0 : THREE.MathUtils.lerp(0.03, 0, pD),
        validateMode ? 0 : THREE.MathUtils.lerp(0.14, 0, pD),
        0
      );
    }

    // ── Keyframe 2: Ribbon B (Right) starts cleanly separated on the right, weaves into Ribbon A ──
    const pK =
      validateMode === 'assembled'
        ? 1
        : validateMode === 'ribbonB'
          ? 0
          : easeInOutQuart(rangeProgress(elapsed, 0.28, 2.2));
    if (kGroupRef.current) {
      kGroupRef.current.visible = validateMode !== 'ribbonA';
      kGroupRef.current.position.set(
        validateMode === 'ribbonB' ? -0.55 : THREE.MathUtils.lerp(1.58, 0, pK),
        0,
        0
      );
      kGroupRef.current.rotation.set(
        validateMode ? 0 : THREE.MathUtils.lerp(-0.03, 0, pK),
        validateMode ? 0 : THREE.MathUtils.lerp(-0.14, 0, pK),
        0
      );
    }

    // Over-under Z weave so Ribbon B upper leg slips behind Ribbon A top arch (-0.05)
    // and Ribbon B lower cradle sweeps cleanly over Ribbon A lower arch (+0.05)
    const pWeave =
      validateMode === 'assembled'
        ? 1
        : validateMode
          ? 0
          : easeInOutQuart(rangeProgress(elapsed, 0.35, 2.22));
    const weaveArc = validateMode ? 0 : Math.sin(pWeave * Math.PI);
    if (kUpperRef.current) {
      kUpperRef.current.position.set(0, 0, THREE.MathUtils.lerp(0, -0.05, pWeave) - weaveArc * 0.24);
    }
    if (kLowerRef.current) {
      kLowerRef.current.position.set(0, 0, THREE.MathUtils.lerp(0, 0.05, pWeave) + weaveArc * 0.26);
    }

    // ── Keyframe 3: Centered framing above DUOKARMA wordmark ──
    const pAssemble = validateMode ? 1 : easeOutQuint(rangeProgress(elapsed, 0.0, 2.35));
    const pHold = validateMode ? 0 : rangeProgress(elapsed, 2.1, 3.65);
    if (rootGroupRef.current) {
      rootGroupRef.current.position.y = validateMode ? 0.15 : THREE.MathUtils.lerp(0.24, 0.38, pAssemble);
      rootGroupRef.current.rotation.y = validateMode ? 0 : THREE.MathUtils.lerp(0.03, 0.0, pAssemble) - pHold * 0.03;
      rootGroupRef.current.rotation.x = validateMode ? 0 : THREE.MathUtils.lerp(0.02, 0.0, pAssemble);
    }

    // ── Keyframe 4: Camera zooms smoothly so wide separated ribbons frame cleanly on desktop & mobile ──
    const aspect = state.size.width / Math.max(1, state.size.height);
    const responsiveZScale = aspect < 1 ? Math.min(2.15, 1.05 / aspect) : 1;
    const pCam = validateMode ? 1 : easeInOutQuart(rangeProgress(elapsed, 0.12, 2.35));
    const camSettle = validateMode ? 0 : rangeProgress(elapsed, 2.35, 3.7);
    const baseZ = THREE.MathUtils.lerp(8.9, 7.15, pCam) + camSettle * 0.14;
    const camZ = baseZ * responsiveZScale;
    state.camera.position.set(0, THREE.MathUtils.lerp(0.06, 0.0, pCam), camZ);
    state.camera.lookAt(0, aspect < 1 ? -0.1 : 0.02, 0);

    // ── Keyframe 5: Warm champagne-gold highlight sweep across bevels after interlock ──
    if (sweepLightRef.current) {
      const sweep = rangeProgress(elapsed, 1.85, 3.05);
      const sweepCurve = easeInOutQuart(sweep);
      sweepLightRef.current.position.set(
        THREE.MathUtils.lerp(-4.2, 4.2, sweepCurve),
        1.2,
        2.8
      );
      const envelope = Math.sin(sweep * Math.PI);
      sweepLightRef.current.intensity = envelope * 8.5;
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
      <directionalLight
        castShadow
        position={[-3.4, 4.6, 4.2]}
        intensity={2.25}
        color="#FFF0D4"
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-left={-2.2}
        shadow-camera-right={2.2}
        shadow-camera-top={2.2}
        shadow-camera-bottom={-2.2}
        shadow-camera-near={1}
        shadow-camera-far={15}
        shadow-bias={-0.0002}
        shadow-radius={3}
      />
      <directionalLight position={[4.8, -1.4, 2.8]} intensity={0.9} color="#7697C2" />
      <directionalLight position={[0.2, 2.2, -4.0]} intensity={1.75} color="#E6BD7D" />
      {/* Focused warm gold catchlights grazing both D (left) and K (right) evenly from frame 1 */}
      <pointLight position={[-1.6, 0.25, 2.3]} intensity={2.1} distance={6.0} decay={1.8} color="#FFE5B8" />
      <pointLight position={[2.45, 0.35, 2.8]} intensity={2.35} distance={7.5} decay={1.65} color="#FFE5B8" />
      <pointLight position={[0, 0.4, 3.2]} intensity={0.4} distance={9} color="#C79F69" />
      <pointLight ref={sweepLightRef} position={[-4.2, 1.2, 2.8]} intensity={0} distance={9} color="#FFE8C2" />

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
    }, 5200);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(failsafeTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    if (!sceneReady) return;
    const wordmarkTimer = window.setTimeout(() => setShowWordmark(true), 1450);
    const completeTimer = window.setTimeout(() => finish(), 3300);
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
          'radial-gradient(ellipse 74% 66% at 50% 42%, #081222 0%, #050C17 38%, #03070F 72%, #020408 100%)',
      }}
    >
      {/* Overhead atmospheric studio radiance + ultra-subtle reference optical gold rims */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 6%, rgba(220,175,110,0.12) 0%, rgba(220,175,110,0.03) 26%, transparent 52%)',
        }}
      />

      {/* 3D WebGL Studio Canvas */}
      <div className="absolute inset-0">
        <Canvas
          shadows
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
            'radial-gradient(ellipse 68% 60% at 50% 44%, rgba(197,164,109,0.04) 0%, transparent 52%, rgba(2,4,8,0.72) 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dk-arc-tl" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8A763" stopOpacity="0" />
            <stop offset="48%" stopColor="#ECC589" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#D8A763" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="dk-arc-br" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8A763" stopOpacity="0" />
            <stop offset="52%" stopColor="#ECC589" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#D8A763" stopOpacity="0" />
          </linearGradient>
          <filter id="dk-arc-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <path
          d="M -60 220 Q 150 135 280 -25"
          fill="none"
          stroke="url(#dk-arc-tl)"
          strokeWidth="3.5"
          filter="url(#dk-arc-blur)"
        />
        <path
          d="M -60 220 Q 150 135 280 -25"
          fill="none"
          stroke="url(#dk-arc-tl)"
          strokeWidth="1"
        />
        <path
          d="M 960 925 Q 1210 825 1475 615"
          fill="none"
          stroke="url(#dk-arc-br)"
          strokeWidth="3.5"
          filter="url(#dk-arc-blur)"
        />
        <path
          d="M 960 925 Q 1210 825 1475 615"
          fill="none"
          stroke="url(#dk-arc-br)"
          strokeWidth="1"
        />
      </svg>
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
          className="text-[#F4EFE4] text-2xl sm:text-[2.1rem] tracking-[0.26em] uppercase font-normal"
        >
          DuoKarma
        </div>
        <div
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          className="mt-2.5 text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#C5A46D]/90"
        >
          Your Vision, Engineered.
        </div>
      </div>
    </div>
  );
}
