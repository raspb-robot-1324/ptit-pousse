'use client';

import type Lenis from 'lenis';

/**
 * The page's one smooth-scroll instance. Created by Motion, read by anything
 * that needs to scroll programmatically (tabs that jump to a chapter, the
 * cart that locks the page) without importing the engine itself.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}

/** Smooth-scroll to a y offset, falling back to native scrolling. */
export function scrollToY(y: number, immediate = false, duration = 1.4) {
  if (instance) {
    instance.scrollTo(y, { immediate, duration });
  } else {
    window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
  }
}
