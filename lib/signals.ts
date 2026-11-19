/**
 * Scroll → 3D, without React.
 *
 * ScrollTrigger writes these numbers on every scroll tick; the 3D rigs read
 * them inside useFrame and damp toward them. Nothing here is state, so a
 * scrolling page never causes a React commit.
 */
export const signals = {
  /** 0..1 travel of the hero pin; `intro` is the 0..1 load-in. */
  hero: { p: 0, intro: 0 },
  /** Active module (0..2) and the 0..1 travel inside that chapter. */
  anatomy: { index: 0, t: 0 },
  /** 0..1 travel of the rail room. */
  arch: { p: 0 },
  /** Active feature step and its 0..1 travel. */
  features: { index: 0, t: 0 },
  /** 0..1 travel of the companion room. */
  companion: { p: 0 },
  /** Pointer, -1..1 across the viewport, +y up. */
  pointer: { x: 0, y: 0 },
  /** Set once, read everywhere: stills idle motion when true. */
  reduced: false,
};
