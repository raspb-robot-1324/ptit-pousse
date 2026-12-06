'use client';

import { Suspense, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ModuleKey } from '@/components/three/pot-geometry';
import { FitRig, smooth, v3, type Shot } from '@/components/three/Product';
import {
  PrototypeMesh,
  PrototypeSway,
  WarmRoomLights,
  prototypeEnvelope,
} from '@/components/three/PrototypeB3';
import { signals } from '@/lib/signals';
import { useMediaQuery } from '@/lib/scroll';

function PrototypeStage({
  dark = false,
  explode = 0,
  plant = false,
  screen = false,
  screenScale = 1.35,
  showWicks = false,
  water = 0,
  shot,
  damping = 5,
  swayBase = 0.42,
  extraYaw,
  ground = 0.14,
}: {
  dark?: boolean;
  explode?: number | (() => number);
  plant?: boolean;
  screen?: boolean;
  screenScale?: number;
  showWicks?: boolean;
  water?: number | (() => number);
  shot: (o: Shot) => void;
  damping?: number;
  swayBase?: number;
  extraYaw?: () => number;
  ground?: number;
}) {
  // Soft shadow maps hitch phones during scrubbed scroll — lite = disc + fewer lights.
  const mobile = useMediaQuery('(max-width: 860px)');
  // Screen demos face the display flat toward camera; Core keeps its own base yaw.
  const sway = screen ? (mobile ? 0.02 : 0.04) : mobile ? swayBase * 0.55 : swayBase;
  return (
    <>
      <WarmRoomLights dark={dark} ground={ground} lite={mobile} />
      <FitRig shot={shot} damping={damping} />
      <Suspense fallback={null}>
        <PrototypeSway base={sway} faceScreen={screen} extra={extraYaw}>
          <PrototypeMesh
            explode={explode}
            plant={plant}
            screen={screen}
            screenScale={screenScale}
            showWicks={showWicks}
            water={water}
          />
        </PrototypeSway>
      </Suspense>
    </>
  );
}

/* ==================================================================== hero */

export function HeroScene() {
  const env = useMemo(() => prototypeEnvelope({ plant: true }), []);
  const from = useMemo(() => v3(0.42, 0.32, 0.78).normalize(), []);
  const to = useMemo(() => v3(0.28, 0.4, 0.7).normalize(), []);

  const shot = (o: Shot) => {
    const p = smooth(0, 1, signals.hero.p);
    o.dir.lerpVectors(from, to, p).normalize();
    o.target.set(0, env.cy + 0.01, 0);
    o.radius = env.radius;
    o.fill = 0.76;
  };

  return (
    <Rise>
      <PrototypeStage
        plant
        ground={0.11}
        shot={shot}
        damping={6}
        swayBase={0.28}
        explode={0}
        extraYaw={() => -smooth(0, 1, signals.hero.p) * 0.55 + (1 - signals.hero.intro) * 1.0}
      />
    </Rise>
  );
}

function Rise({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const k = signals.reduced ? 1 : signals.hero.intro;
    g.current.position.y = -(1 - k) * 0.18;
  });
  return <group ref={g}>{children}</group>;
}

/* ================================================================ carousel */

export interface Slot {
  model: ModuleKey;
  plant?: boolean;
  dir: [number, number, number];
  explode?: number;
  screen?: boolean;
  showWicks?: boolean;
}

/**
 * Section 01 — Core opens (base + wicks), then Screen with a large face.
 */
export function CarouselScene({
  slots,
  source,
  fill = 0.6,
  spacing = 0.32,
}: {
  slots: Slot[];
  source: () => { index: number; t: number };
  fill?: number;
  spacing?: number;
}) {
  const envClosed = useMemo(() => prototypeEnvelope({ plant: true }), []);
  const envOpen = useMemo(() => prototypeEnvelope({ open: true, plant: true }), []);
  const dirs = useMemo(() => slots.map((s) => v3(...s.dir).normalize()), [slots]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const at = useRef(source().index);

  const mobile = useMediaQuery('(max-width: 860px)');

  useFrame(({ camera }, delta) => {
    const target = source().index;
    at.current += (target - at.current) * (1 - Math.exp(-delta * (signals.reduced ? 60 : 4.2)));
    if (Math.abs(target - at.current) < 1e-4) at.current = target;
    const aspect = camera instanceof THREE.PerspectiveCamera ? camera.aspect : 1;
    const gap = spacing * Math.max(1, 1 / aspect) * (mobile ? 1.15 : 1);
    for (let k = 0; k < slots.length; k++) {
      const g = refs.current[k];
      if (!g) continue;
      const off = at.current - k;
      // Phones: hide the neighbor earlier so it doesn't peek under the stage clip.
      g.visible = Math.abs(off) < (mobile ? 0.92 : 1.02);
      g.position.y = off * gap;
      g.rotation.y = off * 0.75;
    }
  });

  const shot = (o: Shot) => {
    const a = Math.min(slots.length - 1, Math.max(0, at.current));
    const i = Math.floor(a);
    const j = Math.min(slots.length - 1, i + 1);
    const slot = slots[i];
    const openAmt = slot.explode
      ? (() => {
          const s = source();
          if (s.index !== i) return 0;
          return slot.explode! * smooth(0.08, 0.42, s.t) * (1 - smooth(0.78, 0.98, s.t));
        })()
      : 0;
    o.dir.lerpVectors(dirs[i], dirs[j], a - i).normalize();
    o.target.set(0, THREE.MathUtils.lerp(envClosed.cy, envOpen.cy, openAmt), 0);
    o.radius = THREE.MathUtils.lerp(envClosed.radius, envOpen.radius, openAmt);
    o.fill = fill;
  };

  return (
    <>
      <WarmRoomLights ground={0.13} lite={mobile} />
      <FitRig shot={shot} damping={5} />
      <Suspense fallback={null}>
        {slots.map((slot, k) => {
          const showScreen = slot.screen ?? slot.model === 'screen';
          return (
          <group key={`${slot.model}-${k}`} ref={(node) => { refs.current[k] = node; }}>
            <PrototypeSway
              base={showScreen ? (mobile ? 0.04 : 0.08) : mobile ? 0.18 : 0.34}
              faceScreen={showScreen}
            >
              <PrototypeMesh
                plant={slot.plant || slot.model === 'screen' || slot.model === 'core'}
                screen={showScreen}
                screenScale={1.35}
                showWicks={slot.showWicks ?? slot.model === 'core'}
                water={() => {
                  // Core: water appears as the pot lifts — hands off to 02 refill.
                  if (!slot.showWicks && slot.model !== 'core') return 0;
                  const s = source();
                  if (s.index !== k) return 0;
                  const open = (slot.explode ?? 0) * smooth(0.08, 0.5, s.t);
                  // Stay open at the end of 01 so 02 can continue the refill.
                  return smooth(0.2, 0.65, open);
                }}
                explode={() => {
                  if (!slot.explode) return 0;
                  const s = source();
                  if (s.index !== k) return 0;
                  // Open and hold — do not close before Architecture takes over.
                  return slot.explode * smooth(0.08, 0.55, s.t);
                }}
              />
            </PrototypeSway>
          </group>
          );
        })}
      </Suspense>
    </>
  );
}

/* ==================================================================== rail */

/**
 * Continues from Anatomy’s open Core: finish filling water, then screw back.
 * Camera stays on the ±X side so the baked ±Z connector bars stay in silhouette
 * (no fake glowing overlays — those bars are in the STL).
 */
export function ArchScene() {
  const env = useMemo(() => prototypeEnvelope({ open: true, plant: true }), []);
  // True side look: from +X the ±Z bars read left/right on the pot.
  const d1 = useMemo(() => v3(1.0, 0.22, 0.12).normalize(), []);
  const d2 = useMemo(() => v3(0.92, 0.28, -0.18).normalize(), []);

  const phase = () => {
    const p = signals.arch.p;
    const open = 1 - smooth(0.48, 0.88, p);
    const water = THREE.MathUtils.lerp(0.45, 1, smooth(0.02, 0.42, p));
    return { open, water };
  };

  const shot = (o: Shot) => {
    const m = smooth(0.05, 0.9, signals.arch.p);
    const { open } = phase();
    o.dir.lerpVectors(d1, d2, m).normalize();
    o.target.set(0, THREE.MathUtils.lerp(env.cy, 0.035, open), 0);
    o.radius = env.radius * (1 + open * 0.18);
    o.fill = THREE.MathUtils.lerp(0.78, 0.7, open);
  };

  return (
    <PrototypeStage
      dark
      plant
      showWicks
      ground={0.14}
      shot={shot}
      damping={5}
      // Keep yaw near 0: side camera (+X) sees ±Z bars as left/right extrusions.
      swayBase={0.06}
      explode={() => phase().open}
      water={() => phase().water}
      // Gentle rock only — a full turn hides the bars behind the pot body.
      extraYaw={() => Math.sin(smooth(0.05, 0.95, signals.arch.p) * Math.PI) * 0.28}
    />
  );
}

/**
 * One Core: scroll from screwed → unscrewed → refill (water rises).
 */
export function FeatureScene() {
  const envClosed = useMemo(() => prototypeEnvelope({ plant: true }), []);
  const envOpen = useMemo(() => prototypeEnvelope({ open: true, plant: true }), []);
  const dClosed = useMemo(() => v3(0.42, 0.38, 0.78).normalize(), []);
  const dOpen = useMemo(() => v3(0.62, 0.42, 0.55).normalize(), []);

  const phase = () => {
    // Two feature steps: watering then refill — progress 0→1 across both.
    const p = (signals.features.index + signals.features.t) / 2;
    const open = smooth(0.05, 0.55, p);
    const water = smooth(0.35, 0.95, p);
    return { p, open, water };
  };

  const shot = (o: Shot) => {
    const { p, open } = phase();
    o.dir.lerpVectors(dClosed, dOpen, p).normalize();
    o.target.set(0, THREE.MathUtils.lerp(envClosed.cy, 0.035, open), 0);
    o.radius = THREE.MathUtils.lerp(envClosed.radius, envOpen.radius * 1.05, open);
    o.fill = THREE.MathUtils.lerp(0.64, 0.7, open);
  };

  return (
    <PrototypeStage
      plant
      showWicks
      ground={0.12}
      shot={shot}
      damping={4.5}
      swayBase={0.26}
      explode={() => phase().open}
      water={() => phase().water}
    />
  );
}

/* ================================================================== screen */

export function CompanionScene() {
  const env = useMemo(() => prototypeEnvelope({ plant: true }), []);
  // Almost head-on so the flat with the Screen reads forward (not a corner).
  const d = useMemo(() => v3(0.04, 0.14, 0.96).normalize(), []);
  const shot = (o: Shot) => {
    o.dir.copy(d);
    o.target.set(0, env.cy * 1.02, 0);
    o.radius = env.radius * 0.78;
    o.fill = 0.74;
  };
  return (
    <PrototypeStage
      dark
      plant
      screen
      screenScale={1.35}
      ground={0.12}
      shot={shot}
      swayBase={0.08}
      explode={0}
    />
  );
}
