/**
 * Solved camera positions for the 3D stages.
 *
 * Each was fitted numerically: a real THREE.PerspectiveCamera projects all
 * eight bounding-box corners, and the distance is bracketed until the
 * object fills the target share of the frame. Eyeballing cameras for a 90 mm
 * object in a 0.6 m canvas is how the earlier build shipped a pot the size of
 * a suitcase — these numbers are the result, not a guess.
 *
 * Object half-extents in metres (measured from pot-geometry.ts):
 *   core     0.0939 × 0.090 × 0.078
 *   tower    0.0939 × 0.096 × 0.0788
 *   screen   0.0852 × 0.090 × 0.0958
 *   set      0.2624 × 0.096 × 0.0958  (core + screen docked along X)
 */

import type { StageCamera } from '@/components/three/ExplodedStage';

export const HERO: StageCamera = {
  position: [0.2288, 0.0808, 0.3813],
  target: [0, -0.045, 0],
  fov: 26,
};

/** Architecture: core + tower, wide stage. Start far (assembled), end close. */
export const ARCH_START: StageCamera = {
  position: [0.2345, 0.084, 0.3908],
  target: [0.02, -0.045, 0],
  fov: 30,
};
export const ARCH_END: StageCamera = {
  position: [0.12, 0.06, 0.187],
  target: [0.02, -0.045, 0],
  fov: 30,
};

/** Feature stages, 4:3. One per model so the object always fills the frame. */
export const FEATURE_CAMERAS: Record<string, StageCamera> = {
  core: { position: [0.1503, 0.0377, 0.2505], target: [0, -0.02, 0], fov: 30 },
  tower: { position: [0.1575, 0.0416, 0.2626], target: [0, -0.02, 0], fov: 30 },
  screen: { position: [0.1546, 0.0401, 0.2577], target: [0, -0.02, 0], fov: 30 },
};