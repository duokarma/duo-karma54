import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { m as motion } from 'framer-motion';
import * as THREE from 'three';

interface IntroReveal3DProps {
  onComplete: () => void;
}

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SLOW_STUDIO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
 * Generates high-resolution anisotropic brushed-champagne-gold bump & roughness maps
 * purely procedurally in memory.
 */
function createBrushedGoldMaps(): {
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

  rCtx.fillStyle = 'rgb(72, 72, 72)';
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

    bCtx.strokeStyle = `rgba(${vB}, ${vB}, ${vB}, ${alpha * 0.8})`;
    bCtx.lineWidth = 0.6 + rand() * 0.7;
    bCtx.beginPath();
    bCtx.moveTo(x - len * 0.5, y);
    bCtx.lineTo(x + len * 0.5, y);
    bCtx.stroke();
  }

  rCtx.restore();
  bCtx.restore();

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
 * Exact 3D geometry of the interlocking DK monogram ribbons
 * (standalone symbol only — no outer frame, plaque, or backing).
 */
function buildMonogramShapes(): {
  dShape: THREE.Shape;
  kUpperShape: THREE.Shape;
  kLowerShape: THREE.Shape;
} {
  // Ribbon A: Left Geometric Arch & Cross-Arms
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

  // Ribbon B (Upper Weave): Passes behind Ribbon A upper arch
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

  // Ribbon B (Lower Weave): Sweeps in front of Ribbon A lower arch & Ribbon B upper arm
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

function MonogramStage({
  onReady,
  recedeToBackground,
}: {
  onReady: () => void;
  recedeToBackground: boolean;
}) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const leftCatchRef = useRef<THREE.PointLight>(null);
  const rightCatchRef = useRef<THREE.PointLight>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const startTimeRef = useRef<number | null>(null);
  const readySignaledRef = useRef(false);
  const recedeMixRef = useRef(0);

  const { dGeo, kUpperGeo, kLowerGeo, material } = useMemo(() => {
    const { dShape, kUpperShape, kLowerShape } = buildMonogramShapes();

    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.016,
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

    const { roughnessMap, bumpMap } = createBrushedGoldMaps();

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C9A572'),
      metalness: 0.92,
      roughness: 0.27,
      roughnessMap,
      bumpMap,
      bumpScale: 0.006,
      anisotropy: 0.65,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.18,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.95,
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

  useFrame((state, delta) => {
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

    // Smoothly interpolate background recession when foreground DuoKarma wordmark enters
    const targetRecede = recedeToBackground ? 1 : 0;
    recedeMixRef.current = THREE.MathUtils.lerp(
      recedeMixRef.current,
      targetRecede,
      Math.min(1, delta * 3.8)
    );
    const recede = recedeMixRef.current;

    // Stage 1-2: Studio illumination swells up cleanly from darkness
    const awaken = easeOutCubic(rangeProgress(elapsed, 0.05, 1.05));
    const dimForWordmark = THREE.MathUtils.lerp(1.0, 0.48, recede);
    const lightGain = awaken * dimForWordmark;

    if (keyLightRef.current) keyLightRef.current.intensity = 2.3 * lightGain;
    if (rimLightRef.current) rimLightRef.current.intensity = 1.95 * lightGain;
    if (leftCatchRef.current) leftCatchRef.current.intensity = 2.0 * lightGain;
    if (rightCatchRef.current) rightCatchRef.current.intensity = 1.75 * lightGain;

    material.envMapIntensity = THREE.MathUtils.lerp(1.95, 1.05, recede) * awaken;

    // Emblem emerges with slow cinematic depth and settles slightly behind foreground wordmark
    if (rootGroupRef.current) {
      const emerge = easeOutCubic(rangeProgress(elapsed, 0.08, 1.35));
      const baseScale = isPortrait ? 0.66 : 0.80;
      const s = THREE.MathUtils.lerp(baseScale * 0.84, baseScale, emerge) *
        THREE.MathUtils.lerp(1.0, 0.94, recede);

      rootGroupRef.current.scale.setScalar(s);
      rootGroupRef.current.position.set(0, 0, THREE.MathUtils.lerp(0, -1.05, recede));
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(-0.22, 0.0, emerge);
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(0.08, 0.0, emerge);
    }

    // Golden specular reflection sweep across beveled edges
    if (sweepLightRef.current) {
      const sweep = rangeProgress(elapsed, 0.65, 2.25);
      const sweepCurve = easeInOutQuart(sweep);
      sweepLightRef.current.position.set(
        THREE.MathUtils.lerp(-4.2, 4.2, sweepCurve),
        THREE.MathUtils.lerp(1.8, -0.7, sweepCurve),
        2.8
      );
      sweepLightRef.current.intensity = Math.sin(sweep * Math.PI) * 8.5 * dimForWordmark;
    }

    const camZ = isPortrait ? 9.4 : 7.8;
    state.camera.position.set(0, 0, camZ);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      {/* Champagne-gold studio HDR reflections */}
      <Environment resolution={128} frames={1}>
        <group>
          <Lightformer
            form="circle"
            intensity={1.0}
            color="#F5E3C3"
            position={[0.2, 0.8, 7.8]}
            rotation={[0, Math.PI, 0]}
            scale={[7.5, 7.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#FFF1D6"
            position={[-4.8, 3.6, 5.0]}
            rotation={[0.3, -2.25, 0]}
            scale={[6.5, 6.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#FFE8C2"
            position={[0, 7.2, -0.5]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[11, 1.4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.5}
            color="#F0CFA0"
            position={[5.6, 1.4, 4.4]}
            rotation={[0.15, 2.15, 0]}
            scale={[5.5, 6.0, 1]}
          />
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

      {/* Controlled studio lighting */}
      <ambientLight intensity={0.12} color="#8BA4C7" />
      <hemisphereLight args={['#2E405E', '#1C130C', 0.45]} />
      <directionalLight
        ref={keyLightRef}
        position={[-3.4, 4.6, 4.2]}
        intensity={0}
        color="#FFF0D4"
      />
      <directionalLight position={[4.8, -1.4, 2.8]} intensity={0.65} color="#7697C2" />
      <directionalLight ref={rimLightRef} position={[0.2, 2.2, -4.0]} intensity={0} color="#E6BD7D" />
      <pointLight
        ref={leftCatchRef}
        position={[-1.6, 0.25, 2.3]}
        intensity={0}
        distance={6.5}
        decay={1.8}
        color="#FFE5B8"
      />
      <pointLight
        ref={rightCatchRef}
        position={[2.45, 0.35, 2.8]}
        intensity={0}
        distance={7.5}
        decay={1.65}
        color="#FFE5B8"
      />
      <pointLight ref={sweepLightRef} position={[-4.2, 1.8, 2.8]} intensity={0} distance={9.5} color="#FFE8C2" />

      {/* Standalone 3D Champagne-Gold Interlocking DK Monogram */}
      <group ref={rootGroupRef}>
        <mesh geometry={dGeo} material={material} />
        <mesh geometry={kUpperGeo} material={material} />
        <mesh geometry={kLowerGeo} material={material} />
      </group>
    </>
  );
}

type IntroPhase = 'dark' | 'emblem' | 'wordmark' | 'exiting';

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [phase, setPhase] = useState<IntroPhase>('dark');
  const [sceneReady, setSceneReady] = useState(false);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 768;

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('exiting');
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 820);
  };

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onCompleteRef.current();
      return;
    }

    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!sceneReady) return;

    // ~4.45s total cinematic sequence once 3D monogram is ready:
    // 0.00s - 1.55s : Standalone 3D champagne-gold DK emblem emerges & catches studio sweep
    // 1.55s - 3.60s : Emblem recedes behind foreground DuoKarma wordmark; brief iconic hold
    // 3.60s - 4.42s : Seamless push-through fade into homepage hero
    setPhase('emblem');
    const tWordmark = window.setTimeout(() => setPhase('wordmark'), 1550);
    const tExit = window.setTimeout(() => triggerExit(), 3600);

    return () => {
      window.clearTimeout(tWordmark);
      window.clearTimeout(tExit);
    };
  }, [sceneReady]);

  const showEmblem = phase !== 'dark';
  const showWordmark = phase === 'wordmark' || phase === 'exiting';
  const isExiting = phase === 'exiting';

  return (
    <motion.div
      id="dk-intro-overlay"
      aria-hidden="true"
      initial={{ opacity: 1, scale: 1 }}
      animate={isExiting ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.82, ease: CINEMATIC_EASE }}
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 45%, #0E1422 0%, #070A12 56%, #030408 100%)',
        pointerEvents: isExiting ? 'none' : 'auto',
      }}
    >
      {/* Subtle overhead & core champagne-gold studio illumination */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showEmblem ? (showWordmark ? 0.55 : 0.42) : 0 }}
        transition={{ duration: 1.2, ease: SLOW_STUDIO_EASE }}
        className="pointer-events-none absolute -top-[16%] left-1/2 -translate-x-1/2 w-[520px] h-[360px] sm:w-[760px] sm:h-[460px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(203, 181, 145, 0.13) 0%, rgba(185, 160, 120, 0.04) 46%, transparent 74%)',
          filter: 'blur(36px)',
        }}
      />

      {/* Background Layer (z-10): Standalone 3D Champagne-Gold DK Monogram */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <Canvas
          frameloop={isExiting ? 'never' : 'always'}
          dpr={isCompactViewport ? 1 : [1, 1.5]}
          camera={{ position: [0, 0, 7.8], fov: 34, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
          }}
        >
          <MonogramStage
            onReady={() => setSceneReady(true)}
            recedeToBackground={showWordmark}
          />
        </Canvas>
      </div>

      {/* Restrained edge vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 72% 68% at 50% 48%, transparent 46%, rgba(2, 3, 6, 0.65) 100%)',
        }}
      />

      {/* Controlled soft radial scrim behind wordmark for crisp legibility */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showWordmark ? 1 : 0 }}
        transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
        className="pointer-events-none absolute z-[15] w-[320px] h-[130px] sm:w-[540px] sm:h-[170px] md:w-[680px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6, 9, 16, 0.62) 0%, rgba(6, 9, 16, 0.25) 55%, transparent 80%)',
          filter: 'blur(12px)',
        }}
      />

      {/* Foreground Layer (z-20): Prominent DuoKarma Wordmark Layered Over Emblem */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={
          showWordmark
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: 0.94, y: 10 }
        }
        transition={{ duration: 0.85, ease: SLOW_STUDIO_EASE }}
        className="relative z-20 flex flex-col items-center justify-center pointer-events-none px-6"
      >
        <span
          style={{
            fontFamily: "'Fraunces', serif",
            textShadow:
              '0 10px 36px rgba(2, 4, 8, 0.96), 0 2px 12px rgba(0, 0, 0, 0.88), 0 0 28px rgba(203, 181, 145, 0.16)',
          }}
          className="text-[3.4rem] sm:text-[5.4rem] md:text-[6.75rem] font-normal tracking-[-0.02em] leading-none text-[#F6F2E9] whitespace-nowrap"
        >
          DuoKarma
        </span>

        {/* Delicate champagne-gold architectural hairline */}
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={
            showWordmark
              ? { scaleX: 1, opacity: 0.78 }
              : { scaleX: 0, opacity: 0 }
          }
          transition={{ duration: 0.75, delay: 0.25, ease: CINEMATIC_EASE }}
          className="mt-4 sm:mt-5 h-px w-24 sm:w-36 origin-center"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(203, 181, 145, 0.85) 50%, transparent 100%)',
          }}
        />
      </motion.div>
    </motion.div>
  );
}
