'use client';

import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { signals } from '@/lib/signals';

export const STL_SRC = '/models/PP_draft_B3.stl';

/** Mid-gap in metres after Z-up → Y-up bake (base below, pot above). */
const SPLIT_Y = -0.108;
/** Thread engagement when closed — enough to read as one object on screen. */
const SCREW_OVERLAP = 0.01;
/** Floor wick holes (XZ) — left–right on shared front Z so both ropes read. */
const WICK_HOLES: [number, number][] = [
  [-0.016, 0.0],
  [0.016, 0.0],
];

/** Studio photo cream — sampled from `ptit-pousse-photo-model.webp` pot walls. */
export const PRINT_BODY = '#f4ece5';
export const PRINT_BASE = '#efe6dc';
export const STUDIO_FLOOR = '#f0ebe6';

/**
 * Matte FDM PLA: fine horizontal layer lines + warm cream albedo matching the
 * studio product photo. Shared by hero / anatomy / features / companion.
 */
function usePrintMaterial(color = PRINT_BODY) {
  return useMemo(() => {
    let bump: THREE.CanvasTexture | null = null;
    let map: THREE.CanvasTexture | null = null;
    if (typeof document !== 'undefined') {
      const bumpCanvas = document.createElement('canvas');
      bumpCanvas.width = 4;
      bumpCanvas.height = 1024;
      const bctx = bumpCanvas.getContext('2d');
      if (bctx) {
        // Very fine, even layer lines — high-quality FDM like the photo.
        bctx.fillStyle = '#808080';
        bctx.fillRect(0, 0, 4, 1024);
        for (let y = 0; y < 1024; y += 2) {
          const tone = y % 6 === 0 ? '#6e6e6e' : y % 2 === 0 ? '#7a7a7a' : '#868686';
          bctx.fillStyle = tone;
          bctx.fillRect(0, y, 4, 1);
        }
        bump = new THREE.CanvasTexture(bumpCanvas);
        bump.wrapS = THREE.RepeatWrapping;
        bump.wrapT = THREE.RepeatWrapping;
        bump.repeat.set(1, 10);
        bump.colorSpace = THREE.NoColorSpace;
      }

      // Soft albedo flecks so flat facets don’t read as plastic-smooth.
      const albedoCanvas = document.createElement('canvas');
      albedoCanvas.width = 128;
      albedoCanvas.height = 128;
      const actx = albedoCanvas.getContext('2d');
      if (actx) {
        actx.fillStyle = '#f6f0ea';
        actx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 900; i++) {
          const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
          const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
          const px = Math.abs(x) * 128;
          const py = Math.abs(y) * 128;
          const a = 0.018 + (Math.abs((Math.sin(i * 3.1) * 43758.5453) % 1)) * 0.03;
          actx.fillStyle = `rgba(210, 198, 186, ${a})`;
          actx.fillRect(px, py, 1.2, 1.2);
        }
        map = new THREE.CanvasTexture(albedoCanvas);
        map.wrapS = THREE.RepeatWrapping;
        map.wrapT = THREE.RepeatWrapping;
        map.repeat.set(3, 3);
        map.colorSpace = THREE.SRGBColorSpace;
      }
    }
    const mat = new THREE.MeshStandardMaterial({
      color,
      map,
      roughness: 0.92,
      metalness: 0,
      bumpMap: bump,
      // Strong enough to read layer lines under studio lighting; still soft.
      bumpScale: 0.00055,
      side: THREE.DoubleSide,
    });
    // Extra horizontal banding from object Y — reads even when bump is soft.
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vPrintPos;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\nvPrintPos = transformed;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vPrintPos;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float band = sin(vPrintPos.y * 3400.0);
           diffuseColor.rgb *= 0.96 + 0.04 * band;`,
        );
    };
    mat.customProgramCacheKey = () => `print-fdm-${color}`;
    return mat;
  }, [color]);
}

function bboxOf(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  return geo.boundingBox!;
}

/** STL has no UVs — project cylindrical UVs so FDM layer maps actually shade. */
function applyPrintUVs(geo: THREE.BufferGeometry) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);
  const h = Math.max(1e-6, bb.max.y - bb.min.y);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    uvs[i * 2] = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
    uvs[i * 2 + 1] = (y - bb.min.y) / h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

function splitAssembled(source: THREE.BufferGeometry) {
  const rotated = source.clone();
  rotated.rotateX(-Math.PI / 2);
  rotated.computeVertexNormals();

  const pos = rotated.attributes.position as THREE.BufferAttribute;
  const baseIdx: number[] = [];
  const upperIdx: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const bucket = cy < SPLIT_Y ? baseIdx : upperIdx;
    bucket.push(i, i + 1, i + 2);
  }

  const take = (indices: number[]) => {
    const g = new THREE.BufferGeometry();
    const arr = new Float32Array(indices.length * 3);
    for (let k = 0; k < indices.length; k++) {
      const i = indices[k];
      arr[k * 3] = pos.getX(i);
      arr[k * 3 + 1] = pos.getY(i);
      arr[k * 3 + 2] = pos.getZ(i);
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    g.computeVertexNormals();
    g.computeBoundingBox();
    return g;
  };

  const base = take(baseIdx);
  const upper = take(upperIdx);
  const ub = bboxOf(upper);
  const bb = bboxOf(base);

  const ucx = (ub.min.x + ub.max.x) / 2;
  const ucz = (ub.min.z + ub.max.z) / 2;
  const bcx = (bb.min.x + bb.max.x) / 2;
  const bcz = (bb.min.z + bb.max.z) / 2;

  const mateDx = ucx - bcx;
  const mateDz = ucz - bcz;
  const closedLift = ub.min.y - bb.max.y + SCREW_OVERLAP;

  base.translate(mateDx, closedLift, mateDz);

  const merged = new THREE.Box3().union(bboxOf(base)).union(bboxOf(upper));
  const cx = (merged.min.x + merged.max.x) / 2;
  const cz = (merged.min.z + merged.max.z) / 2;
  base.translate(-cx, -merged.min.y, -cz);
  upper.translate(-cx, -merged.min.y, -cz);

  base.computeBoundingBox();
  upper.computeBoundingBox();
  applyPrintUVs(base);
  applyPrintUVs(upper);
  base.computeBoundingSphere();
  upper.computeBoundingSphere();

  const assembled = new THREE.Box3().union(base.boundingBox!).union(upper.boundingBox!);
  const mouth = {
    x: (upper.boundingBox!.min.x + upper.boundingBox!.max.x) / 2,
    y: upper.boundingBox!.max.y - 0.012,
    z: (upper.boundingBox!.min.z + upper.boundingBox!.max.z) / 2,
  };
  const floorY = upper.boundingBox!.min.y + 0.028;
  const frontZ = upper.boundingBox!.max.z;
  const screen = {
    x: mouth.x,
    y: (upper.boundingBox!.min.y + upper.boundingBox!.max.y) * 0.52,
    z: frontZ + 0.001,
  };

  return {
    base,
    upper,
    mouth,
    floorY,
    screen,
    baseHeight: base.boundingBox!.max.y - base.boundingBox!.min.y,
    height: assembled.max.y - assembled.min.y,
    radius: assembled.getBoundingSphere(new THREE.Sphere()).radius,
    cy: (assembled.min.y + assembled.max.y) / 2,
    explodeDrop: closedLift,
  };
}

export function usePrototypeParts() {
  const geom = useLoader(STLLoader, STL_SRC);
  return useMemo(() => splitAssembled(geom), [geom]);
}

export function prototypeEnvelope(opts: { open?: boolean } = {}) {
  const hy = 0.066;
  const open = opts.open ? 0.04 : 0;
  return {
    yMin: -open,
    yMax: hy * 2,
    cy: hy - open * 0.35,
    radius: 0.12 + open * 0.15,
  };
}

/** Soft toy bezel for Screen module demos — face-parallel discs (XY → +Z). */
export function ScreenCue({
  position,
  scale = 1,
}: {
  position: { x: number; y: number; z: number };
  scale?: number;
}) {
  return (
    <group position={[position.x, position.y, position.z]} scale={scale}>
      {/* dark rim — slight thickness via stacked discs, all facing +Z like the bay */}
      <mesh position={[0, 0, -0.001]}>
        <circleGeometry args={[0.022, 48]} />
        <meshStandardMaterial color="#1a1c1e" roughness={0.55} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.0005]}>
        <circleGeometry args={[0.02, 48]} />
        <meshStandardMaterial color="#16181a" roughness={0.45} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
      {/* cool sage emissive ring — match photoshoot screen, not muddy brown */}
      <mesh position={[0, 0, 0.0018]}>
        <ringGeometry args={[0.0152, 0.0192, 48]} />
        <meshStandardMaterial
          color="#2a322c"
          emissive="#8faf96"
          emissiveIntensity={0.5}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* glass / face — cool sage glow */}
      <mesh position={[0, 0, 0.0024]}>
        <circleGeometry args={[0.015, 48]} />
        <meshStandardMaterial
          color="#121814"
          emissive="#7fa88a"
          emissiveIntensity={0.42}
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Cotton rope wicks: sit in the reservoir and climb through the floor holes.
 * `gap` stretches them when the pot lifts off the base.
 */
export function CottonWicks({
  floorY,
  visible = 1,
  gap = 0,
}: {
  floorY: number;
  visible?: number | (() => number);
  /** Extra length when the upper pot is lifted (metres). */
  gap?: number | (() => number);
}) {
  const group = useRef<THREE.Group>(null);
  const ropeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ropes = WICK_HOLES;
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e4d2b0', roughness: 1, metalness: 0 }),
    [],
  );
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const v = typeof visible === 'number' ? visible : visible();
    g.visible = v > 0.02;
    const lift = typeof gap === 'number' ? gap : gap();
    const baseLen = Math.max(0.02, floorY * 0.92);
    const len = baseLen + lift;
    const bottom = 0.006;
    const mid = bottom + len / 2;
    ropeRefs.current.forEach((m) => {
      if (!m) return;
      m.scale.set(1, len / baseLen, 1);
      m.position.y = mid;
    });
  });
  const baseLen = Math.max(0.02, floorY * 0.92);
  return (
    <group ref={group} visible={false}>
      {ropes.map(([x, z], i) => (
        <group key={i}>
          <mesh
            ref={(node) => {
              ropeRefs.current[i] = node;
            }}
            position={[x, 0.006 + baseLen / 2, z]}
            material={mat}
          >
            <cylinderGeometry args={[0.0022, 0.0028, baseLen, 10]} />
          </mesh>
          {/* Frayed tip soaking in the reservoir */}
          <mesh position={[x, 0.007, z]} material={mat}>
            <sphereGeometry args={[0.0032, 8, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Water volume inside the screw-off base — level driven every frame. */
export function WaterFill({
  level,
  baseHeight,
}: {
  level: () => number;
  baseHeight: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4eb0e0',
        emissive: '#1a6a90',
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.7,
        roughness: 0.12,
        metalness: 0.05,
        depthWrite: false,
      }),
    [],
  );
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const l = Math.min(1, Math.max(0, level()));
    m.visible = l > 0.02;
    const full = Math.max(0.008, baseHeight * 0.85);
    const h = Math.max(0.001, full * l);
    m.scale.set(1, h / full, 1);
    m.position.y = 0.004 + h / 2;
    mat.opacity = 0.45 + 0.4 * l;
  });
  return (
    <mesh ref={ref} material={mat} visible={false} renderOrder={2}>
      <cylinderGeometry args={[0.042, 0.044, Math.max(0.008, baseHeight * 0.85), 32]} />
    </mesh>
  );
}

export function PrototypeMesh({
  explode = 0,
  screen = false,
  screenScale = 1.12,
  showWicks = false,
  water = 0,
}: {
  explode?: number | (() => number);
  screen?: boolean;
  screenScale?: number;
  showWicks?: boolean;
  /** 0..1 water level in the reservoir. */
  water?: number | (() => number);
}) {
  const parts = usePrototypeParts();
  const bodyMat = usePrintMaterial(PRINT_BODY);
  const baseMat = usePrintMaterial(PRINT_BASE);
  const upperRef = useRef<THREE.Group>(null);
  const holeRings = useRef<THREE.Group>(null);
  const eased = useRef(0);
  const waterEased = useRef(0);
  const LIFT = 0.072;

  useLayoutEffect(() => {
    return () => {
      bodyMat.dispose();
      bodyMat.bumpMap?.dispose();
      bodyMat.map?.dispose();
      baseMat.dispose();
      baseMat.bumpMap?.dispose();
      baseMat.map?.dispose();
    };
  }, [bodyMat, baseMat]);

  useFrame((_, delta) => {
    const u = upperRef.current;
    if (!u) return;
    const target = typeof explode === 'number' ? explode : explode();
    eased.current += (target - eased.current) * (1 - Math.exp(-delta * 6));
    const wTarget = typeof water === 'number' ? water : water();
    waterEased.current += (wTarget - waterEased.current) * (1 - Math.exp(-delta * 4));
    // Lift the pot off the base — base stays on the table so water/wicks stay visible.
    const lift = eased.current * LIFT;
    u.position.y = lift;
    u.rotation.y = -eased.current * 0.65;
    if (holeRings.current) holeRings.current.position.y = lift;
  });

  return (
    <group>
      {/* Reservoir stays on the table — pot lifts off so water stays in view. */}
      <mesh geometry={parts.base} material={baseMat} castShadow receiveShadow />
      <WaterFill level={() => waterEased.current} baseHeight={parts.baseHeight} />
      {/* Wicks stay in world space so they span the gap when the pot unscrews. */}
      <CottonWicks
        floorY={parts.floorY}
        visible={showWicks ? 1 : 0}
        gap={() => eased.current * LIFT}
      />
      <group ref={holeRings}>
        {/* Floor hole rings ride with the pot — one ring per real wick hole */}
        {WICK_HOLES.map(([x, z], i) => (
          <mesh key={i} position={[x, parts.floorY + 0.0008, z]} rotation={[-Math.PI / 2, 0, 0]} visible={showWicks}>
            <ringGeometry args={[0.003, 0.0046, 16]} />
            <meshStandardMaterial color="#2a2a28" roughness={1} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <group ref={upperRef}>
        <mesh geometry={parts.upper} material={bodyMat} castShadow receiveShadow />
        {screen ? <ScreenCue position={parts.screen} scale={screenScale} /> : null}
      </group>
    </group>
  );
}

/** Soft ground — keep small so the disc is not a clipped square. */
export function WarmRoomLights({
  dark = false,
  ground = 0.16,
  /** Cool daylight for product thumbs — avoids browning cream PLA. */
  neutral = false,
  /** One key light only — for small mobile thumbs. */
  lite = false,
}: {
  dark?: boolean;
  ground?: number;
  neutral?: boolean;
  lite?: boolean;
}) {
  // Studio key from upper-left matches `ptit-pousse-photo-model.webp`.
  const key = dark ? 1.15 : neutral ? 1.5 : 1.38;
  const hemiSky = dark ? '#6a7a72' : neutral ? '#fafafa' : '#faf6f2';
  const hemiGround = dark ? '#1a1c1b' : neutral ? '#cfd2d0' : '#d8d0c6';
  const keyColor = dark ? '#dfe8e2' : neutral ? '#ffffff' : '#fff8f2';
  const fillColor = dark ? '#b8c4d4' : neutral ? '#e6ebf0' : '#d8e0ea';
  const rimColor = dark ? '#ffe8d2' : neutral ? '#eef1f4' : '#ffe9dc';
  const floorColor = dark ? '#1c1f1e' : neutral ? '#eef0ee' : STUDIO_FLOOR;
  const segs = lite ? 32 : 64;
  return (
    <>
      <hemisphereLight args={[hemiSky, hemiGround, dark ? 0.35 : neutral ? 0.72 : 0.62]} />
      <directionalLight
        position={dark || neutral ? [0.9, 1.4, 0.55] : [-0.55, 1.55, 0.45]}
        intensity={key}
        color={keyColor}
      />
      {!lite ? (
        <>
          <directionalLight
            position={[-0.7, 0.55, -0.6]}
            intensity={dark ? 0.35 : neutral ? 0.5 : 0.42}
            color={fillColor}
          />
          <directionalLight
            position={[0.35, 0.45, 1.05]}
            intensity={dark ? 0.25 : neutral ? 0.22 : 0.28}
            color={rimColor}
          />
        </>
      ) : null}
      {ground > 0 ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow={!lite}>
            <circleGeometry args={[ground, segs]} />
            <meshStandardMaterial color={floorColor} roughness={0.97} metalness={0} />
          </mesh>
          {!lite ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0005, 0]} renderOrder={-1}>
              <circleGeometry args={[ground * 0.65, 48]} />
              <meshBasicMaterial color="#000000" transparent opacity={dark ? 0.35 : 0.12} depthWrite={false} />
            </mesh>
          ) : null}
        </>
      ) : null}
    </>
  );
}

export function PrototypeSway({
  children,
  base = 0.42,
  extra,
}: {
  children: ReactNode;
  base?: number;
  extra?: () => number;
}) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const group = g.current;
    if (!group) return;
    const still = signals.reduced;
    const t = clock.elapsedTime;
    const p = signals.pointer;
    const yaw =
      base +
      (!still ? Math.sin(t * 0.14) * 0.07 : 0) +
      (!still ? p.x * 0.14 : 0) +
      (extra ? extra() : 0);
    const pitch = !still ? -p.y * 0.06 : 0;
    const k = 1 - Math.exp(-delta * 3);
    group.rotation.y += (yaw - group.rotation.y) * k;
    group.rotation.x += (pitch - group.rotation.x) * k;
  });
  return <group ref={g}>{children}</group>;
}
