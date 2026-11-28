'use client';

import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModuleKey } from '@/components/three/pot-geometry';
import Sprout from '@/components/three/Sprout';
import {
  ContactBlob, FitRig, MM, ModuleGroup, STACK_LIFT, StudioLights, Sway,
  envelope, smooth, v3, type Shot,
} from '@/components/three/Product';
import { signals } from '@/lib/signals';

/* ==================================================================== hero */

/**
 * The pot alone. As the hero is scrolled, the DOM box carrying this view
 * travels to the centre of the screen; here the object turns a quarter and
 * the camera rises to look down into the soil — "look closer", literally.
 */
export function HeroScene() {
  const env = useMemo(() => envelope('core', { plant: true }), []);
  const from = useMemo(() => v3(0.27, 0.142, 0.44).normalize(), []);
  const to = useMemo(() => v3(0.1, 0.27, 0.46).normalize(), []);

  const shot = (o: Shot) => {
    const p = smooth(0, 1, signals.hero.p);
    o.dir.lerpVectors(from, to, p).normalize();
    o.target.set(0, env.cy - p * 0.012, 0);
    o.radius = env.radius;
    o.fill = 0.86;
  };

  return (
    <>
      <StudioLights />
      <FitRig shot={shot} damping={6} />
      <Rise>
        <Sway base={0.36} extra={() => -smooth(0, 1, signals.hero.p) * 1.25 + (1 - signals.hero.intro) * 1.6}>
          <ModuleGroup kind="core" />
          <Sprout />
        </Sway>
        <ContactBlob />
      </Rise>
    </>
  );
}

/** Lifts its children up from below the view's bottom edge on load. */
function Rise({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const k = signals.reduced ? 1 : signals.hero.intro;
    g.current.position.y = -(1 - k) * 0.3;
  });
  return <group ref={g}>{children}</group>;
}

/* ================================================================ carousel */

export interface Slot {
  model: ModuleKey;
  plant?: boolean;
  /** Camera direction for this slot, object space. */
  dir: [number, number, number];
  /** Explode reached at the middle of the slot's travel. */
  explode?: number;
}

/**
 * Modules on a vertical reel. The active one sits in frame; the next waits
 * below the view's bottom edge, the last has left through the top. The
 * scissor is the mask, so a module change reads as one object handing the
 * frame to the next, and the camera orbits between their best angles.
 */
export function CarouselScene({
  slots,
  source,
  fill = 0.78,
  spacing = 0.26,
}: {
  slots: Slot[];
  source: () => { index: number; t: number };
  fill?: number;
  spacing?: number;
}) {
  const envs = useMemo(() => slots.map((s) => envelope(s.model, { plant: s.plant })), [slots]);
  const radius = useMemo(() => Math.max(...envs.map((e) => e.radius)), [envs]);
  const dirs = useMemo(() => slots.map((s) => v3(...s.dir).normalize()), [slots]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const at = useRef(source().index);

  useFrame(({ camera }, delta) => {
    const target = source().index;
    at.current += (target - at.current) * (1 - Math.exp(-delta * (signals.reduced ? 60 : 4.2)));
    if (Math.abs(target - at.current) < 1e-4) at.current = target;
    // The rig fits the short side, so a portrait view sees further up and down:
    // the waiting modules have to sit further out to stay below the edge.
    const aspect = camera instanceof THREE.PerspectiveCamera ? camera.aspect : 1;
    const gap = spacing * Math.max(1, 1 / aspect);
    for (let k = 0; k < slots.length; k++) {
      const g = refs.current[k];
      if (!g) continue;
      const off = at.current - k;
      g.visible = Math.abs(off) < 1.02;
      g.position.y = off * gap - envs[k].cy + envs[0].cy;
      g.rotation.y = off * 1.1;
    }
  });

  const shot = (o: Shot) => {
    const a = Math.min(slots.length - 1, Math.max(0, at.current));
    const i = Math.floor(a);
    const j = Math.min(slots.length - 1, i + 1);
    o.dir.lerpVectors(dirs[i], dirs[j], a - i).normalize();
    o.target.set(0, envs[0].cy, 0);
    o.radius = radius;
    o.fill = fill;
  };

  return (
    <>
      <StudioLights />
      <FitRig shot={shot} damping={5} />
      {slots.map((slot, k) => (
        <group key={`${slot.model}-${k}`} ref={(node) => { refs.current[k] = node; }}>
          <Sway base={0.36}>
            <ModuleGroup
              kind={slot.model}
              explode={() => {
                if (!slot.explode) return 0;
                const s = source();
                if (s.index !== k) return 0;
                // Opens as the step is read, closes before the reel moves.
                return slot.explode * smooth(0.08, 0.42, s.t) * (1 - smooth(0.78, 0.98, s.t));
              }}
            />
            {slot.plant ? <Sprout /> : null}
          </Sway>
          <ContactBlob />
        </group>
      ))}
    </>
  );
}

/* ==================================================================== rail */

/**
 * Core and Screen, mated. Scroll lifts the Screen off the rail while the
 * camera swings round and pulls back, so the open joint is the last thing
 * in frame.
 */
export function ArchScene() {
  const closed = useMemo(() => envelope('core', { stack: 'screen' }), []);
  const open = useMemo(() => envelope('core', { stack: 'screen', opened: true }), []);
  const d1 = useMemo(() => v3(0.54, 0.13, 0.92).normalize(), []);
  const d2 = useMemo(() => v3(0.16, 0.28, 1.05).normalize(), []);
  const stack = useRef<THREE.Group>(null);
  const lift = useRef(0);

  const opened = () => smooth(0.14, 0.66, signals.arch.p);

  useFrame((_, delta) => {
    const s = stack.current;
    if (!s) return;
    lift.current += (opened() - lift.current) * (1 - Math.exp(-delta * 7));
    s.position.y = MM + lift.current * STACK_LIFT;
    s.rotation.y = -lift.current * 0.08;
  });

  const shot = (o: Shot) => {
    const m = smooth(0.08, 0.9, signals.arch.p);
    const e = opened();
    o.dir.lerpVectors(d1, d2, m).normalize();
    o.target.set(0, THREE.MathUtils.lerp(closed.cy, open.cy, e), 0);
    o.radius = THREE.MathUtils.lerp(closed.radius, open.radius, e);
    o.fill = THREE.MathUtils.lerp(0.7, 0.84, m);
  };

  return (
    <>
      <StudioLights />
      <FitRig shot={shot} damping={5} />
      <Sway base={0.36} spin>
        <ModuleGroup kind="core" explode={opened} />
        <group ref={stack} position={[0, MM, 0]}>
          <ModuleGroup kind="screen" />
        </group>
      </Sway>
    </>
  );
}

/* ================================================================== screen */

export function CompanionScene() {
  const env = useMemo(() => envelope('screen'), []);
  const d = useMemo(() => v3(0.3, 0.14, 0.5).normalize(), []);
  const shot = (o: Shot) => {
    o.dir.copy(d);
    o.target.set(0, env.cy, 0);
    o.radius = env.radius;
    o.fill = 0.74;
  };
  return (
    <>
      <StudioLights />
      <FitRig shot={shot} />
      <Sway base={0.5}>
        <ModuleGroup kind="screen" explode={() => 0.45 + smooth(0.1, 0.9, signals.companion.p) * 0.55} />
      </Sway>
    </>
  );
}
