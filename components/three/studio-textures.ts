'use client';

import * as THREE from 'three';

/** Photo-derived / generated maps under `public/textures`. */
export const TEX = {
  fdmAlbedo: '/textures/fdm-albedo.jpg',
  fdmBump: '/textures/fdm-bump.jpg',
  fdmRough: '/textures/fdm-rough.jpg',
  soilAlbedo: '/textures/soil-albedo.jpg',
  soilBump: '/textures/soil-bump.jpg',
  soilRough: '/textures/soil-rough.jpg',
  /** Full plant cutout from the studio photo — primary photoreal foliage. */
  plantCutout: '/textures/plant-cutout-1k.png',
  leafA: '/textures/leaf-albedo-a.png',
  leafB: '/textures/leaf-albedo-b.png',
  leafC: '/textures/leaf-albedo-c.png',
  leafBump: '/textures/leaf-bump.png',
  leafRough: '/textures/leaf-rough.png',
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
