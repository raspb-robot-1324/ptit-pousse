'use client';

import type { ReactNode, RefObject } from 'react';
import type * as THREE from 'three';
import { create } from 'zustand';

/**
 * One WebGL context for the whole page.
 *
 * Sections place an empty, measured <StageView> where an object should appear
 * and hand it their 3D children. The single fixed canvas renders every view
 * into its own scissored rectangle, in the same frame that Lenis moved the
 * page, so the object never trails the box it sits in.
 */
export interface ViewEntry {
  id: string;
  track: RefObject<HTMLElement>;
  node: ReactNode;
  fov: number;
}

interface StageState {
  views: Record<string, ViewEntry>;
  put: (entry: ViewEntry) => void;
  drop: (id: string) => void;
}

export const useStage = create<StageState>((set) => ({
  views: {},
  put: (entry) => set((s) => ({ views: { ...s.views, [entry.id]: entry } })),
  drop: (id) =>
    set((s) => {
      const next = { ...s.views };
      delete next[id];
      return { views: next };
    }),
}));

/** What the frame loop needs per view, outside React. */
export interface LiveView {
  track: RefObject<HTMLElement>;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  visible: boolean;
  /** Viewport rectangle, CSS px from the top-left of the window. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Scissor rectangle: the view clipped by its nearest [data-stage-clip]. */
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export const live: LiveView[] = [];

let wasDrawing = false;

/**
 * Measure every view once per frame. Returns false when nothing is on screen
 * and the canvas has already been cleared, so the GPU idles through the
 * stretches of the page that are only type and photographs.
 */
export function measureViews(): boolean {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let any = false;

  for (const v of live) {
    const el = v.track.current;
    if (!el) {
      v.visible = false;
      continue;
    }
    const r = el.getBoundingClientRect();
    let sx = r.left;
    let sy = r.top;
    let ex = r.right;
    let ey = r.bottom;
    const clip = el.closest<HTMLElement>('[data-stage-clip]');
    if (clip) {
      const c = clip.getBoundingClientRect();
      sx = Math.max(sx, c.left);
      sy = Math.max(sy, c.top);
      ex = Math.min(ex, c.right);
      ey = Math.min(ey, c.bottom);
    }
    sx = Math.max(sx, 0);
    sy = Math.max(sy, 0);
    ex = Math.min(ex, vw);
    ey = Math.min(ey, vh);

    v.visible = r.width > 2 && r.height > 2 && ex - sx > 1 && ey - sy > 1;
    v.x = r.left;
    v.y = r.top;
    v.w = r.width;
    v.h = r.height;
    v.sx = sx;
    v.sy = sy;
    v.sw = ex - sx;
    v.sh = ey - sy;

    if (v.visible) {
      const aspect = r.width / r.height;
      if (Math.abs(v.camera.aspect - aspect) > 1e-4) {
        v.camera.aspect = aspect;
        v.camera.updateProjectionMatrix();
      }
      any = true;
    }
  }

  const draw = any || wasDrawing;
  wasDrawing = any;
  return draw;
}
