/**
 * `useStageProgress` — the one hook that connects a DOM section to a 3D stage.
 *
 * Sections need this because the explode amount lives inside React state that
 * R3F reads, while the scroll position lives in the DOM. Returning a number in
 * state (instead of writing a CSS variable) is what lets the canvas re-render
 * at the right moment without a per-frame React commit.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

export interface StageProgress {
  ref: React.RefObject<HTMLDivElement>;
  /** 0 = entered, 1 = finished travelling through the viewport. */
  progress: number;
}

export function useStageProgress(options?: {
  /** Fraction of viewport where progress reads 0. */
  start?: number;
  /** Fraction of viewport where progress reads 1. */
  end?: number;
}): StageProgress {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = prefersReducedMotion();
    const el = ref.current;
    if (!el) return;

    const start = options?.start ?? 0.85;
    const end = options?.end ?? 0.15;
    let frame = 0;
    let last = -1;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = rect.height + vh * (start - end);
      const travelled = vh * start - rect.top;
      const p = span <= 0 ? 0 : Math.max(0, Math.min(1, travelled / span));
      // Quantise to 200 steps: smooth to the eye, ~0 idle React commits.
      const q = Math.round(p * 200) / 200;
      if (q !== last) {
        last = q;
        setProgress(q);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [options?.start, options?.end]);

  // With reduced motion the stage still resolves, it just jumps.
  return { ref, progress: reduced.current ? Math.max(progress, 0) : progress };
}
