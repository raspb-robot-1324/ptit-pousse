'use client';

import ExplodedStage, { type StageCamera } from '@/components/three/ExplodedStage';
import type { ModuleKey } from '@/components/three/pot-geometry';

/** The hero composition: one pot, one small living thing, no turntable. */
const HERO_CAMERA: StageCamera = {
  position: [0.27, 0.13, 0.44],
  target: [0, -0.012, 0],
  fov: 27,
};

export default function HeroStage({
  model = 'core',
  className = '',
  label = "P'tit Pousse planter with a small plant, three-quarter view",
}: {
  model?: ModuleKey;
  className?: string;
  label?: string;
}) {
  return (
    <ExplodedStage
      model={model}
      camera={HERO_CAMERA}
      fill={88}
      spin
      pointer
      plant
      className={className}
      label={label}
    />
  );
}
