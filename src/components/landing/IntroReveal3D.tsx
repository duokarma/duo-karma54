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
 * purely procedurally in memory (no external image texture noise).
 */
function createBrushedBronzeMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base metallic mid-tones
  rCtx.fillStyle = 'rgb(74, 74, 74)';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  // Fine concentric + directional brushed grain streaks matching machined bronze
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Directional micro-brush lines across a slight diagonal angle
  rCtx.save();
  bCtx.save();
  rCtx.translate(size / 2, size / 2);
  bCtx.translate(size / 2, size / 2);
  rCtx.rotate(-0.42);
  bCtx.rotate(-0.42);

  for (let i = 0; i < 4200; i++) {
    const x = (rand() - 0.5) * size * 1.5;
    const y = (rand() - 0.5) * size * 1.5;
    const len = 80 + rand() * 340;
    const alpha = 0.04 + rand() * 0.09;
    const vR = Math.round(52 + rand() * 48);
    const vB = Math.round(98 + rand() * 60);

    rCtx.strokeStyle = `rgba(${vR}, ${vR}, ${vR}, ${alpha})`;
    rCtx.lineWidth = 0.6 + rand() * 1.1;
    rCtx.beginPath();
    rCtx.moveTo(x - len * 0.5, y);
    rCtx.lineTo(x + len * 0.5, y);
    rCtx.stroke();

    bCtx.strokeStyle = `rgba(${vB}, ${vB}, ${vB}, ${alpha * 0.9})`;
    bCtx.lineWidth = 0.5 + rand() * 0.9;
    bCtx.beginPath();
    bCtx.moveTo(x - len * 0.5, y);
    bCtx.lineTo(x + len * 0.5, y);
    bCtx.stroke();
  }
  rCtx.restore();
  bCtx.restore();

  // Subtle concentric lathe rings centered toward the right elbow highlight
  const cx = size * 0.58;
  const cy = size * 0.52;
  for (let i = 0; i < 650; i++) {
    const radius = 20 + rand() * (size * 0.85);
    const startA = rand() * Math.PI * 2;
    const span = 0.25 + rand() * 1.1;
    const alpha = 0.03 + rand() * 0.06;
    const v = Math.round(108 + rand() * 42);

    bCtx.strokeStyle = `rgba(${v}, ${v}, ${v}, ${alpha})`;
    bCtx.lineWidth = 0.65;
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
 * Exact 3D geometry of Component 1 (Left "D" architecture) & Component 2 (Right "K" architecture).
 */
function buildMonogramShapes(): {
  dShape: THREE.Shape;
  kUpperShape: THREE.Shape;
  kLowerShape: THREE.Shape;
} {
  // ── Component 1: Left D Architecture ──
  const d = new THREE.Shape();
  const cxD = wx(210);
  const cy0 = wy(272);
  const rOut = 152 * SCALE;
  const rIn = 112 * SCALE;

  d.moveTo(wx(94), wy(120));
  d.lineTo(cxD, wy(120));
  // Top outer arc: 90deg -> 16.5deg clockwise
  d.absarc(cxD, cy0, rOut, degToRad(90), degToRad(16.5), true);
  // Tip cut to inner arc
  d.lineTo(cxD + rIn * Math.cos(degToRad(0.5)), cy0 + rIn * Math.sin(degToRad(0.5)));
  // Top inner arc: 0.5deg -> 90deg counter-clockwise
  d.absarc(cxD, cy0, rIn, degToRad(0.5), degToRad(90), false);
  // Inner upper cutout slot + diagonal stub
  d.lineTo(wx(134), wy(160));
  d.lineTo(wx(134), wy(172));
  d.lineTo(wx(168), wy(172));
  d.lineTo(wx(220), wy(234));
  d.lineTo(wx(192), wy(258));
  d.lineTo(wx(134), wy(189));
  // Inner left vertical spine down to rising slash
  d.lineTo(wx(134), wy(349));
  d.lineTo(wx(266), wy(193));
  d.lineTo(wx(294), wy(217));
  d.lineTo(wx(164), wy(372));
  d.lineTo(wx(134), wy(372));
  // Lower horizontal cutout slot into bottom arch
  d.lineTo(wx(134), wy(384));
  d.lineTo(cxD, wy(384));
  // Bottom inner arc: -90deg -> -56.5deg counter-clockwise
  d.absarc(cxD, cy0, rIn, degToRad(-90), degToRad(-56.5), false);
  // Bottom tip cut to outer arc
  d.lineTo(cxD + rOut * Math.cos(degToRad(-55.0)), cy0 + rOut * Math.sin(degToRad(-55.0)));
  // Bottom outer arc: -55.0deg -> -90deg clockwise
  d.absarc(cxD, cy0, rOut, degToRad(-55.0), degToRad(-90), true);
  d.lineTo(wx(94), wy(424));
  d.closePath();

  // ── Component 2A: Right K Upper Architecture ──
  const kUpper = new THREE.Shape();
  const cxK = wx(396);
  kUpper.moveTo(wx(453), wy(120));
  kUpper.lineTo(cxK, wy(120));
  // Upper-left outer arch: 90deg -> 125.5deg counter-clockwise
  kUpper.absarc(cxK, cy0, rOut, degToRad(90), degToRad(125.5), false);
  kUpper.lineTo(cxK + rIn * Math.cos(degToRad(123.5)), cy0 + rIn * Math.sin(degToRad(123.5)));
  // Upper-left inner arch: 123.5deg -> 90deg clockwise
  kUpper.absarc(cxK, cy0, rIn, degToRad(123.5), degToRad(90), true);
  kUpper.lineTo(wx(414), wy(160));
  kUpper.lineTo(wx(414), wy(166));
  kUpper.quadraticCurveTo(wx(402), wy(188), wx(382), wy(212));
  kUpper.lineTo(wx(301), wy(320));
  kUpper.lineTo(wx(328), wy(347));
  kUpper.lineTo(wx(408), wy(254));
  kUpper.quadraticCurveTo(wx(453), wy(200), wx(453), wy(152));
  kUpper.closePath();

  // ── Component 2B: Right K Lower Cradle ──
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

  return { dShape: d, kUpperShape: kUpper, kLowerShape: kLower };
}

function MonogramStage({ onReady }: { onReady: () => void }) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const dRef = useRef<THREE.Mesh>(null);
  const kUpperRef = useRef<THREE.Mesh>(null);
  const kLowerRef = useRef<THREE.Mesh>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const startTimeRef = useRef<number | null>(null);
  const readySignaledRef = useRef(false);

  const { dGeo, kUpperGeo, kLowerGeo, material } = useMemo(() => {
    const { dShape, kUpperShape, kLowerShape } = buildMonogramShapes();
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.018,
      bevelOffset: 0,
      bevelSegments: 6,
      curveSegments: 48,
    };

    const gD = new THREE.ExtrudeGeometry(dShape, extrudeSettings);
    const gKU = new THREE.ExtrudeGeometry(kUpperShape, extrudeSettings);
    const gKL = new THREE.ExtrudeGeometry(kLowerShape, extrudeSettings);

    // Center extrusion thickness along Z = 0 so pivots spin smoothly around mid-plane
    const zShift = -(extrudeSettings.depth! / 2);
    gD.translate(0, 0, zShift);
    gKU.translate(0, 0, zShift);
    gKL.translate(0, 0, zShift);

    gD.computeVertexNormals();
    gKU.computeVertexNormals();
    gKL.computeVertexNormals();

    const { roughnessMap, bumpMap } = createBrushedBronzeMaps();

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9E7A50'),
      metalness: 0.94,
      roughness: 0.25,
      roughnessMap,
      bumpMap,
      bumpScale: 0.01,
      anisotropy: 0.8,
      anisotropyRotation: Math.PI / 5,
      clearcoat: 0.16,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.65,
    });

    return { dGeo: gD, kUpperGeo: gKU, kLowerGeo: gKL, material: mat };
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

    // ── Keyframe 1: Component 1 (D) weighted architectural entry (0.05s -> 1.85s) ──
    const pD = easeInOutQuart(rangeProgress(elapsed, 0.05, 1.85));
    if (dRef.current) {
      dRef.current.position.set(
        THREE.MathUtils.lerp(-0.46, 0, pD),
        THREE.MathUtils.lerp(0.1, 0, pD),
        THREE.MathUtils.lerp(-0.55, 0, pD)
      );
      dRef.current.rotation.set(
        THREE.MathUtils.lerp(0.14, 0, pD),
        THREE.MathUtils.lerp(-0.46, 0, pD),
        THREE.MathUtils.lerp(-0.04, 0, pD)
      );
    }

    // ── Keyframe 2: Component 2 (K upper & lower) staggered interlocking glide (0.15s -> 2.05s) ──
    const pKU = easeInOutQuart(rangeProgress(elapsed, 0.15, 1.98));
    if (kUpperRef.current) {
      kUpperRef.current.position.set(
        THREE.MathUtils.lerp(0.52, 0, pKU),
        THREE.MathUtils.lerp(0.16, 0, pKU),
        THREE.MathUtils.lerp(0.56, 0, pKU)
      );
      kUpperRef.current.rotation.set(
        THREE.MathUtils.lerp(-0.12, 0, pKU),
        THREE.MathUtils.lerp(0.54, 0, pKU),
        THREE.MathUtils.lerp(0.05, 0, pKU)
      );
    }

    const pKL = easeInOutQuart(rangeProgress(elapsed, 0.24, 2.08));
    if (kLowerRef.current) {
      kLowerRef.current.position.set(
        THREE.MathUtils.lerp(0.42, 0, pKL),
        THREE.MathUtils.lerp(-0.22, 0, pKL),
        THREE.MathUtils.lerp(0.42, 0, pKL)
      );
      kLowerRef.current.rotation.set(
        THREE.MathUtils.lerp(0.16, 0, pKL),
        THREE.MathUtils.lerp(0.42, 0, pKL),
        THREE.MathUtils.lerp(-0.06, 0, pKL)
      );
    }

    // ── Keyframe 3: Entire assembly settles gently with balanced studio framing ──
    const pAssemble = easeOutQuint(rangeProgress(elapsed, 0.0, 2.35));
    const pHold = rangeProgress(elapsed, 2.0, 3.6);
    if (rootGroupRef.current) {
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(0.08, 0.28, pAssemble);
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(0.22, 0.0, pAssemble) - pHold * 0.04;
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(0.10, 0.0, pAssemble);
    }

    // ── Keyframe 4: Deliberate studio camera dolly & cinematic framing ──
    const pCam = easeInOutQuart(rangeProgress(elapsed, 0.0, 2.3));
    const camDollyOut = rangeProgress(elapsed, 2.3, 3.7);
    state.camera.position.set(
      THREE.MathUtils.lerp(-1.55, 0, pCam),
      THREE.MathUtils.lerp(0.42, 0.0, pCam),
      THREE.MathUtils.lerp(6.45, 5.75, pCam) + camDollyOut * 0.18
    );
    state.camera.lookAt(0, 0.05, 0);

    // ── Keyframe 5: Metallic rim-light sweep across machined bevels after lockup ──
    if (sweepLightRef.current) {
      const sweep = rangeProgress(elapsed, 1.8, 2.95);
      const sweepCurve = easeInOutQuart(sweep);
      sweepLightRef.current.position.set(
        THREE.MathUtils.lerp(-3.8, 3.8, sweepCurve),
        1.2,
        2.6
      );
      const envelope = Math.sin(sweep * Math.PI);
      sweepLightRef.current.intensity = envelope * 9.0;
    }
  });

  return (
    <>
      <color attach="background" args={['#05070C']} />

      {/* Calibrated Studio Softbox Environment — front + grazing panels illuminate brushed bronze */}
      <Environment resolution={256} frames={1}>
        <group>
          {/* Narrower diagonal studio key strip (creates rich light-to-dark metallic gradients across brushed bronze) */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#FFE6C2"
            position={[-2.2, 2.4, 5.6]}
            rotation={[0.25, -2.75, -0.45]}
            scale={[3.2, 8.5, 1]}
          />
          {/* Secondary warm lower-right grazing reflection strip */}
          <Lightformer
            form="rect"
            intensity={1.55}
            color="#D9B482"
            position={[3.4, -2.2, 4.8]}
            rotation={[-0.3, 2.55, 0.4]}
            scale={[2.6, 6.5, 1]}
          />
          {/* Cool slate architectural rim fill */}
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#9BB4CE"
            position={[5.2, 1.2, 3.0]}
            rotation={[0, 2.1, 0]}
            scale={[3.5, 6, 1]}
          />
          {/* Overhead specular hairlight */}
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFE8C8"
            position={[0, 6.0, 1.0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[9, 2.2, 1]}
          />
          {/* Rear warm gold edge rim */}
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#E8C289"
            position={[0, 2.0, -5.5]}
            rotation={[0, 0, 0]}
            scale={[10, 1.8, 1]}
          />
        </group>
      </Environment>

      {/* Calibrated Studio Key & Rim Lights */}
      <ambientLight intensity={0.22} color="#D8CFC2" />
      <directionalLight
        castShadow
        position={[-2.6, 3.4, 4.8]}
        intensity={2.4}
        color="#FFF1DA"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={15}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[3.5, -1.8, 3.2]} intensity={0.95} color="#A6BBD1" />
      <pointLight ref={sweepLightRef} position={[-3.8, 1.2, 2.6]} intensity={0} distance={9} color="#FFE8C2" />

      {/* Monogram Assembly */}
      <group ref={rootGroupRef}>
        <mesh ref={dRef} geometry={dGeo} material={material} castShadow receiveShadow />
        <mesh ref={kUpperRef} geometry={kUpperGeo} material={material} castShadow receiveShadow />
        <mesh ref={kLowerRef} geometry={kLowerGeo} material={material} castShadow receiveShadow />
      </group>

      {/* Matte Shadow Backdrop Catcher for Subtle Depth */}
      <mesh position={[0, 0, -0.45]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <shadowMaterial transparent opacity={0.42} />
      </mesh>
    </>
  );
}

export function IntroReveal3D({ onComplete }: IntroReveal3DProps) {
  const [exiting, setExiting] = useState(false);
  const [showWordmark, setShowWordmark] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const finishedRef = useRef(false);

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

    // Outer fail-safe cap (5.2s max regardless of GPU/device)
    const failsafeTimer = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onComplete();
      }
    }, 5200);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(failsafeTimer);
    };
  }, [onComplete]);

  // Sequence wordmark & completion strictly from first rendered 3D frame
  useEffect(() => {
    if (!sceneReady) return;
    const wordmarkTimer = window.setTimeout(() => setShowWordmark(true), 1750);
    const completeTimer = window.setTimeout(() => finish(), 3300);
    return () => {
      window.clearTimeout(wordmarkTimer);
      window.clearTimeout(completeTimer);
    };
  }, [sceneReady]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] bg-[#05070C] transition-opacity duration-[580ms] ease-out select-none ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D WebGL Studio Canvas */}
      <div className="absolute inset-0">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [-1.55, 0.42, 6.45], fov: 34, near: 0.1, far: 30 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <MonogramStage onReady={() => setSceneReady(true)} />
        </Canvas>
      </div>

      {/* Subtle Bottom-Center Wordmark Lockup */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[16%] sm:bottom-[18%] flex flex-col items-center text-center px-6 transition-all duration-700 ease-out ${
          showWordmark ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <div
          style={{ fontFamily: "'Fraunces', serif" }}
          className="text-[#F4EFE4] text-2xl sm:text-[2rem] tracking-[0.26em] uppercase font-normal"
        >
          DuoKarma
        </div>
        <div
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          className="mt-2.5 text-[10px] sm:text-[11px] tracking-[0.3em] uppercase text-[#C5A46D]/85"
        >
          Your Vision, Engineered.
        </div>
      </div>

      {/* Minimal Skip Action */}
      <button
        type="button"
        onClick={finish}
        className="absolute top-6 right-6 sm:top-7 sm:right-8 text-[11px] font-mono tracking-[0.18em] uppercase text-[#A6A197]/60 hover:text-[#F4EFE4] transition-colors cursor-pointer py-1 px-2"
      >
        Skip
      </button>
    </div>
  );
}
