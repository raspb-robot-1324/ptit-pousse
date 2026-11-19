'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildModule, DIM, type Part, type ModuleKey } from '@/components/three/pot-geometry';
import { useCanRender3D } from '@/lib/scroll';
import Sprout from '@/components/three/Sprout';

/**
 * One stage, shared by every room.
 *
 * The camera distance is solved numerically from the live aspect ratio, so a
 * 90 mm object fills the frame at 4:3 and at 21:9 alike. Every transform is
 * damped in useFrame rather than snapped from React state — that is the
 * difference between an object that moves and one that twitches.
 */
export interface StageCamera {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

interface Props {
  model: ModuleKey;
  /** 0 = assembled, 1 = fully separated. */
  explode?: number;
  stack?: ModuleKey | null;
  side?: ModuleKey | null;
  camera?: StageCamera;
  /** Share of the frame the object should fill, in percent. */
  fill?: number;
  spin?: boolean;
  explodeStack?: number;
  explodeSide?: number;
  /** Adds a small living plant above the mouth. */
  plant?: boolean;
  /** Gentle cursor parallax on the assembly. */
  pointer?: boolean;
  /**
   * Camera scrub: at progress 0 the camera sits at `camera`, at 1 at
   * `camera2`, damped in useFrame. The travel itself is owned by scroll.
   */
  scrub?: Scrub | null;
  className?: string;
  label: string;
}

export interface Scrub {
  camera2: StageCamera;
  progress: number;
  /** 0..1 window inside the travel where the camera actually moves. */
  from?: number;
  to?: number;
}

export const DEFAULT_CAMERA: StageCamera = {
  position: [0.2288, 0.0808, 0.3813],
  target: [0, -0.045, 0],
  fov: 26,
};

const SIZES: Record<ModuleKey, [number, number, number]> = {
  core: [0.0939, 0.09, 0.078],
  tower: [0.0939, 0.096, 0.0788],
  screen: [0.0852, 0.09, 0.0958],
};

const MM = DIM.H * 0.001;
/** How far the stacked module rises at full explode. */
const STACK_LIFT = 0.075;

/**
 * Half-extents of the whole assembly, including the travel the parts make
 * when they separate. Both the initial fit and the scrub's end framing read
 * from here: fitted to the mated pair alone, the flying module clips the top
 * of the frame halfway through the scroll.
 */
function envelope(
  model: ModuleKey,
  stack: ModuleKey | null,
  side: ModuleKey | null,
  plant: boolean,
  opened = false,
) {
  const base = SIZES[model];
  let hx = base[0] / 2;
  let hz = base[2] / 2;
  let yMin = -base[1];
  let yMax = plant ? 0.082 : 0;
  if (stack) {
    const s = SIZES[stack];
    hx = Math.max(hx, s[0] / 2);
    hz = Math.max(hz, s[2] / 2);
    yMax = Math.max(yMax, s[1] + (opened ? STACK_LIFT : 0));
  }
  if (side) {
    const s = SIZES[side];
    hx = Math.max(hx, base[0] / 2 + DIM.MATED * 0.001);
    hz = Math.max(hz, s[2] / 2);
  }
  return { hx, hz, yMin, yMax, radius: Math.hypot(hx, hz, (yMax - yMin) / 2) };
}

function FitCamera({
  camera, model, stack, side, fill, plant,
}: {
  camera: StageCamera;
  model: ModuleKey;
  stack: ModuleKey | null;
  side: ModuleKey | null;
  fill: number;
  plant: boolean;
}) {
  const { camera: cam, size } = useThree();

  useEffect(() => {
    if (!(cam instanceof THREE.PerspectiveCamera)) return;
    const aspect = Math.max(0.3, size.width / Math.max(1, size.height));
    const fov = camera.fov ?? 26;
    const target = new THREE.Vector3(...camera.target);

    // Frame the assembly as it is when the room starts: mated and closed. The
    // scrub below pulls back as the joint opens, so the first frame is the
    // object at its most present rather than at the size of its full travel.
    const env = envelope(model, stack, side, plant, false);

    const dir = new THREE.Vector3(...camera.position).sub(target).normalize();
    target.y = (env.yMin + env.yMax) / 2;

    // Fit the object's bounding sphere, not its rotated box corners. Fitting
    // the corners systematically overestimates near-perspective corners and
    // leaves the product at half the intended size in the frame.
    const radius = env.radius;
    const vFov = (fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const halfFov = Math.min(vFov, hFov) / 2;
    const share = Math.min(0.96, Math.max(0.05, fill / 100));
    const distance = radius / Math.tan(halfFov * share);

    cam.position.copy(target).addScaledVector(dir, distance);
    cam.lookAt(target);
    cam.fov = fov;
    cam.aspect = aspect;
    cam.near = 0.01;
    cam.far = 20;
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();
  }, [camera, model, stack, side, fill, plant, cam, size.width, size.height]);

  return null;
}

/** Fine horizontal print striations, generated once, never fetched. */
function useStriation(): THREE.CanvasTexture | null {
  return useMemo(() => {
    if (typeof document === 'undefined') return null;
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
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    return tex;
  }, []);
}

function ModuleGroup({
  kind, explode = 0, offset = [0, 0, 0],
}: {
  kind: ModuleKey;
  explode?: number;
  offset?: [number, number, number];
}) {
  const group = useRef<THREE.Group>(null);
  const parts = useRef<Part[] | null>(null);
  const eased = useRef(explode);
  const bump = useStriation();
  if (parts.current === null) parts.current = buildModule(kind);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    const list = parts.current;
    if (!g || !list) return;
    // Frame-rate independent spring toward the scroll-driven target.
    const k = 1 - Math.exp(-delta * 9);
    eased.current += (explode - eased.current) * k;
    const e = eased.current;
    const t = clock.getElapsedTime();
    for (let i = 0; i < list.length; i++) {
      const part = list[i];
      const obj = g.children[i];
      if (!obj) continue;
      const rest = part.rest;
      const ex = part.explode;
      obj.position.set(
        rest.x + (ex.x - rest.x) * e,
        rest.y + (ex.y - rest.y) * e,
        rest.z + (ex.z - rest.z) * e,
      );

      // The face is alive even at rest: a slow breath in the display's own
      // emission, so the module reads as powered rather than as a black disc.
      if (part.kind === 'screen') {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat && 'emissiveIntensity' in mat) {
          mat.emissiveIntensity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.15));
        }
      }
    }
  });

  return (
    <group ref={group} position={offset}>
      {parts.current.map((p) => (
        <mesh key={p.key} geometry={p.geometry} position={p.rest} castShadow receiveShadow>
          <meshStandardMaterial
            color={MATERIAL_COLOR[p.kind] ?? '#f2f2f0'}
            roughness={MATERIAL_ROUGH[p.kind] ?? 0.84}
            metalness={p.kind === 'screen' || p.kind === 'bezel' ? 0.1 : 0}
            emissive={p.kind === 'screen' ? '#8fbf9c' : '#000000'}
            emissiveIntensity={p.kind === 'screen' ? 0.6 : 0}
            bumpMap={p.kind === 'wall' || p.kind === 'body' || p.kind === 'pod' ? bump : null}
            bumpScale={0.00028}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Studio palette: the product is white on a light ground on purpose, so the
 * body leans grey and the only colour is the water, the glass and the plant.
 */
const MATERIAL_COLOR: Partial<Record<string, string>> = {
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

const MATERIAL_ROUGH: Partial<Record<string, number>> = {
  screen: 0.24,
  bezel: 0.42,
  reservoir: 0.5,
  window: 0.14,
};

/** Quarter-turn base, slow idle sway, damped cursor lean, camera scrub. */
function Assembly({
  model, explode, stack, side, plant, spin, pointer, radius, radiusOpen,
  scrub,
}: {
  model: ModuleKey;
  explode: number;
  stack: ModuleKey | null;
  side: ModuleKey | null;
  plant: boolean;
  spin: boolean;
  pointer: boolean;
  radius: number;
  radiusOpen: number;
  scrub: Scrub | null;
}) {
  const group = useRef<THREE.Group>(null);
  const stackGroup = useRef<THREE.Group>(null);
  const stackLift = useRef(0);
  const progress = useRef(scrub?.progress ?? 0);
  const from = scrub?.from ?? 0;
  const to = scrub?.to ?? 1;
  const look = useRef(new THREE.Vector3());
  const lookSet = useRef(false);
  const camEnd = useMemo(
    () =>
      scrub
        ? {
            pos: new THREE.Vector3(...scrub.camera2.position),
            tgt: new THREE.Vector3(...scrub.camera2.target),
          }
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scrub?.camera2.position, scrub?.camera2.target],
  );

  if (scrub) progress.current = scrub.progress;

  useFrame(({ camera, clock, pointer: p }, delta) => {
    const t = clock.getElapsedTime();
    const g = group.current;
    if (!g) return;

    // Idle sway + cursor lean.
    const targetY = 0.36 + (spin ? Math.sin(t * 0.16) * 0.085 : 0) + (pointer ? p.x * 0.15 : 0);
    const targetX = pointer ? -p.y * 0.075 : 0;
    const k = 1 - Math.exp(-delta * 3.2);
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;

    // The stacked module physically leaves the one below it. The lift is its
    // own damped value so the joint opens even when the scroll is released.
    if (stackGroup.current) {
      stackLift.current += (explode - stackLift.current) * (1 - Math.exp(-delta * 6));
      stackGroup.current.position.y = MM + stackLift.current * STACK_LIFT;
      stackGroup.current.rotation.y = -stackLift.current * 0.06;
    }

    // Camera scrub, damped toward the position the travel has earned.
    if (camEnd && camera instanceof THREE.PerspectiveCamera) {
      let m = progress.current;
      const span = Math.max(0.0001, to - from);
      m = Math.min(1, Math.max(0, (m - from) / span));
      // Ease the endpoints so the object is still at rest when the room starts.
      const e = m < 0.5 ? 2 * m * m : 1 - Math.pow(-2 * m + 2, 2) / 2;

      const fovRad = (camera.fov * Math.PI) / 180;
      const aspect = Math.max(0.3, camera.aspect);
      const hRad = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);
      const half = Math.min(fovRad, hRad) / 2;
      const share = 0.72;

      // End positions: same framing math FitCamera used, from camera2.
      const dirEnd = camEnd.pos.clone().sub(camEnd.tgt).normalize();
      const distEnd = radius / Math.tan(half * share);

      // Current desired position: lerp between the live camera distance at
      // start and the end distance, along a slerp of directions.
      const startDir = camera.position.clone().sub(look.current);
      const startDist = startDir.length();
      const desiredDist = THREE.MathUtils.lerp(startDist, distEnd, e);
      const desiredPos = camEnd.tgt.clone().add(startDir.normalize().lerp(dirEnd, e).multiplyScalar(desiredDist));
      // Follow the part that is moving: the look-at rises half the lift, so
      // the separating module stays inside the frame instead of climbing out
      // of the top while the base sinks toward the bottom edge.
      const desiredTgt = camEnd.tgt.clone().setY(camEnd.tgt.y + e * (radiusOpen - radius) * 0.55);

      const camK = 1 - Math.exp(-delta * 5);
      if (!lookSet.current) {
        look.current.copy(camera.position.clone().sub(new THREE.Vector3(0, 0, 0)).normalize().multiplyScalar(0));
        lookSet.current = true;
      }
      look.current.lerp(desiredTgt, camK);
      camera.position.lerp(desiredPos, camK);
      camera.lookAt(look.current);
      camera.fov = camera.fov;
    }
  });

  return (
    <group ref={group}>
      <ModuleGroup kind={model} explode={explode} />
      {stack ? (
        <group ref={stackGroup} position={[0, MM, 0]}>
          <ModuleGroup kind={stack} />
        </group>
      ) : null}
      {side ? <ModuleGroup kind={side} offset={[DIM.MATED * 0.001, 0, 0]} /> : null}
      {plant && !stack ? <Sprout /> : null}
    </group>
  );
}

export default function ExplodedStage({
  model,
  explode = 0,
  stack = null,
  side = null,
  camera = DEFAULT_CAMERA,
  fill = 72,
  spin = false,
  explodeStack = 0,
  explodeSide = 0,
  plant = false,
  pointer = false,
  scrub = null,
  className = '',
  label,
}: Props) {
  const can = useCanRender3D();

  if (!can) {
    return (
      <div className={`stage-fallback ${className}`} role="img" aria-label={label}>
        <span>3d view unavailable on this device</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`} role="img" aria-label={label}>
      <Canvas
        shadows
        dpr={[1, 1.8]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl, scene }) => {
          // A studio room, not a sun: soft even key light on a light ground.
          const pmrem = new THREE.PMREMGenerator(gl);
          const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
          scene.environment = env.texture;
          scene.environmentIntensity = 0.5;
          pmrem.dispose();
        }}
      >
        <FitCamera
          camera={camera}
          model={model}
          stack={stack}
          side={side}
          fill={fill}
          plant={plant}
        />

        <ambientLight intensity={0.45} />
        <directionalLight
          position={[0.55, 1.1, 0.7]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-0.8, 0.5, -0.5]} intensity={0.45} />

        <Assembly
          model={model}
          explode={explode}
          stack={stack}
          side={side}
          plant={plant}
          spin={spin}
          pointer={pointer}
          radius={envelope(model, stack, side, plant, false).radius}
          radiusOpen={envelope(model, stack, side, plant, true).radius}
          scrub={scrub}
        />
        {scrub ? null : (
          <ContactShadows
            position={[0, -MM - 0.004, 0]}
            opacity={0.24}
            scale={0.52}
            blur={2.6}
            far={0.45}
            resolution={1024}
            color="#5b5b55"
          />
        )}
      </Canvas>
    </div>
  );
}
