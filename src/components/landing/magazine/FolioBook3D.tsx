import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, RotateCcw } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from './folio-projects';
import {
  probeWebGLSupport,
  recordRenderError,
  recordWebGLContextEvent,
  updateRenderDiagnostics,
} from '@/lib/render-diagnostics';
import {
  TEX_PAGE_W,
  createHardcoverFrontTexture,
  createHardcoverBackTexture,
  createHardcoverSpineTexture,
  createPageBlockEdgesTexture,
  createSpreadLeftTexture,
  createSpreadRightTexture,
  createClosingLeftTexture,
  createClosingRightTexture,
  createSoftBookShadowTexture,
} from './FolioBookTextures';

const PAGE_W = 2.65;
const PAGE_H = 3.2;
const COVER_W = 2.78;
const COVER_H = 3.34;
const BOARD_T = 0.026;
const STACK_T = 0.046;

const CLOSING_SPREAD_INDEX = FOLIO_PROJECTS.length;
const TOTAL_SPREADS = FOLIO_PROJECTS.length + 1;
const BOOK_UNDER_CONSTRUCTION = true;

function UnavailableOverlay({
  visible,
  reducedMotion,
  onDismiss,
}: {
  visible: boolean;
  reducedMotion: boolean;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby="folio-unavailable-title"
          aria-describedby="folio-unavailable-desc"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.24, ease: 'easeOut' }}
          onClick={onDismiss}
          className="absolute inset-0 z-30 flex items-center justify-center px-4 bg-[#070B14]/65 backdrop-blur-[4px] cursor-pointer"
        >
          <motion.div
            initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[360px] w-full rounded-2xl border border-[#D4BE98]/30 bg-[#0D1322]/95 px-6 py-6 sm:px-7 sm:py-7 text-center shadow-[0_24px_56px_-16px_rgba(0,0,0,0.8)] cursor-default"
          >
            <div
              className="mx-auto mb-3.5 h-[1px] w-10 bg-[#D4BE98]/65"
              aria-hidden="true"
            />
            <h3
              id="folio-unavailable-title"
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-[22px] sm:text-[24px] font-normal tracking-[-0.015em] text-[#F5F1E8]"
            >
              Currently Unavailable
            </h3>
            <p
              id="folio-unavailable-desc"
              className="mt-2 text-[13.5px] sm:text-[14px] leading-[1.6] text-[#C8C3B8]"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              This experience is under development. Please check back soon.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Generates an arched resting book page mesh extending from x = 0 (spine)
 * along +X (right page) or -X (left page) with subtle paper dome.
 */
function createRestingPageGeometry(isLeft: boolean): THREE.BufferGeometry {
  const segX = 24;
  const segY = 2;
  const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segX, segY);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i);
    const u = (rawX + PAGE_W * 0.5) / PAGE_W;

    if (isLeft) {
      const distFromSpine = 1 - u;
      const arch = Math.sin(distFromSpine * Math.PI) * 0.075 + distFromSpine * 0.012;
      pos.setXYZ(i, -distFromSpine * PAGE_W, rawY, arch);
      uv.setXY(i, u, uv.getY(i));
    } else {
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
 * Generates a slim curved hairline ribbon hugging the resting right page
 * at canvas y = 640 (between headline and subheading) for the travelling gold line.
 */
function createClosingGoldLineGeometry(): THREE.BufferGeometry {
  const uStart = 148 / TEX_PAGE_W;
  const uEnd = (TEX_PAGE_W - 128) / TEX_PAGE_W;
  const worldY = (1 - 640 / 1600 - 0.5) * PAGE_H;
  const segX = 24;
  const lineH = 0.012;

  const geo = new THREE.PlaneGeometry(1, lineH, segX, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i) + 0.5; // 0 .. 1 along rule
    const rawY = pos.getY(i);
    const u = THREE.MathUtils.lerp(uStart, uEnd, t);
    const arch = Math.sin(u * Math.PI) * 0.075 + u * 0.012;
    pos.setXYZ(i, u * PAGE_W, worldY + rawY, arch + 0.008);
    uv.setXY(i, t, uv.getY(i));
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  return geo;
}

/**
 * Creates a pair of shared-vertex geometries for the deformable 3D turning leaf.
 */
function createTurningLeafGeometries(): {
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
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
    const u = (fPos.getX(i) + PAGE_W * 0.5) / PAGE_W;
    baseU[i] = u;
    baseY[i] = fPos.getY(i);
    fUv.setXY(i, u, fUv.getY(i));
    bUv.setXY(i, 1 - u, bUv.getY(i));
  }
  fUv.needsUpdate = true;
  bUv.needsUpdate = true;

  backGeo.setAttribute('position', frontGeo.attributes.position);
  backGeo.setAttribute('normal', frontGeo.attributes.normal);

  return { frontGeo, backGeo, baseY, baseU };
}

interface BookSceneProps {
  isOpen: boolean;
  spreadIndex: number;
  dragTurnOffsetRef: React.MutableRefObject<number>;
  tiltRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  onBookClick: () => void;
}

function InteractiveBookScene({
  isOpen,
  spreadIndex,
  dragTurnOffsetRef,
  tiltRef,
  reducedMotion,
  onBookClick,
}: BookSceneProps) {
  const { size, camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const bookCenterRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const rightPageArchRef = useRef<THREE.Mesh>(null);
  const leftStackRef = useRef<THREE.Group>(null);
  const turningLeafGroupRef = useRef<THREE.Group>(null);
  const closingLineRef = useRef<THREE.Mesh>(null);

  const openValRef = useRef(isOpen ? 1 : 0);
  const animSpreadRef = useRef(spreadIndex);
  const closingRevealRef = useRef(spreadIndex === CLOSING_SPREAD_INDEX ? 1 : 0);
  const lastClosingPaintRef = useRef(0);
  const closingBlankedRef = useRef(false);

  const {
    frontCoverTex,
    backCoverTex,
    spineTex,
    edgesTex,
    shadowTex,
    leftTextures,
    rightTextures,
    closingController,
  } = useMemo(() => {
    const front = createHardcoverFrontTexture();
    const back = createHardcoverBackTexture();
    const spine = createHardcoverSpineTexture();
    const edges = createPageBlockEdgesTexture();
    const shadow = createSoftBookShadowTexture();
    const projLefts = FOLIO_PROJECTS.map((p) =>
      createSpreadLeftTexture(p, FOLIO_PROJECTS.length)
    );
    const projRights = FOLIO_PROJECTS.map((p) => createSpreadRightTexture(p));
    const closeLeft = createClosingLeftTexture(FOLIO_PROJECTS.length);
    const closeRight = createClosingRightTexture();
    return {
      frontCoverTex: front,
      backCoverTex: back,
      spineTex: spine,
      edgesTex: edges,
      shadowTex: shadow,
      leftTextures: [...projLefts, closeLeft],
      rightTextures: [...projRights, closeRight.texture],
      closingController: closeRight,
    };
  }, []);

  useEffect(() => {
    return () => {
      frontCoverTex.dispose();
      backCoverTex.dispose();
      spineTex.dispose();
      edgesTex.dispose();
      shadowTex.dispose();
      leftTextures.forEach((t) => t.dispose());
      rightTextures.forEach((t) => t.dispose());
    };
  }, [frontCoverTex, backCoverTex, spineTex, edgesTex, shadowTex, leftTextures, rightTextures]);

  const coverBoardMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#201E1B',
        roughness: 0.68,
        metalness: 0.14,
      }),
    []
  );
  const frontCoverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frontCoverTex,
        roughness: 0.36,
        metalness: 0.48,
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
        roughness: 0.42,
        metalness: 0.45,
      }),
    [edgesTex]
  );

  const staticLeftMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leftTextures[0],
        roughness: 0.84,
        metalness: 0.02,
      }),
    [leftTextures]
  );
  const staticRightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightTextures[0],
        roughness: 0.84,
        metalness: 0.02,
      }),
    [rightTextures]
  );
  const leafFrontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightTextures[0],
        roughness: 0.8,
        metalness: 0.02,
        side: THREE.FrontSide,
      }),
    [rightTextures]
  );
  const leafBackMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leftTextures[1] ?? leftTextures[0],
        roughness: 0.8,
        metalness: 0.02,
        side: THREE.BackSide,
      }),
    [leftTextures]
  );

  const closingGoldLineMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float cycle = fract(uTime * 0.24);
            float head = mix(-0.18, 1.18, cycle);
            float dist = abs(vUv.x - head);
            float pulse = smoothstep(0.18, 0.0, dist);
            float edgeFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
            vec3 gold = mix(vec3(0.77, 0.64, 0.43), vec3(0.96, 0.88, 0.71), pulse);
            float alpha = pulse * edgeFade * uOpacity * 0.92;
            gl_FragColor = vec4(gold, alpha);
          }
        `,
      }),
    []
  );

  const restLeftGeo = useMemo(() => createRestingPageGeometry(true), []);
  const restRightGeo = useMemo(() => createRestingPageGeometry(false), []);
  const closingLineGeo = useMemo(() => createClosingGoldLineGeometry(), []);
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
      closingGoldLineMat.dispose();
      restLeftGeo.dispose();
      restRightGeo.dispose();
      closingLineGeo.dispose();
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
    closingGoldLineMat,
    restLeftGeo,
    restRightGeo,
    closingLineGeo,
    leaf,
  ]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const isPortrait = size.width < 768;
    const aspect = size.width / Math.max(1, size.height);
    const fovRad = ((camera as THREE.PerspectiveCamera).fov || 38) * (Math.PI / 180);
    const tanHalfFov = Math.tan(fovRad * 0.5);

    // 1. Open / close cover progress
    const targetOpen = isOpen ? 1 : 0;
    const openSpeed = reducedMotion ? 18 : 3.4;
    openValRef.current += (targetOpen - openValRef.current) * Math.min(1, dt * openSpeed);
    const openEased = easeInOutCubic(Math.max(0, Math.min(1, openValRef.current)));

    if (bookCenterRef.current) {
      bookCenterRef.current.position.x = THREE.MathUtils.lerp(-COVER_W * 0.5, 0, openEased);
    }

    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.y = THREE.MathUtils.lerp(0, -Math.PI, openEased);
      frontCoverPivotRef.current.position.z = THREE.MathUtils.lerp(0.018, -STACK_T, openEased);
    }

    const leftVisible = openEased > 0.32;
    if (leftStackRef.current) {
      leftStackRef.current.visible = leftVisible;
      const grow = Math.max(0, Math.min(1, (openEased - 0.32) / 0.68));
      leftStackRef.current.scale.z = Math.max(0.05, grow);
    }
    if (rightPageArchRef.current) {
      rightPageArchRef.current.visible = openEased > 0.08;
    }

    // 2. Dynamic aspect-aware camera framing: compact 40-45% smaller resting book, full open spread
    const closedCamZ = isPortrait ? 7.6 / Math.max(0.68, aspect * 1.45) : 7.8;
    const zForHeight = (COVER_H * 0.5) / (tanHalfFov * 0.91);
    const zForWidth = COVER_W / (tanHalfFov * Math.max(0.8, aspect) * 0.92);
    const openCamZ = isPortrait ? 5.25 : Math.max(zForHeight, zForWidth);
    const targetCamZ = THREE.MathUtils.lerp(closedCamZ, openCamZ, openEased);

    state.camera.position.x += (0 - state.camera.position.x) * Math.min(1, dt * 6);
    state.camera.position.y +=
      (THREE.MathUtils.lerp(-0.08, -0.01, openEased) - state.camera.position.y) *
      Math.min(1, dt * 6);
    state.camera.position.z += (targetCamZ - state.camera.position.z) * Math.min(1, dt * 6);
    state.camera.lookAt(state.camera.position.x, -0.02, 0);

    // Rest upright on the stone pedestal when closed; steady flat reading plane when open
    if (rootRef.current) {
      const floatY = 0;
      const closedRotY =
        -0.32 + tiltRef.current.x * 0.24 + (reducedMotion ? 0 : Math.sin(t * 0.55) * 0.045);
      const closedRotX = 0.08 - tiltRef.current.y * 0.12;
      const openRotY = tiltRef.current.x * 0.028;
      const openRotX = 0.042 - tiltRef.current.y * 0.022;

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
    const clampedDesired = Math.max(0, Math.min(TOTAL_SPREADS - 1, desiredSpread));
    const lerpSpeed = Math.abs(dragTurnOffsetRef.current) > 0.001 ? 16 : reducedMotion ? 20 : 5.2;
    animSpreadRef.current +=
      (clampedDesired - animSpreadRef.current) * Math.min(1, dt * lerpSpeed);
    if (
      Math.abs(clampedDesired - animSpreadRef.current) < 0.0015 &&
      Math.abs(dragTurnOffsetRef.current) < 0.001
    ) {
      animSpreadRef.current = spreadIndex;
    }

    const lowIdx = Math.max(0, Math.min(TOTAL_SPREADS - 1, Math.floor(animSpreadRef.current)));
    const highIdx = Math.min(TOTAL_SPREADS - 1, lowIdx + 1);
    const rawFrac = animSpreadRef.current - lowIdx;
    const isTurning = openEased > 0.82 && rawFrac > 0.003 && rawFrac < 0.997 && lowIdx !== highIdx;

    if (isTurning) {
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

      // Reset closing reveal while turning onto the closing spread
      if (highIdx === CLOSING_SPREAD_INDEX && !reducedMotion && !closingBlankedRef.current) {
        closingBlankedRef.current = true;
        closingRevealRef.current = 0;
        closingController.drawWithProgress(0);
      }

      const p = rawFrac;
      const baseAngle = p * Math.PI;
      const sinP = Math.sin(baseAngle);
      const posAttr = leaf.frontGeo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < posAttr.count; i++) {
        const u = leaf.baseU[i];
        const y0 = leaf.baseY[i];
        const vNorm = y0 / (PAGE_H * 0.5);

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

      // Leaving closing spread resets blank flag for next visit
      if (settledIdx !== CLOSING_SPREAD_INDEX) {
        closingBlankedRef.current = false;
      }
    }

    // 4. Staggered reveal + travelling gold line on closing page
    const onClosingSettled =
      openEased > 0.85 &&
      !isTurning &&
      Math.round(animSpreadRef.current) === CLOSING_SPREAD_INDEX;

    if (onClosingSettled) {
      if (reducedMotion) {
        if (closingRevealRef.current < 1) {
          closingRevealRef.current = 1;
          closingController.drawWithProgress(1);
        }
      } else if (closingRevealRef.current < 1) {
        closingRevealRef.current = Math.min(1, closingRevealRef.current + dt / 1.55);
        if (t - lastClosingPaintRef.current > 0.032 || closingRevealRef.current >= 1) {
          lastClosingPaintRef.current = t;
          closingController.drawWithProgress(closingRevealRef.current);
        }
      }
    }

    const showClosingLine =
      openEased > 0.85 &&
      ((isTurning && highIdx === CLOSING_SPREAD_INDEX && rawFrac > 0.6) || onClosingSettled);

    if (closingLineRef.current) {
      closingLineRef.current.visible = showClosingLine && !reducedMotion;
      closingGoldLineMat.uniforms.uTime.value = t;
      closingGoldLineMat.uniforms.uOpacity.value = onClosingSettled
        ? Math.min(1, Math.max(0, (closingRevealRef.current - 0.18) / 0.35))
        : 0;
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

        {/* Back hardcover board */}
        <mesh
          position={[COVER_W * 0.5, 0, -(STACK_T + BOARD_T * 0.5)]}
          material={[coverBoardMat, spineMat, coverBoardMat, coverBoardMat, coverBoardMat, backCoverMat]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[COVER_W, COVER_H, BOARD_T]} />
        </mesh>

        {/* Right static paper block + curved top right page */}
        <group>
          <mesh
            position={[PAGE_W * 0.5, 0, -STACK_T * 0.5]}
            material={[edgesMat, edgesMat, edgesMat, edgesMat, edgesMat, edgesMat]}
            receiveShadow
          >
            <boxGeometry args={[PAGE_W, PAGE_H, STACK_T]} />
          </mesh>
          <mesh
            ref={rightPageArchRef}
            visible={false}
            position={[0, 0, 0.003]}
            geometry={restRightGeo}
            material={staticRightMat}
            receiveShadow
          />
          <mesh
            ref={closingLineRef}
            visible={false}
            position={[0, 0, 0.003]}
            geometry={closingLineGeo}
            material={closingGoldLineMat}
          />
        </group>

        {/* Left static paper block + curved top left page */}
        <group ref={leftStackRef} visible={false}>
          <mesh
            position={[-PAGE_W * 0.5, 0, -STACK_T * 0.5]}
            material={[edgesMat, edgesMat, edgesMat, edgesMat, edgesMat, edgesMat]}
            receiveShadow
          >
            <boxGeometry args={[PAGE_W, PAGE_H, STACK_T]} />
          </mesh>
          <mesh
            position={[0, 0, 0.003]}
            geometry={restLeftGeo}
            material={staticLeftMat}
            receiveShadow
          />
        </group>

        {/* Front hardcover hinged around spine x = 0 */}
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

        {/* Deformable 3D curved turning leaf */}
        <group ref={turningLeafGroupRef} position={[0, 0, 0.012]} visible={false}>
          <mesh geometry={leaf.frontGeo} material={leafFrontMat} castShadow />
          <mesh geometry={leaf.backGeo} material={leafBackMat} castShadow />
        </group>
      </group>

      {/* Grounded natural soft shadow */}
      <mesh position={[0, -1.86, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[isOpen ? 7.6 : 4.6, isOpen ? 3.4 : 2.6]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={isOpen ? 0.52 : 0.44} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Readable single-page mobile folio reader (< 768px when open) so mobile
 * visitors get crisp typography and aspect-preserved screenshots without
 * squinting at WebGL textures.
 */
function MobileFolioReader({
  spreadIndex,
  mobileSide,
  reducedMotion,
  onSelectSide,
  onPrev,
  onNext,
  onSelectSpread,
  onClose,
}: {
  spreadIndex: number;
  mobileSide: 'left' | 'right';
  reducedMotion: boolean;
  onSelectSide: (side: 'left' | 'right') => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectSpread: (idx: number) => void;
  onClose: () => void;
}) {
  const isClosing = spreadIndex === CLOSING_SPREAD_INDEX;
  const project: FolioProject | null = isClosing ? null : FOLIO_PROJECTS[spreadIndex];
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <div
      className="w-full px-3.5 py-4 sm:px-5 flex flex-col gap-3.5 rounded-xl"
      style={{
        background: '#FAF7F0',
        border: '1px solid #DFD6C6',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#8C7250]">
          {isClosing
            ? 'EPILOGUE · CLOSING PAGE'
            : `PROJECT ${project!.number} / ${String(FOLIO_PROJECTS.length).padStart(2, '0')}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F5F1E8] bg-[#1E1D1B] font-medium px-3 py-1.5 rounded-full cursor-pointer"
          >
            <X size={12} />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Single-Page Switcher for Project Spreads */}
      {!isClosing && (
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#EAE3D5] border border-[#DFD6C6]">
          <button
            type="button"
            onClick={() => onSelectSide('left')}
            className={`py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mobileSide === 'left'
                ? 'bg-[#1E1D1B] text-[#F5F1E8] font-medium'
                : 'text-[#5A564E]'
            }`}
          >
            Project Info
          </button>
          <button
            type="button"
            onClick={() => onSelectSide('right')}
            className={`py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mobileSide === 'right'
                ? 'bg-[#1E1D1B] text-[#F5F1E8] font-medium'
                : 'text-[#5A564E]'
            }`}
          >
            Visual Showcase
          </button>
        </div>
      )}

      {/* Active Single Page Card */}
      <AnimatePresence mode="wait">
        {isClosing ? (
          <motion.div
            key="mobile-closing"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-xl border border-[#DFD6C6] px-6 py-9 flex flex-col justify-between min-h-[440px]"
            style={{
              background: 'linear-gradient(180deg, #EFE8DA 0%, #EAE2D1 100%)',
            }}
          >
            <div>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05 }}
                className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8C7250] mb-4"
              >
                Epilogue // Continuous Engineering
              </motion.div>

              <motion.h3
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-[28px] leading-[1.15] font-normal text-[#1E1D1B] mb-6"
              >
                The next chapter is being engineered.
              </motion.h3>

              <div className="relative h-px w-full bg-[#8C7250]/30 overflow-hidden mb-6" />

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-[18px] italic text-[#8C7250] mb-4"
              >
                And we&apos;re just getting started.
              </motion.p>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.42 }}
                className="text-[14.5px] leading-[1.65] text-[#5A564E]"
              >
                New ideas. New platforms. New possibilities. Our work continues beyond these pages.
              </motion.p>
            </div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.56 }}
              className="pt-6 mt-8 border-t border-[#D4CBB8] space-y-1.5"
            >
              <div className="text-xs font-mono font-semibold tracking-[0.2em] text-[#1E1D1B]">
                DUOKARMA
              </div>
              <div className="text-[11px] font-mono tracking-[0.16em] text-[#8C7250]">
                YOUR VISION, ENGINEERED.
              </div>
              <div className="text-[10.5px] font-mono tracking-[0.14em] text-[#5A564E] pt-1">
                END OF FOLIO · MORE IN DEVELOPMENT
              </div>
            </motion.div>
          </motion.div>
        ) : mobileSide === 'left' ? (
          <motion.div
            key={`mobile-left-${project!.id}`}
            initial={reducedMotion ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: 10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] text-[#1A1917] p-6 shadow-sm"
          >
            <div className="pb-3 border-b border-[#1A1917]/15 text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340]">
              PROJECT {project!.number} / {String(FOLIO_PROJECTS.length).padStart(2, '0')} ·{' '}
              <span className="text-[#4A4640]">{project!.category}</span>
            </div>
            <div className="h-[3px] w-12 bg-[#7D6340] mb-5" />

            <h3
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-[30px] leading-[1.12] font-medium text-[#1A1917] mb-5"
            >
              {project!.name}
            </h3>

            <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-1.5">
              Overview
            </div>
            <p className="text-[15px] leading-[1.68] text-[#24221F] mb-5">
              {project!.overview}
            </p>

            <div className="border-t border-[#1A1917]/12 pt-4 mb-5">
              <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-2.5">
                Capabilities
              </div>
              <ul className="space-y-2.5">
                {project!.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14.5px] leading-[1.55] font-medium text-[#1A1917]">
                    <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-[#7D6340]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#1A1917]/12 pt-4 mb-5">
              <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-2.5">
                Key Technologies
              </div>
              <div className="flex flex-wrap gap-2">
                {project!.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono font-medium px-3 py-1 rounded-full bg-[#EFE9DC] border border-[#7D6340]/45 text-[#1A1917]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#1A1917]/12 flex items-center justify-between text-[11px] font-mono text-[#2C2A26]">
              <span>{project!.liveUrl ? project!.liveUrl.replace(/^https?:\/\//, '') : 'DUOKARMA ARCHIVE'}</span>
              <span>PAGE {String((parseInt(project!.number, 10) || 1) * 2 - 1).padStart(2, '0')}</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`mobile-right-${project!.id}`}
            initial={reducedMotion ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-[#E5E3DD] bg-[#FFFFFF] text-[#1A1917] p-5 shadow-sm"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1A1917]/15">
              <span className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340]">
                Interface &amp; Visual Showcase
              </span>
              <span className="text-[11px] font-mono font-medium text-[#1A1917]">
                {project!.number} · {project!.name}
              </span>
            </div>
            <div className="h-[3px] w-12 bg-[#7D6340] mb-4" />

            <div className="rounded-xl border border-[#E5E3DD] bg-[#F5F4F0] p-3 space-y-3">
              {project!.screenshots.map((src, i) => (
                <div
                  key={src}
                  className="rounded-lg overflow-hidden border border-[#1A1917]/15 bg-[#FAF7F0]"
                >
                  <img
                    src={src}
                    alt={`${project!.name} screenshot ${i + 1}`}
                    className="w-full h-auto block object-contain"
                  />
                </div>
              ))}

              <div className="pt-2.5 border-t border-[#1A1917]/12">
                <div className="text-[10.5px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340] mb-1">
                  FIG. {project!.number} · {project!.category}
                </div>
                <p className="text-[13.5px] leading-[1.55] text-[#24221F]">
                  {project!.name} production interface — engineered with{' '}
                  {project!.stack.slice(0, 3).join(', ')}.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#1A1917]/12 flex items-center justify-between text-[11px] font-mono text-[#2C2A26]">
              <span>DUOKARMA ENGINEERING FOLIO</span>
              <span>PAGE {String((parseInt(project!.number, 10) || 1) * 2).padStart(2, '0')}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-[#FAF7F0] border border-[#DFD6C6]">
        <button
          type="button"
          onClick={onPrev}
          disabled={spreadIndex === 0 && mobileSide === 'left'}
          aria-label="Previous Page"
          className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#1E1D1B] disabled:opacity-25 px-2 py-1 cursor-pointer"
        >
          <ChevronLeft size={15} />
          <span>Prev</span>
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_SPREADS }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSpread(idx)}
              aria-label={
                idx === CLOSING_SPREAD_INDEX
                  ? 'Closing Page'
                  : `Jump to ${FOLIO_PROJECTS[idx].name}`
              }
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === spreadIndex ? 'w-6 bg-[#8C7250]' : 'w-2 bg-[#D6CCB9]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={spreadIndex === CLOSING_SPREAD_INDEX}
          aria-label="Next Page"
          className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#1E1D1B] disabled:opacity-25 px-2 py-1 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

/**
 * Clean 2D fallback if WebGL is disabled or fails to initialize.
 */
function Folio2DFallback({
  isOpen,
  spreadIndex,
  showUnavailable,
  reducedMotion,
  onDismissUnavailable,
  onOpen,
  onClose,
  onChangeSpread,
}: {
  isOpen: boolean;
  spreadIndex: number;
  showUnavailable: boolean;
  reducedMotion: boolean;
  onDismissUnavailable: () => void;
  onOpen: () => void;
  onClose: () => void;
  onChangeSpread: (i: number) => void;
}) {
  const isClosing = spreadIndex === CLOSING_SPREAD_INDEX;
  const project = isClosing ? null : FOLIO_PROJECTS[spreadIndex];

  if (!isOpen) {
    return (
      <div className="relative flex flex-col items-center justify-center py-8 px-4">
        <button
          type="button"
          onClick={onOpen}
          className="group relative w-[184px] sm:w-[204px] h-[240px] sm:h-[268px] rounded-r-xl rounded-l-sm bg-gradient-to-br from-[#25231F] to-[#181614] border border-[#B59B74]/35 shadow-[0_18px_40px_-14px_rgba(30,29,27,0.38)] p-5 flex flex-col items-center justify-between text-center transition-transform duration-300 hover:-translate-y-1.5 cursor-pointer"
        >
          <span className="text-[9px] font-mono tracking-[0.24em] uppercase text-[#B59B74]">
            Selected Work
          </span>
          <div>
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma Emblem"
              className="w-11 h-11 mx-auto mb-3 object-contain rounded-lg"
            />
            <div
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-2xl tracking-wide text-[#F5F1E8]"
            >
              DuoKarma
            </div>
            <div className="mt-1 text-[10.5px] font-sans text-[#C6BEB0]">
              Engineering Folio
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#B59B74] border-t border-[#B59B74]/25 pt-2.5 w-full">
            Explore Our Work →
          </span>
        </button>
        <UnavailableOverlay
          visible={showUnavailable}
          reducedMotion={reducedMotion}
          onDismiss={onDismissUnavailable}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1140px] mx-auto px-3 sm:px-6 py-4">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DFD6C6]">
        <span className="text-xs font-mono tracking-widest uppercase text-[#8C7250]">
          {isClosing
            ? 'EPILOGUE · CLOSING PAGE'
            : `PROJECT ${project!.number} / ${String(FOLIO_PROJECTS.length).padStart(2, '0')}`}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#F5F1E8] bg-[#1E1D1B] hover:bg-[#33302B] px-4 py-1.5 rounded-full font-medium cursor-pointer"
        >
          <X size={13} />
          <span>Close Folio</span>
        </button>
      </div>

      {isClosing ? (
        <div
          className="rounded-xl overflow-hidden border border-[#DFD6C6] p-8 sm:p-14 min-h-[440px] flex flex-col justify-between"
          style={{
            background: 'linear-gradient(180deg, #EFE8DA 0%, #EAE2D1 100%)',
          }}
        >
          <div className="max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#8C7250] mb-5">
              Epilogue // Continuous Engineering
            </div>
            <h3
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-3xl sm:text-5xl font-normal text-[#1E1D1B] leading-[1.15] mb-6"
            >
              The next chapter is being engineered.
            </h3>
            <div className="h-px w-full bg-[#8C7250]/30 mb-6" />
            <p
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-xl sm:text-2xl italic text-[#8C7250] mb-4"
            >
              And we&apos;re just getting started.
            </p>
            <p className="text-base leading-relaxed text-[#5A564E]">
              New ideas. New platforms. New possibilities. Our work continues beyond these pages.
            </p>
          </div>
          <div className="pt-6 mt-10 border-t border-[#D4CBB8] space-y-1">
            <div className="text-sm font-mono font-semibold tracking-[0.2em] text-[#1E1D1B]">
              DUOKARMA
            </div>
            <div className="text-xs font-mono tracking-[0.16em] text-[#8C7250]">
              YOUR VISION, ENGINEERED.
            </div>
            <div className="text-[11px] font-mono tracking-[0.14em] text-[#5A564E] pt-1">
              END OF FOLIO · MORE IN DEVELOPMENT
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-[#E5E3DD] bg-[#FFFFFF] text-[#1A1917] shadow-[0_18px_45px_-18px_rgba(20,20,19,0.12)]">
          <div className="p-7 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#1A1917]/12">
            <div>
              <div className="pb-3 border-b border-[#1A1917]/15 text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340]">
                PROJECT {project!.number} / {String(FOLIO_PROJECTS.length).padStart(2, '0')} ·{' '}
                <span className="text-[#4A4640]">{project!.category}</span>
              </div>
              <div className="h-[3px] w-12 bg-[#7D6340] mb-5" />

              <h3
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-3xl sm:text-[40px] leading-[1.12] font-medium mb-5 text-[#1A1917]"
              >
                {project!.name}
              </h3>

              <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-1.5">
                Overview
              </div>
              <p className="text-[15.5px] leading-[1.68] text-[#24221F] mb-6">
                {project!.overview}
              </p>
              <div className="border-t border-[#1A1917]/12 pt-4 mb-6">
                <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-3">
                  Capabilities
                </div>
                <ul className="space-y-2.5">
                  {project!.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[14.5px] leading-[1.55] font-medium text-[#1A1917]">
                      <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-[#7D6340]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <div className="border-t border-[#1A1917]/12 pt-4 mb-6">
                <div className="text-[11px] font-mono font-medium uppercase tracking-[0.16em] text-[#7D6340] mb-2.5">
                  Key Technologies
                </div>
                <div className="flex flex-wrap gap-2">
                  {project!.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs font-mono font-medium px-3 py-1 rounded-full bg-[#EFE9DC] border border-[#7D6340]/45 text-[#1A1917]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#1A1917]/12 flex items-center justify-between text-[11px] font-mono text-[#2C2A26]">
                <span>{project!.liveUrl ? project!.liveUrl.replace(/^https?:\/\//, '') : 'DUOKARMA ARCHIVE'}</span>
                <span>PAGE {String((parseInt(project!.number, 10) || 1) * 2 - 1).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-10 bg-[#FFFFFF] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#1A1917]/15">
                <span className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340]">
                  Interface &amp; Visual Showcase
                </span>
                <span className="text-[11px] font-mono font-medium text-[#1A1917]">
                  {project!.number} · {project!.name}
                </span>
              </div>
              <div className="h-[3px] w-12 bg-[#7D6340] mb-5" />

              <div className="rounded-xl border border-[#E5E3DD] bg-[#F5F4F0] p-3.5 space-y-3">
                {project!.screenshots.map((src, i) => (
                  <div
                    key={src}
                    className="rounded-lg overflow-hidden border border-[#1A1917]/15 bg-[#FAF7F0]"
                  >
                    <img
                      src={src}
                      alt={`${project!.name} screenshot ${i + 1}`}
                      loading="lazy"
                      className="w-full h-auto block object-contain"
                    />
                  </div>
                ))}
                <div className="pt-2.5 border-t border-[#1A1917]/12">
                  <div className="text-[10.5px] font-mono font-medium uppercase tracking-[0.14em] text-[#7D6340] mb-1">
                    FIG. {project!.number} · {project!.category}
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[#24221F]">
                    {project!.name} production interface — engineered with{' '}
                    {project!.stack.slice(0, 3).join(', ')}.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1A1917]/12 flex items-center justify-between gap-4">
              <span className="text-[11px] font-mono text-[#2C2A26]">DUOKARMA ENGINEERING FOLIO</span>
              <span className="text-[11px] font-mono text-[#2C2A26]">
                PAGE {String((parseInt(project!.number, 10) || 1) * 2).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-5">
        <button
          type="button"
          disabled={spreadIndex === 0}
          onClick={() => onChangeSpread(Math.max(0, spreadIndex - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFD6C6] bg-[#FAF7F0] text-xs font-mono uppercase text-[#1E1D1B] disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft size={14} /> Previous
        </button>
        <div className="flex gap-2">
          {Array.from({ length: TOTAL_SPREADS }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChangeSpread(idx)}
              aria-label={
                idx === CLOSING_SPREAD_INDEX
                  ? 'Closing Page'
                  : `Project ${FOLIO_PROJECTS[idx].number}`
              }
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === spreadIndex ? 'w-7 bg-[#8C7250]' : 'w-2 bg-[#D6CCB9]'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          disabled={spreadIndex === TOTAL_SPREADS - 1}
          onClick={() => onChangeSpread(Math.min(TOTAL_SPREADS - 1, spreadIndex + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFD6C6] bg-[#FAF7F0] text-xs font-mono uppercase text-[#1E1D1B] disabled:opacity-30 cursor-pointer"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

class FolioWebGLErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    recordRenderError('FolioBook3D', error);
    updateRenderDiagnostics({ folio3dStatus: 'error' });
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function FolioBook3D() {
  const [isOpen, setIsOpen] = useState(false);
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('left');
  const [isMobile, setIsMobile] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const contextCleanupRef = useRef<(() => void) | null>(null);
  const dragTurnOffsetRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; active: boolean; lockedHorizontal: boolean }>({
    x: 0,
    y: 0,
    active: false,
    lockedHorizontal: false,
  });

  useEffect(() => {
    const supported = probeWebGLSupport();
    setWebglSupported(supported);
    updateRenderDiagnostics({ folio3dStatus: supported ? 'webgl' : '2d-fallback' });

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mqReduced.matches);
    const onReducedChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqReduced.addEventListener('change', onReducedChange);

    const mqMobile = window.matchMedia('(max-width: 767px)');
    setIsMobile(mqMobile.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mqMobile.addEventListener('change', onMobileChange);

    return () => {
      mqReduced.removeEventListener('change', onReducedChange);
      mqMobile.removeEventListener('change', onMobileChange);
      contextCleanupRef.current?.();
      contextCleanupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { rootMargin: '120px 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [webglSupported, contextLost]);

  const isClosing = spreadIndex === CLOSING_SPREAD_INDEX;
  const currentProject: FolioProject | null = isClosing ? null : FOLIO_PROJECTS[spreadIndex];
  const totalProjects = FOLIO_PROJECTS.length;

  const handleOpen = useCallback(() => {
    if (BOOK_UNDER_CONSTRUCTION) {
      setShowUnavailable(true);
      return;
    }
    setIsOpen(true);
    setMobileSide('left');
  }, []);

  useEffect(() => {
    if (!showUnavailable) return;
    const timer = window.setTimeout(() => setShowUnavailable(false), 4000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUnavailable(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [showUnavailable]);

  const handleClose = useCallback(() => {
    dragTurnOffsetRef.current = 0;
    setIsOpen(false);
  }, []);

  const handleNext = useCallback(() => {
    if (isMobile && !isClosing && mobileSide === 'left') {
      setMobileSide('right');
      return;
    }
    if (spreadIndex < TOTAL_SPREADS - 1) {
      setSpreadIndex((s) => s + 1);
      if (isMobile) setMobileSide('left');
    }
  }, [isMobile, isClosing, mobileSide, spreadIndex]);

  const handlePrev = useCallback(() => {
    if (isMobile && !isClosing && mobileSide === 'right') {
      setMobileSide('left');
      return;
    }
    if (spreadIndex > 0) {
      setSpreadIndex((s) => s - 1);
      if (isMobile) setMobileSide('right');
    }
  }, [isMobile, isClosing, mobileSide, spreadIndex]);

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
      const norm = -dx / Math.max(180, rect.width * 0.42);
      const clamped = Math.max(-1, Math.min(1, norm));
      if ((spreadIndex === 0 && clamped < 0) || (spreadIndex === TOTAL_SPREADS - 1 && clamped > 0)) {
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
      if (offset > 0.22 && spreadIndex < TOTAL_SPREADS - 1) {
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

  if (!webglSupported || contextLost) {
    return (
      <Folio2DFallback
        isOpen={isOpen}
        spreadIndex={spreadIndex}
        showUnavailable={showUnavailable}
        reducedMotion={reducedMotion}
        onDismissUnavailable={() => setShowUnavailable(false)}
        onOpen={handleOpen}
        onClose={handleClose}
        onChangeSpread={setSpreadIndex}
      />
    );
  }

  // On mobile when open, render the crisp single-page archival reader
  if (isOpen && isMobile) {
    return (
      <MobileFolioReader
        spreadIndex={spreadIndex}
        mobileSide={mobileSide}
        reducedMotion={reducedMotion}
        onSelectSide={setMobileSide}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelectSpread={(idx) => {
          setSpreadIndex(idx);
          setMobileSide('left');
        }}
        onClose={handleClose}
      />
    );
  }

  return (
    <div
      className={`relative w-full flex flex-col justify-between select-none overflow-hidden transition-[height] duration-500 ease-out ${
        isOpen
          ? 'h-[480px] sm:h-[540px] md:h-[600px]'
          : 'h-[320px] sm:h-[360px] md:h-[400px]'
      }`}
      style={{
        background: 'transparent',
        touchAction: isOpen ? 'pan-y' : 'manipulation',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Top Bar when Open */}
      {isOpen && (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 pt-2">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#D4BE98]">
              {isClosing
                ? 'EPILOGUE · CLOSING PAGE'
                : `PROJECT ${currentProject!.number} / ${String(totalProjects).padStart(2, '0')}`}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#B8BCC4]">
              {isClosing
                ? 'DUOKARMA — The Next Chapter'
                : `${currentProject!.name} — ${currentProject!.category}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSpreadIndex(0);
                setMobileSide('left');
              }}
              aria-label="First project"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#E4E1DA] hover:text-white px-3 py-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>01</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#181715] bg-[#F5F1E8] hover:bg-white font-medium px-3.5 py-1.5 rounded-full transition-colors cursor-pointer shadow-sm"
            >
              <X size={13} />
              <span>Close Folio</span>
            </button>
          </div>
        </div>
      )}

      {/* Centered 3D Hardcover Book Stage */}
      <div
        ref={stageRef}
        role={!isOpen ? 'button' : undefined}
        tabIndex={!isOpen ? 0 : undefined}
        aria-label={!isOpen ? 'Open DuoKarma Engineering Book' : undefined}
        onKeyDown={(e) => {
          if (!isOpen && !showUnavailable && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleOpen();
          }
        }}
        className="relative flex-1 min-h-0 w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE98]/60 rounded-xl"
      >
        <FolioWebGLErrorBoundary onError={() => setWebglSupported(false)}>
          <Canvas
            shadows
            dpr={[1, 2]}
            frameloop={isInView ? 'always' : 'demand'}
            camera={{ position: [0, -0.04, 7.8], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
            onCreated={({ gl }) => {
              contextCleanupRef.current?.();
              const dom = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                recordWebGLContextEvent('FolioBook3D', 'lost');
                updateRenderDiagnostics({ folio3dStatus: 'context-lost' });
                setContextLost(true);
              };
              const onRestored = () => {
                recordWebGLContextEvent('FolioBook3D', 'restored');
                updateRenderDiagnostics({ folio3dStatus: 'webgl' });
                setContextLost(false);
              };
              dom.addEventListener('webglcontextlost', onLost, false);
              dom.addEventListener('webglcontextrestored', onRestored, false);
              contextCleanupRef.current = () => {
                dom.removeEventListener('webglcontextlost', onLost, false);
                dom.removeEventListener('webglcontextrestored', onRestored, false);
              };
            }}
            className={`w-full h-full ${isOpen ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
          >
            <ambientLight intensity={1.2} color="#FFFBF4" />
            <directionalLight position={[-3.4, 5.2, 6.8]} intensity={2.1} color="#FFEBCD" castShadow />
            <directionalLight position={[4.0, 2.6, 4.2]} intensity={0.85} color="#DFC8A2" />
            <directionalLight position={[0, -2.8, 3.6]} intensity={0.35} color="#EFE8DA" />

            <InteractiveBookScene
              isOpen={isOpen}
              spreadIndex={spreadIndex}
              dragTurnOffsetRef={dragTurnOffsetRef}
              tiltRef={tiltRef}
              reducedMotion={reducedMotion}
              onBookClick={handleOpen}
            />
          </Canvas>
        </FolioWebGLErrorBoundary>
      </div>

      <UnavailableOverlay
        visible={showUnavailable}
        reducedMotion={reducedMotion}
        onDismiss={() => setShowUnavailable(false)}
      />

      {/* Bottom Controls Overlay */}
      {isOpen && (
        <div className="relative z-20 flex items-center justify-center pt-2 pb-1 px-4">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-4 py-2 rounded-full bg-[#1B1D22]/85 border border-white/[0.12] shadow-[0_14px_32px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md">
            <button
              type="button"
              onClick={handlePrev}
              disabled={spreadIndex === 0}
              aria-label="Previous Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#EAE6DD] hover:text-[#D4BE98] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
            >
              <ChevronLeft size={15} />
              <span>Prev</span>
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: TOTAL_SPREADS }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSpreadIndex(idx);
                    setMobileSide('left');
                  }}
                  aria-label={
                    idx === CLOSING_SPREAD_INDEX
                      ? 'Closing Page'
                      : `Jump to ${FOLIO_PROJECTS[idx].name}`
                  }
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === spreadIndex ? 'w-7 bg-[#D4BE98]' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={spreadIndex === TOTAL_SPREADS - 1}
              aria-label="Next Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#EAE6DD] hover:text-[#D4BE98] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
