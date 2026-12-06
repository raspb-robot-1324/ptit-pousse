'use client';

import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { signals } from '@/lib/signals';
import { TEX, prepMap } from '@/components/three/studio-textures';
import Sprout from '@/components/three/Sprout';
import StudioShadow, { GROUND_CASTER } from '@/components/three/StudioShadow';
import { measureSoilProfile } from '@/components/three/pothos';

export const STL_SRC = '/models/PP_draft_B3.stl';

/** Mid-gap in metres after Z-up → Y-up bake (base below, pot above). */
const SPLIT_Y = -0.108;
/** Soil surface below the rim lip — the studio photo shows ≈1.5 cm of wall. */
const SOIL_BELOW_RIM = 0.0145;
/** Thread engagement when closed — enough to read as one object on screen. */
const SCREW_OVERLAP = 0.01;
/** Floor wick holes (XZ) — left–right on shared front Z so both ropes read. */
const WICK_HOLES: [number, number][] = [
  [-0.016, 0.0],
  [0.016, 0.0],
];

/**
 * Studio photo cream — sampled RGB ≈ (234,224,215) from the product shot.
 * Floor matches the soft beige infinity paper behind the pot.
 */
export const PRINT_BODY = '#eadfd6';
export const PRINT_BASE = '#e4d8ce';
export const STUDIO_FLOOR = '#f0ebe4';

/**
 * Matte FDM PLA — photo-derived albedo / bump / roughness so layer lines and
 * eggshell tone match `ptit-pousse-photoshoot-hero.webp` under soft studio light.
 */
function usePrintMaterial(color = PRINT_BODY) {
  const [albedo, bump, rough] = useLoader(THREE.TextureLoader, [
    TEX.fdmAlbedo,
    TEX.fdmBump,
    TEX.fdmRough,
  ]);
  return useMemo(() => {
    prepMap(albedo, { repeat: [1, 6], colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    prepMap(bump, { repeat: [1, 10], anisotropy: 4 });
    prepMap(rough, { repeat: [1, 6], anisotropy: 4 });
    const mat = new THREE.MeshPhysicalMaterial({
      // Tint on top of photo-derived cream albedo
      color,
      map: albedo,
      bumpMap: bump,
      // Photo layer lines: readable under soft studio light
      bumpScale: 0.00055,
      roughnessMap: rough,
      roughness: 0.84,
      metalness: 0,
      clearcoat: 0.06,
      clearcoatRoughness: 0.88,
      reflectivity: 0.05,
      sheen: 0.22,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color('#f4eee6'),
      side: THREE.DoubleSide,
    });
    // Object-Y micro bands reinforce FDM when cylindrical UVs stretch on facets.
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
           float band = sin(vPrintPos.y * 3200.0);
           float micro = sin(vPrintPos.y * 7800.0);
           diffuseColor.rgb *= 0.972 + 0.022 * band + 0.008 * micro;`,
        );
    };
    mat.customProgramCacheKey = () => `print-fdm-photo-${color}`;
    return mat;
  }, [color, albedo, bump, rough]);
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
  // Inner mouth opening from rim vertices (NOT outer wall — soil must stay inside).
  const upPos = upper.attributes.position as THREE.BufferAttribute;
  const yLip = upper.boundingBox!.max.y;
  const rimRs: number[] = [];
  for (let i = 0; i < upPos.count; i++) {
    if (upPos.getY(i) < yLip - 0.003) continue;
    const dx = upPos.getX(i) - mouth.x;
    const dz = upPos.getZ(i) - mouth.z;
    rimRs.push(Math.sqrt(dx * dx + dz * dz));
  }
  rimRs.sort((a, b) => a - b);
  const mouthInnerRadius = rimRs.length
    ? rimRs[Math.floor(rimRs.length * 0.05)]
    : 0.055;
  const floorY = upper.boundingBox!.min.y + 0.028;
  const soilY = yLip - SOIL_BELOW_RIM;
  // Clear radius of the inner wall per angle, from just under the soil line to
  // just above it — the soil surface is shaped to this, so it can't touch the wall.
  const soil = measureSoilProfile(upper, mouth, soilY - 0.012, soilY + 0.004);
  const screenY = (upper.boundingBox!.min.y + upper.boundingBox!.max.y) * 0.52;
  // B3 is corner-forward in the STL (+Z hits a vertical edge). Put the Screen
  // on the nearest flat face and expose the yaw that turns that face to camera.
  const screen = findFlatScreenAnchor(upper, mouth, screenY);

  return {
    base,
    upper,
    mouth,
    /** Clear aperture inside the rim lip — use for soil containment. */
    mouthInnerRadius,
    /** Soil surface height and the wall profile it fills. */
    soilY,
    soil,
    floorY,
    screen,
    baseHeight: base.boundingBox!.max.y - base.boundingBox!.min.y,
    height: assembled.max.y - assembled.min.y,
    radius: assembled.getBoundingSphere(new THREE.Sphere()).radius,
    cy: (assembled.min.y + assembled.max.y) / 2,
    explodeDrop: closedLift,
  };
}

export type ScreenAnchor = {
  x: number;
  y: number;
  z: number;
  /** Local yaw so ScreenCue's +Z faces outward along the flat. */
  yaw: number;
  /** Object yaw that brings this flat to +Z (camera-forward). */
  forwardYaw: number;
};

/**
 * Pick a recessed docking-channel FLAT for the Screen (never a polygon edge,
 * never a proud rail). Cluster mid-body wall triangles by outward normal, keep
 * large face clusters, prefer low-r channel flats, choose the one nearest +Z.
 */
function findFlatScreenAnchor(
  upper: THREE.BufferGeometry,
  mouth: { x: number; z: number },
  screenY: number,
): ScreenAnchor {
  if (!upper.getAttribute('normal')) upper.computeVertexNormals();
  const pos = upper.attributes.position as THREE.BufferAttribute;
  const nor = upper.attributes.normal as THREE.BufferAttribute;

  type Tri = { ang: number; r: number };
  const tris: Tri[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    if (Math.abs(cy - screenY) > 0.02) continue;
    const nx = (nor.getX(i) + nor.getX(i + 1) + nor.getX(i + 2)) / 3;
    const ny = (nor.getY(i) + nor.getY(i + 1) + nor.getY(i + 2)) / 3;
    const nz = (nor.getZ(i) + nor.getZ(i + 1) + nor.getZ(i + 2)) / 3;
    if (Math.abs(ny) > 0.35) continue;
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    const r = Math.hypot(cx - mouth.x, cz - mouth.z);
    if (r < 0.045) continue;
    const nLen = Math.hypot(nx, nz);
    if (nLen < 0.5) continue;
    tris.push({ ang: Math.atan2(nz / nLen, nx / nLen), r });
  }

  const bins = new Map<number, Tri[]>();
  for (const t of tris) {
    const key = Math.round(((t.ang * 180) / Math.PI) / 10) * 10;
    const deg = ((key + 180) % 360) - 180;
    const list = bins.get(deg);
    if (list) list.push(t);
    else bins.set(deg, [t]);
  }

  const clusters = [...bins.entries()]
    .map(([deg, list]) => {
      const r = list.reduce((s, t) => s + t.r, 0) / list.length;
      const ang = list.reduce((s, t) => s + t.ang, 0) / list.length;
      return { deg, count: list.length, r, ang };
    })
    .filter((c) => c.count >= 18);

  // Fallback: hex flats at 60° steps if normals are too sparse.
  const faces =
    clusters.length >= 3
      ? clusters
      : [0, 60, 120, 180, -120, -60].map((deg) => ({
          deg,
          count: 24,
          r: 0.065,
          ang: (deg * Math.PI) / 180,
        }));

  // B3 alternates recessed docking channels (low r) and proud rails (high r).
  // The Screen belongs on a CHANNEL FLAT — a real flat wall with a bay — never on
  // a rail (reads as a corner pillar) and never on a polygon edge.
  const ranked = [...faces].sort((a, b) => a.r - b.r);
  const lowR = ranked[0]?.r ?? 0.06;
  const channels = ranked.filter((f) => f.r <= lowR * 1.02);
  const pool = channels.length ? channels : ranked;
  const distToFront = (ang: number) => {
    const deg = (ang * 180) / Math.PI;
    return Math.abs(((deg - 90 + 540) % 360) - 180);
  };
  const best = pool.reduce((a, b) => (distToFront(a.ang) <= distToFront(b.ang) ? a : b));

  const faceAng = best.ang;
  // Sit proud of the channel opening so the bezel isn't buried behind the lips.
  const outerR = Math.max(...faces.map((f) => f.r));
  const r = Math.max(best.r + 0.01, outerR * 0.96);
  // Three.js +Y rotation: direction α → α − θ.
  // ScreenCue discs face local +Z; yaw ψ aims that normal at (π/2 − ψ).
  return {
    x: mouth.x + Math.cos(faceAng) * r,
    y: screenY,
    z: mouth.z + Math.sin(faceAng) * r,
    yaw: Math.PI / 2 - faceAng,
    forwardYaw: faceAng - Math.PI / 2,
  };
}

const partsCache = new WeakMap<THREE.BufferGeometry, ReturnType<typeof splitAssembled>>();

export function usePrototypeParts() {
  const geom = useLoader(STLLoader, STL_SRC);
  return useMemo(() => {
    let parts = partsCache.get(geom);
    if (!parts) {
      parts = splitAssembled(geom);
      partsCache.set(geom, parts);
    }
    return parts;
  }, [geom]);
}

/** Plant crown top above the table (m) — tallest leaf tip ≈ 9 cm over the soil. */
export const PLANT_TOP = 0.2;

export function prototypeEnvelope(opts: { open?: boolean; plant?: boolean } = {}) {
  const hy = 0.066;
  const open = opts.open ? 0.04 : 0;
  // With foliage the subject runs from the table to the crown, so frame its
  // centre higher and a little wider rather than cropping the leaves.
  const plantLift = opts.plant ? 0.016 : 0;
  return {
    yMin: -open,
    yMax: opts.plant ? PLANT_TOP : hy * 2,
    cy: hy - open * 0.35 + plantLift,
    radius: 0.12 + open * 0.15 + (opts.plant ? 0.012 : 0),
  };
}

function PlantInMouth({ parts }: { parts: ReturnType<typeof splitAssembled> }) {
  return (
    <group position={[parts.mouth.x, parts.soilY, parts.mouth.z]}>
      <Sprout profile={parts.soil} />
    </group>
  );
}

/** Sage disc + arc eyes/smile — same language as CharacterFace, for the 3D bay. */
function companionFaceTexture() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);
  const cx = S / 2;
  const cy = S / 2 + 2;
  const r = S * 0.46;
  const sage = ctx.createRadialGradient(cx - 14, cy - 18, 10, cx, cy + 8, r);
  sage.addColorStop(0, '#a8c4a6');
  sage.addColorStop(0.55, '#8faf96');
  sage.addColorStop(1, '#7a9a82');
  ctx.fillStyle = sage;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  const ink = '#1e2820';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  const eyeY = cy - 10;
  for (const ex of [cx - 42, cx + 42]) {
    ctx.beginPath();
    ctx.moveTo(ex - 18, eyeY + 4);
    ctx.quadraticCurveTo(ex, eyeY - 16, ex + 18, eyeY + 4);
    ctx.stroke();
  }
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy + 36);
  ctx.quadraticCurveTo(cx, cy + 52, cx + 28, cy + 36);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Soft toy bezel for Screen module demos — discs face local +Z (outward after yaw). */
export function ScreenCue({
  position,
  scale = 1,
}: {
  position: Pick<ScreenAnchor, 'x' | 'y' | 'z' | 'yaw'>;
  scale?: number;
}) {
  const faceMap = useMemo(() => companionFaceTexture(), []);
  useLayoutEffect(() => () => faceMap.dispose(), [faceMap]);
  return (
    <group position={[position.x, position.y, position.z]} rotation={[0, position.yaw, 0]} scale={scale}>
      {/* dark rim — slight thickness via stacked discs, all facing local +Z */}
      <mesh position={[0, 0, -0.001]}>
        <circleGeometry args={[0.022, 48]} />
        <meshStandardMaterial color="#1a1c1e" roughness={0.55} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.0005]}>
        <circleGeometry args={[0.02, 48]} />
        <meshStandardMaterial color="#16181a" roughness={0.45} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
      {/* cool sage emissive ring */}
      <mesh position={[0, 0, 0.0018]}>
        <ringGeometry args={[0.0152, 0.0192, 48]} />
        <meshStandardMaterial
          color="#2a322c"
          emissive="#8faf96"
          emissiveIntensity={0.45}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* live companion face */}
      <mesh position={[0, 0, 0.0026]}>
        <circleGeometry args={[0.015, 48]} />
        <meshStandardMaterial
          map={faceMap}
          color="#ffffff"
          emissive="#8faf96"
          emissiveIntensity={0.22}
          roughness={0.35}
          metalness={0}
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
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe4ce',
        roughness: 1,
        metalness: 0,
      }),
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
      new THREE.MeshPhysicalMaterial({
        color: '#6ec4de',
        emissive: '#245f78',
        emissiveIntensity: 0.22,
        transparent: true,
        opacity: 0.72,
        roughness: 0.22,
        metalness: 0,
        // Keep readable in dark rooms without looking like a solid plastic puck.
        transmission: 0.22,
        thickness: 0.018,
        ior: 1.33,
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
  plant = false,
  screen = false,
  screenScale = 1.35,
  showWicks = false,
  water = 0,
}: {
  explode?: number | (() => number);
  /** Potted pothos — rides with the pot when it lifts / unscrews. */
  plant?: boolean;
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
      baseMat.dispose();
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
      <mesh geometry={parts.base} material={baseMat} layers={GROUND_CASTER} castShadow receiveShadow />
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
        <mesh geometry={parts.upper} material={bodyMat} layers={GROUND_CASTER} castShadow receiveShadow />
        {screen ? <ScreenCue position={parts.screen} scale={screenScale} /> : null}
        {plant ? <PlantInMouth parts={parts} /> : null}
      </group>
    </group>
  );
}

/**
 * Soft studio matching the product photo: large softbox upper-front-left,
 * warm-neutral beige ground, contact shadow falling right/back.
 */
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
  const key = dark ? 1.05 : neutral ? 1.45 : 1.18;
  const hemiSky = dark ? '#6a7a72' : neutral ? '#fafafa' : '#faf8f5';
  const hemiGround = dark ? '#1a1c1b' : neutral ? '#cfd2d0' : '#ddd6cc';
  const keyColor = dark ? '#dfe8e2' : neutral ? '#ffffff' : '#fffaf4';
  const fillColor = dark ? '#b8c4d4' : neutral ? '#e6ebf0' : '#e8eef4';
  const rimColor = dark ? '#ffe8d2' : neutral ? '#eef1f4' : '#ffe9dc';
  const floorColor = dark ? '#1c1f1e' : neutral ? '#f7f7f7' : STUDIO_FLOOR;
  const segs = lite ? 32 : 64;
  const keyPos = dark || neutral ? ([0.9, 1.4, 0.55] as const) : ([-0.85, 1.85, 0.7] as const);
  return (
    <>
      {/* Soft wrap — photo is low-contrast, even, warm-neutral */}
      <hemisphereLight args={[hemiSky, hemiGround, dark ? 0.32 : neutral ? 0.7 : 0.78]} />
      <ambientLight intensity={dark ? 0.08 : 0.22} color={dark ? '#c8d0cc' : '#fff8f2'} />
      {/* Key softbox casts the only shadows: leaves onto soil, rim and each other. */}
      <directionalLight
        position={keyPos}
        intensity={key}
        color={keyColor}
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-0.2}
        shadow-camera-right={0.2}
        shadow-camera-top={0.2}
        shadow-camera-bottom={-0.2}
        shadow-camera-near={0.8}
        shadow-camera-far={3.4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.0006}
      />
      {!lite ? (
        <>
          {/* Broad fill opposite the softbox — kills hard STL facet shading */}
          <directionalLight
            position={[1.1, 0.85, -0.25]}
            intensity={dark ? 0.32 : neutral ? 0.48 : 0.42}
            color={fillColor}
          />
          <directionalLight
            position={[0.15, 0.55, 1.25]}
            intensity={dark ? 0.22 : neutral ? 0.2 : 0.2}
            color={rimColor}
          />
          {/* Soft bounce from the beige infinity floor */}
          <directionalLight
            position={[0.1, -0.35, 0.2]}
            intensity={dark ? 0 : 0.16}
            color="#f0e8de"
          />
        </>
      ) : null}
      {ground > 0 ? (
        <>
          {/* Ground stays shadow-map free — StudioShadow owns the soft pool, pot shells only. */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
            <circleGeometry args={[ground, segs]} />
            <meshStandardMaterial color={floorColor} roughness={0.97} metalness={0} />
          </mesh>
          {!lite ? (
            <StudioShadow
              contact={dark ? 0.7 : 0.5}
              pool={dark ? 0.5 : 0.36}
              lightFrom={[keyPos[0], keyPos[2]]}
              color={dark ? '#000000' : '#1a1510'}
            />
          ) : (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.01, 0.0005, -0.006]} renderOrder={-1}>
              <circleGeometry args={[ground * 0.55, 32]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.12} depthWrite={false} />
            </mesh>
          )}
        </>
      ) : null}
    </>
  );
}

/**
 * Resting yaw for Screen demos: turn the flat with the display to +Z so the
 * camera never reads a corner-forward pot when the face is showing.
 */
export function useScreenForwardYaw(fallback = 0) {
  const parts = usePrototypeParts();
  return parts.screen.forwardYaw ?? fallback;
}

export function PrototypeSway({
  children,
  base = 0.42,
  /** When set, resting yaw faces the Screen flat toward +Z (plus `base` sway). */
  faceScreen = false,
  extra,
}: {
  children: ReactNode;
  base?: number;
  faceScreen?: boolean;
  extra?: () => number;
}) {
  const g = useRef<THREE.Group>(null);
  const parts = usePrototypeParts();
  const facing = faceScreen ? parts.screen.forwardYaw : 0;
  useFrame(({ clock }, delta) => {
    const group = g.current;
    if (!group) return;
    const still = signals.reduced;
    const t = clock.elapsedTime;
    const p = signals.pointer;
    const yaw =
      facing +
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
