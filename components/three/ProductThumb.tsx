'use client';

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PrototypeMesh,
  PrototypeSway,
  WarmRoomLights,
  prototypeEnvelope,
} from '@/components/three/PrototypeB3';
import { prefersReducedMotion, useMediaQuery } from '@/lib/scroll';

function FrameCamera({ screen }: { screen: boolean }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const env = prototypeEnvelope({ plant: true });
    // Screen: dead-on to the display flat. Core: three-quarter.
    // Pull back + look slightly low so foliage doesn't clip the top of cart tiles.
    camera.position.set(screen ? 0.02 : 0.38, env.cy + 0.05, screen ? 0.64 : 0.54);
    camera.lookAt(0, env.cy * 0.55, 0);
    camera.updateProjectionMatrix();
  }, [camera, screen]);
  return null;
}

function ThumbScene({ screen, lite }: { screen: boolean; lite: boolean }) {
  const still = prefersReducedMotion();
  const sway = still || lite ? (screen ? 0.02 : 0.12) : screen ? 0.06 : 0.55;
  return (
    <>
      <color attach="background" args={['#f7f7f7']} />
      <WarmRoomLights ground={lite ? 0.09 : 0.11} neutral lite={lite} />
      <FrameCamera screen={screen} />
      <Suspense fallback={null}>
        <PrototypeSway base={sway} faceScreen={screen}>
          <PrototypeMesh plant screen={screen} explode={0} />
        </PrototypeSway>
      </Suspense>
    </>
  );
}

/** Compact live B7 / B8 preview for shop cards and cart lines. */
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
  const [mounted, setMounted] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible) setMounted(true);
        setOnScreen(visible);
      },
      { root: null, rootMargin: '240px 0px', threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      {mounted && <Canvas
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
      </Canvas>}
    </div>
  );
}
