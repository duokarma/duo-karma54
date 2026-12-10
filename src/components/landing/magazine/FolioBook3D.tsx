import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, ExternalLink, RotateCcw } from 'lucide-react';
import { FOLIO_PROJECTS, type FolioProject } from './folio-projects';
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
} from './FolioBookTextures';

const PAGE_W = 2.65;
const PAGE_H = 3.2;
const COVER_W = 2.78;
const COVER_H = 3.34;
const BOARD_T = 0.044;
const STACK_T = 0.088;

const CLOSING_SPREAD_INDEX = FOLIO_PROJECTS.length;
const TOTAL_SPREADS = FOLIO_PROJECTS.length + 1;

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
    leftTextures,
    rightTextures,
    closingController,
  } = useMemo(() => {
    const front = createHardcoverFrontTexture();
    const back = createHardcoverBackTexture();
    const spine = createHardcoverSpineTexture();
    const edges = createPageBlockEdgesTexture();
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
      leftTextures.forEach((t) => t.dispose());
      rightTextures.forEach((t) => t.dispose());
    };
  }, [frontCoverTex, backCoverTex, spineTex, edgesTex, leftTextures, rightTextures]);

  const coverBoardMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111318',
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

    // 2. Dynamic aspect-aware camera framing so open spread fills stage crisply without clipping
    const closedCamZ = isPortrait ? 6.0 / Math.max(0.68, aspect * 1.45) : 5.65;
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

    // Subtle float when closed; steady flat reading plane when open
    if (rootRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.055 * (1 - openEased);
      const closedRotY =
        -0.34 + tiltRef.current.x * 0.28 + (reducedMotion ? 0 : Math.sin(t * 0.55) * 0.06);
      const closedRotX = 0.14 - tiltRef.current.y * 0.16;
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

      {/* Grounded shadow */}
      <mesh position={[0, -2.02, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.8, 3.6]} />
        <meshBasicMaterial color="#020307" transparent opacity={0.45} depthWrite={false} />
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
      className="w-full px-3.5 py-4 sm:px-5 flex flex-col gap-3.5"
      style={{
        background:
          'radial-gradient(ellipse 85% 70% at 50% 40%, #191C22 0%, #111318 58%, #111318 100%)',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono tracking-[0.18em] uppercase text-[#B9A078]">
          {isClosing
            ? 'EPILOGUE · CLOSING PAGE'
            : `PROJECT ${project!.number} / ${String(FOLIO_PROJECTS.length).padStart(2, '0')}`}
        </span>
        <div className="flex items-center gap-2">
          {project?.liveUrl && (
            <a
              href={project.liveUrl}
              target={project.liveUrl.startsWith('/') ? '_self' : '_blank'}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] px-2.5 py-1.5 rounded-full border border-[#292D35] bg-[#111318]"
            >
              <span>Live</span>
              <ExternalLink size={11} />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#111318] bg-[#B9A078] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
          >
            <X size={12} />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Single-Page Switcher for Project Spreads */}
      {!isClosing && (
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#191C22] border border-[#292D35]">
          <button
            type="button"
            onClick={() => onSelectSide('left')}
            className={`py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mobileSide === 'left'
                ? 'bg-[#B9A078] text-[#111318] font-semibold'
                : 'text-[#AAB4C2]'
            }`}
          >
            Project Info
          </button>
          <button
            type="button"
            onClick={() => onSelectSide('right')}
            className={`py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              mobileSide === 'right'
                ? 'bg-[#B9A078] text-[#111318] font-semibold'
                : 'text-[#AAB4C2]'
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
            className="relative overflow-hidden rounded-xl border border-[#B9A078]/30 px-6 py-9 flex flex-col justify-between min-h-[470px]"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, rgba(185,160,120,0.09), transparent 62%), linear-gradient(180deg, #191C22 0%, #111318 100%)',
            }}
          >
            <div>
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05 }}
                className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#B9A078] mb-4"
              >
                Epilogue // Continuous Engineering
              </motion.div>

              <motion.h3
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-[30px] leading-[1.15] font-normal text-[#F1F1EF] mb-6"
              >
                The next chapter is being engineered.
              </motion.h3>

              {/* Subtle animated gold line */}
              <div className="relative h-px w-full bg-[#B9A078]/25 overflow-hidden mb-6">
                {!reducedMotion && (
                  <motion.div
                    initial={{ x: '-35%' }}
                    animate={{ x: '135%' }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-y-0 w-1/3"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(240,218,176,0.95), transparent)',
                    }}
                  />
                )}
              </div>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-[19px] italic text-[#CBB591] mb-4"
              >
                And we&apos;re just getting started.
              </motion.p>

              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.42 }}
                className="text-[15px] leading-[1.65] text-[#AAB4C2]"
              >
                New ideas. New platforms. New possibilities. Our work continues beyond these pages.
              </motion.p>
            </div>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.56 }}
              className="pt-6 mt-8 border-t border-[#B9A078]/25 space-y-1.5"
            >
              <div className="text-xs font-mono font-semibold tracking-[0.2em] text-[#F1F1EF]">
                DUOKARMA
              </div>
              <div className="text-[11px] font-mono tracking-[0.16em] text-[#B9A078]">
                YOUR VISION, ENGINEERED.
              </div>
              <div className="text-[10.5px] font-mono tracking-[0.14em] text-[#AAB4C2] pt-1">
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
            className="rounded-xl border border-[#D9DCE3] bg-[#F4F4F2] text-[#111318] p-6 shadow-xl"
          >
            <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#8A734D] pb-3 border-b border-[#111318]/15">
              PROJECT {project!.number} / {String(FOLIO_PROJECTS.length).padStart(2, '0')} ·{' '}
              {project!.category}
            </div>
            <div className="h-[3px] w-14 bg-[#8A734D] mb-5" />

            <h3
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-[32px] leading-[1.1] font-medium text-[#111318] mb-5"
            >
              {project!.name}
            </h3>

            <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D] mb-1.5">
              Overview
            </div>
            <p className="text-[15px] leading-[1.65] text-[#191C22] mb-5">
              {project!.overview}
            </p>

            <div className="border-t border-[#111318]/15 pt-4 mb-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D] mb-2.5">
                Verified Capabilities
              </div>
              <ul className="space-y-2.5">
                {project!.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14.5px] leading-[1.5] font-medium text-[#111318]">
                    <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-[#8A734D]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#111318]/15 pt-4">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D] mb-2.5">
                Key Technologies
              </div>
              <div className="flex flex-wrap gap-2">
                {project!.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-[#E2E5EC] border border-[#B9A078] text-[#111318]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`mobile-right-${project!.id}`}
            initial={reducedMotion ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-xl border border-[#D9DCE3] bg-[#F4F4F2] text-[#111318] p-5 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#111318]/15">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.16em] text-[#8A734D]">
                Visual Showcase
              </span>
              <span className="text-[11px] font-mono font-semibold text-[#292D35]">
                {project!.name}
              </span>
            </div>

            <div className="rounded-xl border border-[#111318]/20 bg-[#ECEEF2] p-3 shadow-sm space-y-3">
              {project!.screenshots.map((src, i) => (
                <div
                  key={src}
                  className="rounded-lg overflow-hidden border border-[#111318]/15 bg-[#F4F4F2]"
                >
                  <img
                    src={src}
                    alt={`${project!.name} screenshot ${i + 1}`}
                    className="w-full h-auto block object-contain"
                  />
                </div>
              ))}

              <div className="pt-2 border-t border-[#111318]/15">
                <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.16em] text-[#8A734D] mb-1">
                  FIG. {project!.number} · {project!.category}
                </div>
                <p className="text-[13.5px] leading-[1.55] text-[#191C22]">
                  {project!.name} production interface — engineered with{' '}
                  {project!.stack.slice(0, 3).join(', ')}.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-[#111318]/95 border border-[#292D35]">
        <button
          type="button"
          onClick={onPrev}
          disabled={spreadIndex === 0 && mobileSide === 'left'}
          aria-label="Previous Page"
          className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] disabled:opacity-25 px-2 py-1 cursor-pointer"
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
                idx === spreadIndex ? 'w-6 bg-[#B9A078]' : 'w-2 bg-[#292D35]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={spreadIndex === CLOSING_SPREAD_INDEX}
          aria-label="Next Page"
          className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] disabled:opacity-25 px-2 py-1 cursor-pointer"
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
  const isClosing = spreadIndex === CLOSING_SPREAD_INDEX;
  const project = isClosing ? null : FOLIO_PROJECTS[spreadIndex];

  if (!isOpen) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <button
          type="button"
          onClick={onOpen}
          className="group relative w-[260px] sm:w-[300px] h-[350px] sm:h-[400px] rounded-r-xl rounded-l-sm bg-gradient-to-br from-[#191C22] via-[#111318] to-[#111318] border border-[#B9A078]/45 shadow-2xl p-6 flex flex-col items-center justify-between text-center transition-transform duration-300 hover:-translate-y-2 cursor-pointer"
        >
          <span className="text-[10px] font-mono tracking-[0.26em] uppercase text-[#B9A078]">
            Archival Monograph
          </span>
          <div>
            <img
              src="/duokarma-emblem.png"
              alt="DuoKarma Emblem"
              className="w-16 h-16 mx-auto mb-4 object-contain"
            />
            <div
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-3xl tracking-wider text-[#F1F1EF]"
            >
              DUOKARMA
            </div>
            <div className="mt-1.5 text-[11px] font-mono tracking-[0.22em] uppercase text-[#B9A078]">
              Project Folio
            </div>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#B9A078] border-t border-[#B9A078]/25 pt-3 w-full">
            Explore Our Work →
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1180px] mx-auto px-3 sm:px-6 py-5">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#292D35]">
        <span className="text-xs font-mono tracking-widest uppercase text-[#B9A078]">
          {isClosing
            ? 'EPILOGUE · CLOSING PAGE'
            : `PROJECT ${project!.number} / ${String(FOLIO_PROJECTS.length).padStart(2, '0')}`}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#111318] bg-[#B9A078] px-4 py-1.5 rounded-full font-semibold cursor-pointer"
        >
          <X size={13} />
          <span>Close Folio</span>
        </button>
      </div>

      {isClosing ? (
        <div
          className="rounded-xl overflow-hidden border border-[#B9A078]/30 p-8 sm:p-14 min-h-[480px] flex flex-col justify-between"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(185,160,120,0.09), transparent 60%), linear-gradient(180deg, #191C22 0%, #111318 100%)',
          }}
        >
          <div className="max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#B9A078] mb-5">
              Epilogue // Continuous Engineering
            </div>
            <h3
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-3xl sm:text-5xl font-normal text-[#F1F1EF] leading-[1.15] mb-6"
            >
              The next chapter is being engineered.
            </h3>
            <div className="h-px w-full bg-[#B9A078]/35 mb-6" />
            <p
              style={{ fontFamily: "'Fraunces', serif" }}
              className="text-xl sm:text-2xl italic text-[#CBB591] mb-4"
            >
              And we&apos;re just getting started.
            </p>
            <p className="text-base leading-relaxed text-[#AAB4C2]">
              New ideas. New platforms. New possibilities. Our work continues beyond these pages.
            </p>
          </div>
          <div className="pt-6 mt-10 border-t border-[#B9A078]/25 space-y-1">
            <div className="text-sm font-mono font-semibold tracking-[0.2em] text-[#F1F1EF]">
              DUOKARMA
            </div>
            <div className="text-xs font-mono tracking-[0.16em] text-[#B9A078]">
              YOUR VISION, ENGINEERED.
            </div>
            <div className="text-[11px] font-mono tracking-[0.14em] text-[#AAB4C2] pt-1">
              END OF FOLIO · MORE IN DEVELOPMENT
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-[#292D35] bg-[#F4F4F2] text-[#111318] shadow-2xl">
          <div className="p-7 sm:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D9DCE3]">
            <div>
              <div className="text-[11.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D]">
                {project!.category}
              </div>
              <h3
                style={{ fontFamily: "'Fraunces', serif" }}
                className="text-3xl sm:text-5xl mt-2.5 mb-5 text-[#111318]"
              >
                {project!.name}
              </h3>
              <p className="text-[15.5px] leading-[1.65] text-[#191C22] mb-6">
                {project!.overview}
              </p>
              <div className="text-[11.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D] mb-3">
                Verified Capabilities
              </div>
              <ul className="space-y-2.5 mb-6">
                {project!.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[15px] font-medium text-[#111318]">
                    <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0 bg-[#8A734D]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#8A734D] mb-2.5">
                Key Technologies
              </div>
              <div className="flex flex-wrap gap-2">
                {project!.stack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-[#E2E5EC] border border-[#B9A078] text-[#111318]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="p-7 sm:p-10 bg-[#F1F2F5] flex flex-col justify-between gap-4">
            <div className="rounded-xl border border-[#111318]/20 bg-[#ECEEF2] p-3.5 shadow-sm space-y-3">
              {project!.screenshots.map((src, i) => (
                <div
                  key={src}
                  className="rounded-lg overflow-hidden border border-[#111318]/15 bg-[#F4F4F2]"
                >
                  <img
                    src={src}
                    alt={`${project!.name} screenshot ${i + 1}`}
                    loading="lazy"
                    className="w-full h-auto block object-contain"
                  />
                </div>
              ))}
              <div className="pt-2 border-t border-[#111318]/15">
                <div className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.16em] text-[#8A734D] mb-1">
                  FIG. {project!.number} · {project!.category}
                </div>
                <p className="text-[13.5px] text-[#191C22]">
                  {project!.name} production interface — engineered with{' '}
                  {project!.stack.slice(0, 3).join(', ')}.
                </p>
              </div>
            </div>
            {project!.liveUrl && (
              <a
                href={project!.liveUrl}
                target={project!.liveUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#8A734D] hover:text-[#111318]"
              >
                <span>Inspect Live System</span>
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-5">
        <button
          type="button"
          disabled={spreadIndex === 0}
          onClick={() => onChangeSpread(Math.max(0, spreadIndex - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#292D35] bg-[#191C22] text-xs font-mono uppercase text-[#F1F1EF] disabled:opacity-30 cursor-pointer"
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
                idx === spreadIndex ? 'w-7 bg-[#B9A078]' : 'w-2 bg-[#292D35]'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          disabled={spreadIndex === TOTAL_SPREADS - 1}
          onClick={() => onChangeSpread(Math.min(TOTAL_SPREADS - 1, spreadIndex + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#292D35] bg-[#191C22] text-xs font-mono uppercase text-[#F1F1EF] disabled:opacity-30 cursor-pointer"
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
  const [isMobile, setIsMobile] = useState(false);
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
    };
  }, []);

  const isClosing = spreadIndex === CLOSING_SPREAD_INDEX;
  const currentProject: FolioProject | null = isClosing ? null : FOLIO_PROJECTS[spreadIndex];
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
      className="relative w-full h-[500px] sm:h-[580px] md:h-[680px] lg:h-[740px] flex flex-col justify-between select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 78% 68% at 50% 46%, #191C22 0%, #111318 52%, #111318 100%)',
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
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-7 pt-3.5 sm:pt-4">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#B9A078]">
              {isClosing
                ? 'EPILOGUE · CLOSING PAGE'
                : `PROJECT ${currentProject!.number} / ${String(totalProjects).padStart(2, '0')}`}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#AAB4C2]">
              {isClosing
                ? 'DUOKARMA — The Next Chapter'
                : `${currentProject!.name} — ${currentProject!.category}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isClosing && currentProject?.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target={currentProject.liveUrl.startsWith('/') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] hover:text-[#B9A078] px-3 py-1.5 rounded-full border border-[#292D35] bg-[#111318]/90 transition-colors"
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
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#AAB4C2] hover:text-[#F1F1EF] px-3 py-1.5 rounded-full border border-[#292D35] bg-[#111318]/90 transition-colors cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>01</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#111318] bg-[#B9A078] hover:bg-[#CBB591] font-semibold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer shadow-md"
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
          dpr={[1, 2]}
          camera={{ position: [0, -0.04, 5.65], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className={`w-full h-full ${isOpen ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
        >
          <ambientLight intensity={1.25} color="#FAF4E8" />
          <directionalLight position={[2.4, 4.5, 7.2]} intensity={1.85} color="#FFF8EC" castShadow />
          <directionalLight position={[-4.2, 2.8, 4.5]} intensity={1.15} color="#D4AE72" />
          <directionalLight position={[0, -3.2, 3.8]} intensity={0.5} color="#8BA7D1" />

          <InteractiveBookScene
            isOpen={isOpen}
            spreadIndex={spreadIndex}
            dragTurnOffsetRef={dragTurnOffsetRef}
            tiltRef={tiltRef}
            reducedMotion={reducedMotion}
            onBookClick={handleOpen}
          />
        </Canvas>
      </div>

      {/* Bottom Controls Overlay */}
      <div className="relative z-20 flex items-center justify-center pb-4 px-4">
        {!isOpen ? (
          <button
            type="button"
            onClick={handleOpen}
            className="group inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#191C22]/90 hover:bg-[#1E222A] border border-[#B9A078]/45 text-[11.5px] font-mono tracking-[0.22em] uppercase text-[#B9A078] hover:text-[#F1F1EF] shadow-xl backdrop-blur-md transition-all cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#B9A078] animate-pulse" />
            <span>Explore Our Work</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-4 py-2 rounded-full bg-[#111318]/92 border border-[#292D35] shadow-xl backdrop-blur-md">
            <button
              type="button"
              onClick={handlePrev}
              disabled={spreadIndex === 0}
              aria-label="Previous Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] hover:text-[#B9A078] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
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
                    idx === spreadIndex ? 'w-7 bg-[#B9A078]' : 'w-2 bg-[#292D35] hover:bg-[#7A8594]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={spreadIndex === TOTAL_SPREADS - 1}
              aria-label="Next Page"
              className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[#F1F1EF] hover:text-[#B9A078] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer px-2 py-1"
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
