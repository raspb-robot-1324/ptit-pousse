'use client';

import * as THREE from 'three';

/** Photo-derived maps under `public/textures` (plant + soil: `scripts/gen-plant-textures.py`). */
export const TEX = {
  fdmAlbedo: '/textures/fdm-albedo.jpg',
  fdmBump: '/textures/fdm-bump.jpg',
  fdmRough: '/textures/fdm-rough.jpg',
  soilAlbedo: '/textures/soil-albedo.jpg',
  soilNormal: '/textures/soil-normal.jpg',
  soilRough: '/textures/soil-rough.jpg',
  /** Two-cell atlas: mature blade (left), young blade (right). */
  leafAlbedo: '/textures/leaf-albedo.jpg',
  leafNormal: '/textures/leaf-normal.jpg',
  leafRough: '/textures/leaf-rough.jpg',
  leafBack: '/textures/leaf-back.jpg',
} as const;

export function prepMap(tex: THREE.Texture, opts: {
  wrap?: THREE.Wrapping;
  repeat?: [number, number];
  colorSpace?: THREE.ColorSpace;
  anisotropy?: number;
} = {}) {
  tex.wrapS = tex.wrapT = opts.wrap ?? THREE.RepeatWrapping;
  if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  tex.colorSpace = opts.colorSpace ?? THREE.NoColorSpace;
  tex.anisotropy = opts.anisotropy ?? 4;
  tex.needsUpdate = true;
  return tex;
}
