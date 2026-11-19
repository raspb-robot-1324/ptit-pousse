'use client';

import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildModule, DIM, type ModuleKey, type Part } from '@/components/three/pot-geometry';
import { signals } from '@/lib/signals';

/**
 * Shared pieces for every scene on the shared canvas.
 *
 * Geometry is built once per module and materials once per part kind, so the
 * whole page compiles a handful of shader programs instead of one per stage.
 */

export const MM = DIM.H * 0.001;
/** How far a stacked module rises at full explode. */
export const STACK_LIFT = 0.075;

const SIZES: Record<ModuleKey, [number, number, number]> = {
  core: [0.0939, 0.09, 0.078],
  tower: [0.0939, 0.096, 0.0788],
  screen: [0.0852, 0.09, 0.0958],
};

/** Bounding sphere of an assembly, including the travel of a lifted stack. */
export function envelope(model: ModuleKey, opts: { stack?: ModuleKey; plant?: boolean; opened?: boolean } = {}) {
  const base = SIZES[model];
  let hx = base[0] / 2;
  let hz = base[2] / 2;
  const yMin = -base[1];
  let yMax = opts.plant ? 0.082 : 0;
  if (opts.stack) {
    const s = SIZES[opts.stack];
    hx = Math.max(hx, s[0] / 2);
    hz = Math.max(hz, s[2] / 2);
    yMax = Math.max(yMax, s[1] + (opts.opened ? STACK_LIFT : 0));
  }
  return { yMin, yMax, cy: (yMin + yMax) / 2, radius: Math.hypot(hx, hz, (yMax - yMin) / 2) };
}

/* ------------------------------------------------------------ shared assets */

const partCache = new Map<ModuleKey, Part[]>();
function partsFor(kind: ModuleKey): Part[] {
  let p = partCache.get(kind);
  if (!p) {
    p = buildModule(kind);
    partCache.set(kind, p);
  }
  return p;
}

const COLOR: Partial<Record<string, string>> = {
  wall: '#f2f2f0',
  body: '#f2f2f0',
  reservoir: '#3a4a42',
  rail: '#ecece9',
  spigot: '#eeeeec',
  pod: '#f2f2f0',
  bezel: '#16181a',
  screen: '#0c0e10',
  usb: '#17181a',
  window: '#aeb9b4',
};
const ROUGH: Partial<Record<string, number>> = { screen: 0.24, bezel: 0.42, reservoir: 0.5, window: 0.14 };

let striation: THREE.CanvasTexture | null = null;
function printLines(): THREE.CanvasTexture | null {
  if (striation || typeof document === 'undefined') return striation;
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#f2f2f0';
  ctx.fillRect(0, 0, 8, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 9 === 0 ? '#cccccc' : '#dededa';
    ctx.fillRect(0, y, 8, 1);
  }
  striation = new THREE.CanvasTexture(canvas);
  striation.wrapS = THREE.RepeatWrapping;
  striation.wrapT = THREE.RepeatWrapping;
  striation.repeat.set(1, 4);
  return striation;
}

const materials = new Map<string, THREE.MeshStandardMaterial>();
function materialFor(kind: string): THREE.MeshStandardMaterial {
  let m = materials.get(kind);
  if (m) return m;
  const printed = kind === 'wall' || kind === 'body' || kind === 'pod';
  m = new THREE.MeshStandardMaterial({
    color: COLOR[kind] ?? '#f2f2f0',
    roughness: ROUGH[kind] ?? 0.84,
    metalness: kind === 'screen' || kind === 'bezel' ? 0.1 : 0,
    emissive: kind === 'screen' ? '#8fbf9c' : '#000000',
    emissiveIntensity: kind === 'screen' ? 0.6 : 0,
    bumpMap: printed ? printLines() : null,
    bumpScale: 0.00028,
    side: THREE.DoubleSide,
  });
  materials.set(kind, m);
  return m;
}

/* -------------------------------------------------------------- primitives */

/** One module. `explode` is read every frame, so it can be a live getter. */
export function ModuleGroup({
  kind,
  explode = 0,
}: {
  kind: ModuleKey;
  explode?: number | (() => number);
}) {
  const group = useRef<THREE.Group>(null);
  const list = partsFor(kind);
  const eased = useRef(typeof explode === 'number' ? explode : 0);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const target = typeof explode === 'number' ? explode : explode();
    eased.current += (target - eased.current) * (1 - Math.exp(-delta * 8));
    const e = eased.current;
    for (let i = 0; i < list.length; i++) {
      const part = list[i];
      const obj = g.children[i];
      if (!obj) continue;
      const r = part.rest;
      const x = part.explode;
      obj.position.set(r.x + (x.x - r.x) * e, r.y + (x.y - r.y) * e, r.z + (x.z - r.z) * e);
    }
    if (kind === 'screen' && !signals.reduced) {
      materialFor('screen').emissiveIntensity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.15));
    }
  });

  return (
    <group ref={group}>
      {list.map((p) => (
        <mesh key={p.key} geometry={p.geometry} material={materialFor(p.kind)} position={p.rest} />
      ))}
    </group>
  );
}

let blobTexture: THREE.CanvasTexture | null = null;
function blob(): THREE.CanvasTexture | null {
  if (blobTexture || typeof document === 'undefined') return blobTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  blobTexture = new THREE.CanvasTexture(c);
  return blobTexture;
}

/** A baked contact shadow: one textured quad instead of a shadow pass. */
export function ContactBlob({ opacity = 0.42, size = 0.17 }: { opacity?: number; size?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -MM - 0.0015, 0]} renderOrder={-1}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={blob()} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[0.55, 1.1, 0.7]} intensity={1.55} />
      <directionalLight position={[-0.8, 0.5, -0.5]} intensity={0.5} />
    </>
  );
}

/* --------------------------------------------------------------------- rig */

export interface Shot {
  dir: THREE.Vector3;
  target: THREE.Vector3;
  radius: number;
  /** Share of the view's short side the bounding sphere should fill, 0..1. */
  fill: number;
}

/**
 * Solves camera distance from the view's live aspect every frame, then damps
 * toward it. The view can be any shape — a portrait column, a 21:9 room, a
 * box being scaled by a scroll timeline — and the object keeps its weight.
 */
export function FitRig({ shot, damping = 4.5 }: { shot: (out: Shot) => void; damping?: number }) {
  const want = useRef<Shot>({ dir: new THREE.Vector3(0, 0, 1), target: new THREE.Vector3(), radius: 0.1, fill: 0.8 });
  const cur = useRef({ dir: new THREE.Vector3(0, 0, 1), target: new THREE.Vector3(), dist: 1, ready: false });

  useFrame(({ camera }, delta) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const w = want.current;
    shot(w);
    const vFov = (camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const half = Math.min(vFov, hFov) / 2;
    const dist = w.radius / Math.tan(half * Math.min(0.96, Math.max(0.05, w.fill)));

    const c = cur.current;
    if (!c.ready) {
      c.dir.copy(w.dir).normalize();
      c.target.copy(w.target);
      c.dist = dist;
      c.ready = true;
    } else {
      const k = 1 - Math.exp(-delta * damping);
      c.dir.lerp(w.dir, k).normalize();
      c.target.lerp(w.target, k);
      c.dist += (dist - c.dist) * k;
    }
    camera.position.copy(c.target).addScaledVector(c.dir, c.dist);
    camera.lookAt(c.target);
  });

  return null;
}

/** Idle sway and a damped lean toward the pointer. */
export function Sway({
  children,
  base = 0.36,
  spin = true,
  lean = true,
  extra,
}: {
  children: ReactNode;
  base?: number;
  spin?: boolean;
  lean?: boolean;
  /** Additional yaw, read every frame (scroll-driven turns). */
  extra?: () => number;
}) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const group = g.current;
    if (!group) return;
    const still = signals.reduced;
    const t = clock.elapsedTime;
    const p = signals.pointer;
    const yaw = base + (spin && !still ? Math.sin(t * 0.16) * 0.085 : 0) + (lean && !still ? p.x * 0.16 : 0) + (extra ? extra() : 0);
    const pitch = lean && !still ? -p.y * 0.07 : 0;
    const k = 1 - Math.exp(-delta * 3.2);
    group.rotation.y += (yaw - group.rotation.y) * k;
    group.rotation.x += (pitch - group.rotation.x) * k;
  });
  return <group ref={g}>{children}</group>;
}

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
