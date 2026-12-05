import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, X, ExternalLink, RotateCcw } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from './folio-projects';
import {
  createHardcoverFrontTexture,
  createHardcoverBackTexture,
  createHardcoverSpineTexture,
  createPageBlockEdgesTexture,
  createSpreadLeftTexture,
  createSpreadRightTexture,
} from './FolioBookTextures';

const PAGE_W = 2.45;
const PAGE_H = 3.2;
const COVER_W = 2.58;
const COVER_H = 3.34;
const BOARD_T = 0.044;
const STACK_T = 0.088;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Generates an arched resting book page mesh extending from x = 0 (spine)
 * along +X (right page, flipX=1) or -X (left page, flipX=-1) with subtle paper dome.
 */
function createRestingPageGeometry(isLeft: boolean): THREE.BufferGeometry {
  const segX = 24;
  const segY = 2;
  const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segX, segY);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i); // -PAGE_W/2 .. +PAGE_W/2
    const rawY = pos.getY(i);
    const u = (rawX + PAGE_W * 0.5) / PAGE_W; // 0 .. 1 from left-to-right in plane

    if (isLeft) {
      // Map u=0 (fore-edge -> x=-PAGE_W) .. u=1 (spine -> x=0)
      const distFromSpine = 1 - u; // 1 at fore-edge, 0 at spine
      const arch = Math.sin(distFromSpine * Math.PI) * 0.075 + distFromSpine * 0.012;
      pos.setXYZ(i, -distFromSpine * PAGE_W, rawY, arch);
      uv.setXY(i, u, uv.getY(i));
    } else {
      // Map u=0 (spine -> x=0) .. u=1 (fore-edge -> x=+PAGE_W)
      const arch = Math.sin(u * Math.PI) * 0.075 + u * 0.012;
      pos.setXYZ(i, u * PAGE_W, rawY, arch);
      uv.setXY(i, u, uv.getY(i));
    }
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a pair of shared-vertex geometries for the deformable 3D turning leaf:
 * - frontGeo: UVs (0..1) for outgoing right page (FrontSide)
 * - backGeo: mirrored horizontal UVs (1..0) sharing the live vertex buffer for incoming left page (BackSide)
 */
function createTurningLeafGeometries(): {
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
  cols: number;
  rows: number;
  baseY: Float32Array;
  baseU: Float32Array;
} {
  const cols = 26;
  const rows = 14;
  const frontGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, cols, rows);
  const backGeo = frontGeo.clone();

  const fPos = frontGeo.attributes.position;
  const fUv = frontGeo.attributes.uv;
  const bUv = backGeo.attributes.uv;

  const baseY = new Float32Array(fPos.count);
  const baseU = new Float32Array(fPos.count);

  for (let i = 0; i < fPos.count; i++) {
    const u = (fPos.getX(i) + PAGE_W * 0.5) / PAGE_W; // 0 at spine .. 1 at fore-edge
    baseU[i] = u;
    baseY[i] = fPos.getY(i);
    fUv.setXY(i, u, fUv.getY(i));
    bUv.setXY(i, 1 - u, bUv.getY(i));
  }
  fUv.needsUpdate = true;
  bUv.needsUpdate = true;

  // Share the exact same Position attribute buffer so one deformation loop updates both sides
  backGeo.setAttribute('position', frontGeo.attributes.position);
  backGeo.setAttribute('normal', frontGeo.attributes.normal);

  return { frontGeo, backGeo, cols, rows, baseY, baseU };
}

interface BookSceneProps {
  isOpen: boolean;
  spreadIndex: number;
  dragTurnOffsetRef: React.MutableRefObject<number>;
  mobileSide: 'left' | 'right';
  tiltRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  onBookClick: () => void;
}

function InteractiveBookScene({
  isOpen,
  spreadIndex,
  dragTurnOffsetRef,
  mobileSide,
  tiltRef,
  reducedMotion,
  onBookClick,
}: BookSceneProps) {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const bookCenterRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const rightPageArchRef = useRef<THREE.Mesh>(null);
  const leftStackRef = useRef<THREE.Group>(null);
  const turningLeafGroupRef = useRef<THREE.Group>(null);

  const openValRef = useRef(isOpen ? 1 : 0);
  const animSpreadRef = useRef(spreadIndex);

  // Lazy-generate high-resolution textures once and update project pages asynchronously on image load
  const {
    frontCoverTex,
    backCoverTex,
    spineTex,
    edgesTex,
    leftTextures,
    rightTextures,
  } = useMemo(() => {
    const front = createHardcoverFrontTexture();
    const back = createHardcoverBackTexture();
    const spine = createHardcoverSpineTexture();
    const edges = createPageBlockEdgesTexture();
    const lefts = FOLIO_PROJECTS.map((p) => createSpreadLeftTexture(p, FOLIO_PROJECTS.length));
    const rights = FOLIO_PROJECTS.map((p) => createSpreadRightTexture(p));
    return {
      frontCoverTex: front,
      backCoverTex: back,
      spineTex: spine,
      edgesTex: edges,
      leftTextures: lefts,
      rightTextures: rights,
    };
  }, []);

  useEffect(() => {
    return () => {
      frontCoverTex.dispose();
      backCoverTex.dispose();
      spineTex.dispose();
      edgesTex.dispose();
      leftTextures.forEach((t) => t.dispose());
      rightTextures.forEach((t) => t.dispose());
    };
  }, [frontCoverTex, backCoverTex, spineTex, edgesTex, leftTextures, rightTextures]);

  // Pre-build physical materials
  const coverBoardMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0A101C',
        roughness: 0.62,
        metalness: 0.22,
      }),
    []
  );
  const frontCoverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frontCoverTex,
        roughness: 0.44,
        metalness: 0.34,
      }),
    [frontCoverTex]
  );
  const backCoverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: backCoverTex,
        roughness: 0.48,
        metalness: 0.28,
      }),
    [backCoverTex]
  );
  const spineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: spineTex,
        roughness: 0.5,
        metalness: 0.32,
      }),
    [spineTex]
  );
  const edgesMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: edgesTex,
        roughness: 0.86,
        metalness: 0.04,
      }),
    [edgesTex]
  );

  // Page materials switched smoothly per spread
  const staticLeftMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leftTextures[0],
        roughness: 0.82,
        metalness: 0.02,
      }),
    [leftTextures]
  );
  const staticRightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightTextures[0],
        roughness: 0.82,
        metalness: 0.02,
      }),
    [rightTextures]
  );
  const leafFrontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightTextures[0],
        roughness: 0.78,
        metalness: 0.02,
        side: THREE.FrontSide,
      }),
    [rightTextures]
  );
  const leafBackMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leftTextures[1] ?? leftTextures[0],
        roughness: 0.78,
        metalness: 0.02,
        side: THREE.BackSide,
      }),
    [leftTextures]
  );

  const restLeftGeo = useMemo(() => createRestingPageGeometry(true), []);
  const restRightGeo = useMemo(() => createRestingPageGeometry(false), []);
  const leaf = useMemo(() => createTurningLeafGeometries(), []);

  useEffect(() => {
    return () => {
      coverBoardMat.dispose();
      frontCoverMat.dispose();
      backCoverMat.dispose();
      spineMat.dispose();
      edgesMat.dispose();
      staticLeftMat.dispose();
      staticRightMat.dispose();
      leafFrontMat.dispose();
      leafBackMat.dispose();
      restLeftGeo.dispose();
      restRightGeo.dispose();
      leaf.frontGeo.dispose();
      leaf.backGeo.dispose();
    };
  }, [
    coverBoardMat,
    frontCoverMat,
    backCoverMat,
    spineMat,
    edgesMat,
    staticLeftMat,
    staticRightMat,
    leafFrontMat,
    leafBackMat,
    restLeftGeo,
    restRightGeo,
    leaf,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const isPortrait = size.width < 768;
    const aspect = size.width / Math.max(1, size.height);

    // 1. Smoothly animate open / close cover progress
    const targetOpen = isOpen ? 1 : 0;
    const openSpeed = reducedMotion ? 18 : 3.4;
    openValRef.current += (targetOpen - openValRef.current) * Math.min(1, dt * openSpeed);
    const openEased = easeInOutCubic(Math.max(0, Math.min(1, openValRef.current)));

    // Shift book center from closed spine-offset (-COVER_W/2) -> centered spine (0)
    if (bookCenterRef.current) {
      bookCenterRef.current.position.x = THREE.MathUtils.lerp(-COVER_W * 0.5, 0, openEased);
    }

    // Swing front hardcover cleanly 180 deg around left spine hinge AND seat pivot behind paper stack when open
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = THREE.MathUtils.lerp(0, -Math.PI, openEased);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(0.018, -STACK_T, openEased);
    }

    // Left paper stack appears gracefully once front cover swings past ~35%
    const leftVisible = openEased > 0.32;
    if (leftStackRef.current) {
      leftStackRef.current.visible = leftVisible;
      const grow = Math.max(0, Math.min(1, (openEased - 0.32) / 0.68));
      leftStackRef.current.scale.z = Math.max(0.05, grow);
    }
    if (rightPageArchRef.current) {
      rightPageArchRef.current.visible = openEased > 0.08;
    }

    // 2. Camera framing & responsive single/double-page positioning
    const closedCamZ = isPortrait ? 6.0 / Math.max(0.68, aspect * 1.45) : 5.75;
    const openCamZ = isPortrait ? 5.85 : 6.45;
    const openCamX = isPortrait ? (mobileSide === 'left' ? -PAGE_W * 0.5 : PAGE_W * 0.5) : 0;
    const targetCamX = THREE.MathUtils.lerp(0, openCamX, openEased);
    const targetCamZ = THREE.MathUtils.lerp(closedCamZ, openCamZ, openEased);

    state.camera.position.x += (targetCamX - state.camera.position.x) * Math.min(1, dt * 6);
    state.camera.position.y += (THREE.MathUtils.lerp(-0.08, -0.02, openEased) - state.camera.position.y) * Math.min(1, dt * 6);
    state.camera.position.z += (targetCamZ - state.camera.position.z) * Math.min(1, dt * 6);
    state.camera.lookAt(state.camera.position.x, -0.03, 0);

    // Subtle floating + hover parallax on closed cover; crisp stable angle while reading open spreads
    if (rootRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.055 * (1 - openEased);
      const closedRotY = -0.34 + tiltRef.current.x * 0.28 + (reducedMotion ? 0 : Math.sin(t * 0.55) * 0.06);
      const closedRotX = 0.14 - tiltRef.current.y * 0.16;
      const openRotY = tiltRef.current.x * 0.045;
      const openRotX = 0.1 - tiltRef.current.y * 0.035;

      rootRef.current.position.y = floatY;
      rootRef.current.rotation.y +=
        (THREE.MathUtils.lerp(closedRotY, openRotY, openEased) - rootRef.current.rotation.y) *
        Math.min(1, dt * 6.5);
      rootRef.current.rotation.x +=
        (THREE.MathUtils.lerp(closedRotX, openRotX, openEased) - rootRef.current.rotation.x) *
        Math.min(1, dt * 6.5);
    }

    // 3. Physical 3D Page Turning Animation around Central Spine
    const desiredSpread = spreadIndex + dragTurnOffsetRef.current;
    const clampedDesired = Math.max(0, Math.min(FOLIO_PROJECTS.length - 1, desiredSpread));
    const lerpSpeed = Math.abs(dragTurnOffsetRef.current) > 0.001 ? 16 : reducedMotion ? 20 : 5.2;
    animSpreadRef.current += (clampedDesired - animSpreadRef.current) * Math.min(1, dt * lerpSpeed);
    if (Math.abs(clampedDesired - animSpreadRef.current) < 0.0015 && Math.abs(dragTurnOffsetRef.current) < 0.001) {
      animSpreadRef.current = spreadIndex;
    }

    const lowIdx = Math.max(0, Math.min(FOLIO_PROJECTS.length - 1, Math.floor(animSpreadRef.current)));
    const highIdx = Math.min(FOLIO_PROJECTS.length - 1, lowIdx + 1);
    const rawFrac = animSpreadRef.current - lowIdx;
    const isTurning = openEased > 0.82 && rawFrac > 0.003 && rawFrac < 0.997 && lowIdx !== highIdx;

    if (isTurning) {
      // Static Left underneath stays at lowIdx; Static Right underneath already previews highIdx
      if (staticLeftMat.map !== leftTextures[lowIdx]) {
        staticLeftMat.map = leftTextures[lowIdx];
        staticLeftMat.needsUpdate = true;
      }
      if (staticRightMat.map !== rightTextures[highIdx]) {
        staticRightMat.map = rightTextures[highIdx];
        staticRightMat.needsUpdate = true;
      }
      if (leafFrontMat.map !== rightTextures[lowIdx]) {
        leafFrontMat.map = rightTextures[lowIdx];
        leafFrontMat.needsUpdate = true;
      }
      if (leafBackMat.map !== leftTextures[highIdx]) {
        leafBackMat.map = leftTextures[highIdx];
        leafBackMat.needsUpdate = true;
      }

      if (turningLeafGroupRef.current) {
        turningLeafGroupRef.current.visible = true;
      }

      // Deform curved turning sheet vertex-by-vertex cleanly around spine x=0
      const p = rawFrac;
      const baseAngle = p * Math.PI;
      const sinP = Math.sin(baseAngle);
      const posAttr = leaf.frontGeo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < posAttr.count; i++) {
        const u = leaf.baseU[i]; // 0 at spine .. 1 at outer fore-edge
        const y0 = leaf.baseY[i];
        const vNorm = y0 / (PAGE_H * 0.5); // -1..+1 top/bottom corner peel

        // Progressive lag bends the outer half of the paper gracefully during flip
        const lag = sinP * (0.44 * u * u + 0.08 * u * Math.max(0, -vNorm));
        const theta = Math.max(0, Math.min(Math.PI, baseAngle - lag));
        const r = u * PAGE_W;

        const restArch = Math.sin(u * Math.PI) * 0.075 + u * 0.012;
        const dynamicLift = sinP * Math.sin(u * Math.PI) * 0.11;

        const x = Math.cos(theta) * r;
        const z = Math.sin(theta) * r + restArch + dynamicLift;
        const y = y0 - sinP * u * 0.035 * Math.abs(vNorm);

        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
      leaf.frontGeo.computeVertexNormals();
    } else {
      const settledIdx = Math.round(animSpreadRef.current);
      if (staticLeftMat.map !== leftTextures[settledIdx]) {
        staticLeftMat.map = leftTextures[settledIdx];
        staticLeftMat.needsUpdate = true;
      }
      if (staticRightMat.map !== rightTextures[settledIdx]) {
        staticRightMat.map = rightTextures[settledIdx];
        staticRightMat.needsUpdate = true;
      }
      if (turningLeafGroupRef.current) {
        turningLeafGroupRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={rootRef}>
      <group
        ref={bookCenterRef}
        onClick={(e) => {
          if (!isOpen) {
            e.stopPropagation();
            onBookClick();
          }
        }}
      >
        {/* Spine hinge bridge */}
        <mesh position={[0, 0, -(STACK_T * 0.5 + BOARD_T * 0.5)]} material={spineMat} castShadow>
          <boxGeometry args={[BOARD_T * 1.4, COVER_H, STACK_T + BOARD_T * 2.1]} />
        </mesh>

        {/* Back hardcover board (Right half cradle) */}
        <mesh position={[COVER_W * 0.5, 0, -(STACK_T + BOARD_T * 0.5)]} material={[coverBoardMat, spineMat, coverBoardMat, coverBoardMat, coverBoardMat, backCoverMat]} castShadow receiveShadow>
          <boxGeometry args={[COVER_W, COVER_H, BOARD_T]} />
        </mesh>

        {/* Right static paper block (always visible for closed fore-edge) + curved top right page (open only) */}
        <group>
          <mesh position={[PAGE_W * 0.5, 0, -STACK_T * 0.5]} material={[edgesMat, edgesMat, edgesMat, edgesMat, edgesMat, edgesMat]} receiveShadow>
            <boxGeometry args={[PAGE_W, PAGE_H, STACK_T]} />
          </mesh>
          <mesh ref={rightPageArchRef} visible={false} position={[0, 0, 0.003]} geometry={restRightGeo} material={staticRightMat} receiveShadow />
        </group>

        {/* Left static paper block + curved top left page (revealed when cover opens) */}
        <group ref={leftStackRef} visible={false}>
          <mesh position={[-PAGE_W * 0.5, 0, -STACK_T * 0.5]} material={[edgesMat, edgesMat, edgesMat, edgesMat, edgesMat, edgesMat]} receiveShadow>
            <boxGeometry args={[PAGE_W, PAGE_H, STACK_T]} />
          </mesh>
          <mesh position={[0, 0, 0.003]} geometry={restLeftGeo} material={staticLeftMat} receiveShadow />
        </group>

        {/* Front hardcover hinged cleanly around central spine x = 0 */}
        <group ref={frontCoverPivotRef} position={[0, 0, 0.018]}>
          <mesh
            position={[COVER_W * 0.5, 0, BOARD_T * 0.5]}
            material={[coverBoardMat, spineMat, coverBoardMat, coverBoardMat, frontCoverMat, coverBoardMat]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[COVER_W, COVER_H, BOARD_T]} />
          </mesh>
        </group>

        {/* Deformable 3D curved turning leaf anchored at central spine x = 0 */}
        <group ref={turningLeafGroupRef} position={[0, 0, 0.012]} visible={false}>
          <mesh geometry={leaf.frontGeo} material={leafFrontMat} castShadow />
          <mesh geometry={leaf.backGeo} material={leafBackMat} castShadow />
        </group>
      </group>

      {/* Soft grounded shadow plane */}
      <mesh position={[0, -2.02, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 3.6]} />
        <meshBasicMaterial color="#020307" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Clean 2D/CSS 3D fallback if WebGL is disabled or fails to initialize.
 */
function Folio2DFallback({
  isOpen,
  spreadIndex,
  onOpen,
  onClose,
  onChangeSpread,
}: {
  isOpen: boolean;
  spreadIndex: number;
  onOpen: () => void;
  onClose: () => void;
  onChangeSpread: (i: number) => void;
}) {
  const project = FOLIO_PROJECTS[spreadIndex];

  if (!isOpen) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <button
          type="button"
          onClick={onOpen}
          className="group relative w-[260px] sm:w-[300px] h-[350px] sm:h-[400px] rounded-r-xl rounded-l-sm bg-gradient-to-br from-[#0D1525] via-[#070C16] to-[#04060B] border border-[#C5A46D]/45 shadow-2xl p-6 flex flex-col items-center justify-between text-center transition-transform duration-300 hover:-translate-y-2 cursor-pointer"
        >
          <span className="text-[10px] font-mono tracking-[0.26em] uppercase text-[#C5A46D]">
            Archival Monograph
          </span>
          <div>
            <img src="/duokarma-emblem.png" alt="DuoKarma Emblem" className="w-16 h-16 mx-auto mb-4 object-contain" />
            <div style={{ fontFamily: "'Fraunces', serif" }} className="text-3xl tracking-wider text-[#F4EFE4]">
              DUOKARMA
            </div>
            <div className="mt-1.5 text-[11px] font-mono tracking-[0.22em] uppercase text-[#C5A46D]">
              Project Folio
            </div>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#C5A46D] border-t border-[#C5A46D]/25 pt-3 w-full">
            Explore Our Work →
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1120px] mx-auto px-3 sm:px-6 py-4">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#292720]">
        <span className="text-xs font-mono tracking-widest uppercase text-[#C5A46D]">
          PROJECT {project.number} / {String(FOLIO_PROJECTS.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#070B13] bg-[#C5A46D] px-4 py-1.5 rounded-full font-semibold cursor-pointer"
        >
          <X size={13} />
          <span>Close Folio</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-[#292720] bg-[#F5F0E6] text-[#141519] shadow-2xl">
        <div className="p-6 sm:p-9 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D8CEBB]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8F6A34]">
              {project.category}
            </div>
            <h3 style={{ fontFamily: "'Fraunces', serif" }} className="text-3xl sm:text-4xl mt-2 mb-4 text-[#121316]">
              {project.name}
            </h3>
            <p className="text-sm leading-relaxed text-[#38352E] mb-6">{project.overview}</p>
            <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8F6A34] mb-2">
              Verified Capabilities
            </div>
            <ul className="space-y-2 mb-6">
              {project.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-[#1E1D19]">
                  <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ background: project.accentColor }} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#8F6A34] mb-2">
              Key Technologies
            </div>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span key={tech} className="text-xs font-mono px-3 py-1 rounded-full bg-[#EBE4D5] border border-[#D4C9B3] text-[#1D1B17]">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-9 bg-[#EFE9DC] flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {project.screenshots.map((src, i) => (
              <div key={src} className="rounded-xl overflow-hidden bg-[#0D1017] p-2 shadow-lg">
                <img
                  src={src}
                  alt={`${project.name} screenshot ${i + 1}`}
                  loading="lazy"
                  className="w-full h-auto rounded-lg object-cover"
                />
              </div>
            ))}
          </div>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target={project.liveUrl.startsWith('/') ? '_self' : '_blank'}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8F6A34] hover:text-[#121316]"
            >
              <span>Inspect Live System</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-5">
        <button
          type="button"
          disabled={spreadIndex === 0}
          onClick={() => onChangeSpread(Math.max(0, spreadIndex - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#292720] bg-[#11110F] text-xs font-mono uppercase text-[#EAE6DC] disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft size={14} /> Previous
        </button>
        <div className="flex gap-2">
          {FOLIO_PROJECTS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangeSpread(idx)}
              aria-label={`Project ${p.number}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === spreadIndex ? 'w-7 bg-[#C5A46D]' : 'w-2 bg-[#292720]'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          disabled={spreadIndex === FOLIO_PROJECTS.length - 1}
          onClick={() => onChangeSpread(Math.min(FOLIO_PROJECTS.length - 1, spreadIndex + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#292720] bg-[#11110F] text-xs font-mono uppercase text-[#EAE6DC] disabled:opacity-30 cursor-pointer"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export function FolioBook3D() {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('left');
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const dragTurnOffsetRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; active: boolean; lockedHorizontal: boolean }>({
    x: 0,
    y: 0,
    active: false,
    lockedHorizontal: false,
  });

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const currentProject: FolioProject = FOLIO_PROJECTS[spreadIndex];
  const totalProjects = FOLIO_PROJECTS.length;

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setMobileSide('left');
  }, []);

  const handleClose = useCallback(() => {
    dragTurnOffsetRef.current = 0;
    setIsOpen(false);
  }, []);

  const handleNext = useCallback(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobile && mobileSide === 'left') {
      setMobileSide('right');
      return;
    }
    if (spreadIndex < totalProjects - 1) {
      setSpreadIndex((s) => s + 1);
      if (isMobile) setMobileSide('left');
    }
  }, [mobileSide, spreadIndex, totalProjects]);

  const handlePrev = useCallback(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobile && mobileSide === 'right') {
      setMobileSide('left');
      return;
    }
    if (spreadIndex > 0) {
      setSpreadIndex((s) => s - 1);
      if (isMobile) setMobileSide('right');
    }
  }, [mobileSide, spreadIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, handleNext, handlePrev, handleClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true, lockedHorizontal: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    tiltRef.current = { x: nx, y: ny };

    if (!isOpen || !dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    if (!dragStartRef.current.lockedHorizontal && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      dragStartRef.current.lockedHorizontal = true;
    }
    if (dragStartRef.current.lockedHorizontal) {
      // Swiping left (dx < 0) advances page forward (+offset)
      const norm = -dx / Math.max(180, rect.width * 0.42);
      const clamped = Math.max(-1, Math.min(1, norm));
      if ((spreadIndex === 0 && clamped < 0) || (spreadIndex === totalProjects - 1 && clamped > 0)) {
        dragTurnOffsetRef.current = clamped * 0.15;
      } else {
        dragTurnOffsetRef.current = clamped;
      }
    }
  };

  const onPointerUp = () => {
    if (isOpen && dragStartRef.current.lockedHorizontal) {
      const offset = dragTurnOffsetRef.current;
      dragTurnOffsetRef.current = 0;
      if (offset > 0.22 && spreadIndex < totalProjects - 1) {
        setSpreadIndex((s) => s + 1);
        setMobileSide('left');
      } else if (offset < -0.22 && spreadIndex > 0) {
        setSpreadIndex((s) => s - 1);
        setMobileSide('left');
      }
    } else {
      dragTurnOffsetRef.current = 0;
    }
    dragStartRef.current.active = false;
    dragStartRef.current.lockedHorizontal = false;
  };

  if (!webglSupported) {
    return (
      <Folio2DFallback
        isOpen={isOpen}
        spreadIndex={spreadIndex}
        onOpen={handleOpen}
        onClose={handleClose}
        onChangeSpread={setSpreadIndex}
      />
    );
  }

  return (
    <div
      className="relative w-full h-[500px] sm:h-[560px] md:h-[600px] flex flex-col justify-between select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 78% 68% at 50% 46%, #0B1220 0%, #060911 52%, #030408 100%)',
        touchAction: isOpen ? 'pan-y' : 'manipulation',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Top Bar when Open: Spread Index, Live Project Link & Close Folio */}
      {isOpen && (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-7 pt-4 sm:pt-5">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#C5A46D]">
              PROJECT {currentProject.number} / {String(totalProjects).padStart(2, '0')}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#A6A197]">
              {currentProject.name} — {currentProject.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentProject.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target={currentProject.liveUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#F2EEE6] hover:text-[#C5A46D] px-3 py-1.5 rounded-full border border-[#292720] bg-[#0B101A]/90 transition-colors"
              >
                <span className="hidden sm:inline">Live App</span>
                <ExternalLink size={12} />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setSpreadIndex(0);
                setMobileSide('left');
              }}
              aria-label="First project"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#A6A197] hover:text-[#F2EEE6] px-3 py-1.5 rounded-full border border-[#292720] bg-[#0B101A]/90 transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>01</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#070B13] bg-[#C5A46D] hover:bg-[#D7BC8C] font-semibold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer shadow-md"
            >
              <X size={13} />
              <span>Close Folio</span>
            </button>
          </div>
        </div>
      )}

      {/* Full 3D Hardcover Book Stage */}
      <div className="relative flex-1 min-h-0 w-full">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, -0.05, 6.2], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className={`w-full h-full ${isOpen ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
        >
          <ambientLight intensity={0.95} color="#FAF4E8" />
          <directionalLight position={[2.4, 4.5, 7.2]} intensity={1.95} color="#FFF8EC" castShadow />
          <directionalLight position={[-4.2, 2.8, 4.5]} intensity={1.25} color="#D4AE72" />
          <directionalLight position={[0, -3.2, 3.8]} intensity={0.55} color="#8BA7D1" />

          <InteractiveBookScene
            isOpen={isOpen}
            spreadIndex={spreadIndex}
            dragTurnOffsetRef={dragTurnOffsetRef}
            mobileSide={mobileSide}
            tiltRef={tiltRef}
            reducedMotion={reducedMotion}
            onBookClick={handleOpen}
          />
        </Canvas>
      </div>

      {/* Bottom Controls Overlay */}
      <div className="relative z-20 flex items-center justify-center pb-5 px-4">
        {!isOpen ? (
          <button
            type="button"
            onClick={handleOpen}
            className="group inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#0C121E]/90 hover:bg-[#141D30] border border-[#C5A46D]/45 text-[11.5px] font-mono tracking-[0.22em] uppercase text-[#C5A46D] hover:text-[#F4EFE4] shadow-xl backdrop-blur-md transition-all cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D] animate-pulse" />
            <span>Explore Our Work</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-4 py-2 rounded-full bg-[#0B101A]/92 border border-[#292720] shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={handlePrev}
              disabled={spreadIndex === 0 && mobileSide === 'left'}
              aria-label="Previous Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#EAE6DC] hover:text-[#C5A46D] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
            >
              <ChevronLeft size={15} />
              <span>Prev</span>
            </button>

            <div className="flex items-center gap-1.5">
              {FOLIO_PROJECTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSpreadIndex(idx);
                    setMobileSide('left');
                  }}
                  aria-label={`Jump to ${p.name}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === spreadIndex ? 'w-7 bg-[#C5A46D]' : 'w-2 bg-[#2B3345] hover:bg-[#6E788C]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={
                spreadIndex === totalProjects - 1 &&
                (typeof window === 'undefined' || window.innerWidth >= 768 || mobileSide === 'right')
              }
              aria-label="Next Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#EAE6DC] hover:text-[#C5A46D] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>

            {/* Mobile Page Side Toggle (Info vs Interface Screenshot) */}
            <div className="flex md:hidden items-center border-l border-[#292720] pl-2.5 gap-1">
              <button
                type="button"
                onClick={() => setMobileSide('left')}
                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full cursor-pointer ${
                  mobileSide === 'left' ? 'bg-[#C5A46D] text-[#070B13] font-semibold' : 'text-[#A6A197]'
                }`}
              >
                Info
              </button>
              <button
                type="button"
                onClick={() => setMobileSide('right')}
                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full cursor-pointer ${
                  mobileSide === 'right' ? 'bg-[#C5A46D] text-[#070B13] font-semibold' : 'text-[#A6A197]'
                }`}
              >
                Visuals
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
