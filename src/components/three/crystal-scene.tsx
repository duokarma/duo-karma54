import React, { useRef, useMemo, Suspense, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial, Float, Sparkles, Lightformer, Environment } from "@react-three/drei";
import * as THREE from "three";
import {
  probeWebGLSupport,
  recordRenderError,
  recordWebGLContextEvent,
  updateRenderDiagnostics,
} from "@/lib/render-diagnostics";

type QualityTier = 'low' | 'medium' | 'high';

function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined') return 'medium';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const isMobile = window.innerWidth < 768;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || mem <= 2 || cores <= 2) return 'low';
  if (isMobile || mem <= 4 || cores <= 4) return 'medium';
  return 'high';
}

const QUALITY_SETTINGS: Record<
  QualityTier,
  {
    samples: number;
    resolution: number;
    envResolution: number;
    sparkles: number;
    dpr: [number, number];
    antialias: boolean;
  }
> = {
  low: { samples: 3, resolution: 192, envResolution: 128, sparkles: 16, dpr: [1, 1], antialias: false },
  medium: { samples: 5, resolution: 256, envResolution: 128, sparkles: 24, dpr: [1, 1.5], antialias: true },
  high: { samples: 8, resolution: 512, envResolution: 256, sparkles: 40, dpr: [1, 2], antialias: true },
};

function CrystalCore({ tier }: { tier: QualityTier }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();
  const mouse = useRef({ x: 0, y: 0 });
  const settings = QUALITY_SETTINGS[tier];

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.3, 0), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    meshRef.current.rotation.x = t * 0.08 + mouse.current.y * 0.15;
    meshRef.current.rotation.y = t * 0.12 + mouse.current.x * 0.15;

    mouse.current.x += (state.pointer.x - mouse.current.x) * 0.03;
    mouse.current.y += (state.pointer.y - mouse.current.y) * 0.03;
  });

  const scale = Math.min(viewport.width / 6, 1.4);

  return (
    <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
      <mesh ref={meshRef} geometry={geometry} scale={scale}>
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.5}
          samples={settings.samples}
          resolution={settings.resolution}
          thickness={0.8}
          chromaticAberration={tier === 'low' ? 0.25 : 0.55}
          anisotropy={tier === 'low' ? 0.1 : 0.4}
          distortion={0.2}
          distortionScale={0.3}
          temporalDistortion={tier === 'low' ? 0 : 0.1}
          iridescence={1}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[0, 1400]}
          color="#cfe0ff"
          roughness={0}
          ior={1.5}
          envMapIntensity={2.2}
          clearcoat={tier === 'low' ? 0 : 1}
        />
      </mesh>
      {/* Inner emissive core so the crystal reads as a light source, not a void */}
      <mesh geometry={geometry} scale={scale * 0.5}>
        <meshBasicMaterial color="#6366f1" transparent opacity={0.18} />
      </mesh>
    </Float>
  );
}

/** Procedural studio environment built from emissive panels — no external HDR fetch required. */
function StudioEnvironment({ resolution }: { resolution: number }) {
  return (
    <Environment resolution={resolution}>
      <Lightformer form="rect" intensity={3} color="#6366f1" position={[3, 2, 2]} scale={[3, 3, 1]} />
      <Lightformer form="rect" intensity={3} color="#22d3ee" position={[-3, -1, -2]} scale={[3, 3, 1]} />
      <Lightformer form="rect" intensity={2.5} color="#a855f7" position={[0, 3, -3]} scale={[4, 2, 1]} />
      <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 0, 4]} scale={3} />
    </Environment>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 3, 4]} intensity={60} color="#6366f1" />
      <pointLight position={[-4, -2, -3]} intensity={45} color="#22d3ee" />
      <pointLight position={[0, 4, -2]} intensity={40} color="#a855f7" />
      <pointLight position={[0, 0, 5]} intensity={20} color="#ffffff" />
    </>
  );
}

/**
 * Inner scene that pauses rendering when off-screen via Canvas frameloop.
 */
function Scene({ tier }: { tier: QualityTier }) {
  const settings = QUALITY_SETTINGS[tier];
  return (
    <>
      <StudioEnvironment resolution={settings.envResolution} />
      <Lighting />
      <CrystalCore tier={tier} />
      <Sparkles count={settings.sparkles} scale={6} size={1.5} speed={0.3} color="#9bb8ff" opacity={0.5} />
    </>
  );
}

class CrystalWebGLErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    recordRenderError("CrystalScene", error);
    updateRenderDiagnostics({ crystalStatus: "error" });
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function CrystalScene({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contextCleanupRef = useRef<(() => void) | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const qualityTier = useMemo<QualityTier>(() => detectQualityTier(), []);
  const quality = QUALITY_SETTINGS[qualityTier];

  useEffect(() => {
    const supported = probeWebGLSupport();
    setWebglSupported(supported);
    updateRenderDiagnostics({ crystalStatus: supported ? "webgl" : "fallback" });

    return () => {
      contextCleanupRef.current?.();
      contextCleanupRef.current = null;
    };
  }, []);

  // Pause the render loop when the canvas is fully off-screen.
  // Resume instantly when any part of it re-enters the viewport.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!webglSupported || contextLost) {
    return (
      <div
        ref={containerRef}
        className={className}
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(99, 102, 241, 0.22) 0%, rgba(34, 211, 238, 0.1) 45%, transparent 72%)",
        }}
      />
    );
  }

  return (
    <div ref={containerRef} className={className} aria-hidden="true">
      <CrystalWebGLErrorBoundary onError={() => setWebglSupported(false)}>
        <Canvas
          camera={{ position: [0, 0, 5], fov: 40 }}
          frameloop={isVisible ? "always" : "never"}
          dpr={quality.dpr}
          gl={{ antialias: quality.antialias, alpha: true, powerPreference: qualityTier === "low" ? "low-power" : "default" }}
          onCreated={({ gl }) => {
            contextCleanupRef.current?.();
            const dom = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              recordWebGLContextEvent("CrystalScene", "lost");
              updateRenderDiagnostics({ crystalStatus: "context-lost" });
              setContextLost(true);
            };
            const onRestored = () => {
              recordWebGLContextEvent("CrystalScene", "restored");
              updateRenderDiagnostics({ crystalStatus: "webgl" });
              setContextLost(false);
            };
            dom.addEventListener("webglcontextlost", onLost, false);
            dom.addEventListener("webglcontextrestored", onRestored, false);
            contextCleanupRef.current = () => {
              dom.removeEventListener("webglcontextlost", onLost, false);
              dom.removeEventListener("webglcontextrestored", onRestored, false);
            };
          }}
        >
          <Suspense fallback={null}>
            <Scene tier={qualityTier} />
          </Suspense>
        </Canvas>
      </CrystalWebGLErrorBoundary>
    </div>
  );
}
