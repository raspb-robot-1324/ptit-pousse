'use client';

import { useEffect, useRef, type DependencyList } from 'react';
import { gsap } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * Builds a section's scroll choreography inside a GSAP context scoped to the
 * section, and reverts every tween and trigger it made on unmount.
 */
export function useScene<T extends HTMLElement>(
  build: (scope: T, reduced: boolean) => void,
  deps: DependencyList = [],
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => build(el, prefersReducedMotion()), el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}
