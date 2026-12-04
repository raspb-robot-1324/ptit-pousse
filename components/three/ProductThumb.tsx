'use client';

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Sprout from '@/components/three/Sprout';
import {
  PrototypeMesh,
  PrototypeSway,
  WarmRoomLights,
  prototypeEnvelope,
  usePrototypeParts,
} from '@/components/three/PrototypeB3';
import { prefersReducedMotion, useMediaQuery } from '@/lib/scroll';

function PlantInMouth() {
  const parts = usePrototypeParts();
  return (
    <group position={[parts.mouth.x, parts.mouth.y - 0.012, parts.mouth.z]} scale={0.95}>
      <Sprout />
    </group>
  );
}

function FrameCamera({ screen }: { screen: boolean }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const env = prototypeEnvelope();
    // Pull back + look slightly low so foliage doesn't clip the top of cart tiles.
    camera.position.set(screen ? 0.34 : 0.38, env.cy + 0.06, screen ? 0.56 : 0.54);
    camera.lookAt(0, env.cy * 0.55, 0);
    camera.updateProjectionMatrix();
  }, [camera, screen]);
  return null;
}

function ThumbScene({ screen, lite }: { screen: boolean; lite: boolean }) {
  const still = prefersReducedMotion();
  return (
    <>
      <color attach="background" args={['#f7f7f7']} />
      <WarmRoomLights ground={lite ? 0.09 : 0.11} neutral lite={lite} />
      <FrameCamera screen={screen} />
      <Suspense fallback={null}>
        <PrototypeSway base={still || lite ? 0.12 : screen ? 0.25 : 0.55}>
          <PrototypeMesh screen={screen} screenScale={1.1} explode={0} />
          <PlantInMouth />
        </PrototypeSway>
      </Suspense>
    </>
  );
}

/** Compact live B3 preview for shop cards and cart lines. */
export default function ProductThumb({
  variant,
  className,
  label,
}: {
  variant: 'A' | 'B' | string;
  className?: string;
  label: string;
}) {
  const screen = variant === 'B';
  const mobile = useMediaQuery('(max-width: 860px)');
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const host = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setOnScreen(entries.some((e) => e.isIntersecting));
      },
      { root: null, rootMargin: '64px 0px', threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      <Canvas
        // Pause offscreen; on-screen loop stays light (sway already respects reduced motion).
        frameloop={onScreen ? 'always' : 'never'}
        dpr={mobile ? [1, 1.5] : [1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: mobile ? 'low-power' : 'high-performance' }}
        camera={{ fov: 32, near: 0.01, far: 4 }}
        style={{ width: '100%', height: '100%', display: 'block' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.15;
        }}
      >
        <ThumbScene screen={screen} lite={mobile || reduced} />
      </Canvas>
    </div>
  );
}
