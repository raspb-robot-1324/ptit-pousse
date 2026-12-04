'use client';

import { Suspense, useLayoutEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import Sprout from '@/components/three/Sprout';
import {
  PrototypeMesh,
  PrototypeSway,
  WarmRoomLights,
  prototypeEnvelope,
  usePrototypeParts,
} from '@/components/three/PrototypeB3';

function PlantInMouth() {
  const parts = usePrototypeParts();
  return (
    <group position={[parts.mouth.x, parts.mouth.y - 0.004, parts.mouth.z]} scale={0.9}>
      <Sprout />
    </group>
  );
}

function FrameCamera({ screen }: { screen: boolean }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const env = prototypeEnvelope();
    // Pulled back so the whole pot + ground read in the thumb.
    // Cart thumbs stay more zoomed out than page stages.
    camera.position.set(screen ? 0.28 : 0.32, env.cy + 0.1, screen ? 0.46 : 0.44);
    camera.lookAt(0, env.cy * 0.8, 0);
    camera.updateProjectionMatrix();
  }, [camera, screen]);
  return null;
}

function ThumbScene({ screen }: { screen: boolean }) {
  return (
    <>
      <color attach="background" args={['#f7f7f7']} />
      <WarmRoomLights ground={0.11} neutral />
      <FrameCamera screen={screen} />
      <Suspense fallback={null}>
        <PrototypeSway base={screen ? 0.25 : 0.55}>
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
  return (
    <div className={className} role="img" aria-label={label}>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false }}
        camera={{ fov: 28, near: 0.01, far: 4 }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <ThumbScene screen={screen} />
      </Canvas>
    </div>
  );
}
