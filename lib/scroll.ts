/**
 * Scroll + input primitives shared by every section.
 *
 * Sections never talk to GSAP directly. They use these hooks so that
 * reduced-motion, SSR safety and cleanup are handled in exactly one place.
 */
'use client';

import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Phones / touch UIs: native scroll must win. Coarse pointer OR a narrow
 * viewport — desktop trackpads stay on the smooth path.
 */
export function isTouchUi(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches
    || window.matchMedia('(max-width: 860px)').matches
  );
}

/** 0..1 progress of an element travelling through the viewport. */
export function useScrollProgress<T extends HTMLElement>(options?: {
  /** Where progress starts, as a fraction of viewport height from the top. */
  start?: number;
  end?: number;
  onChange?: (p: number) => void;
}) {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);
  const onChange = options?.onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = options?.start ?? 0.9;
    const end = options?.end ?? 0.1;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = rect.height + vh * (start - end);
      const travelled = vh * start - rect.top;
      const p = span <= 0 ? 0 : Math.max(0, Math.min(1, travelled / span));
      setProgress(p);
      onChange?.(p);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.start, options?.end]);

  return { ref, progress };
}

/** Adds `.is-in` once an element enters the viewport. */
export function useReveal<T extends HTMLElement>(options?: { threshold?: number; once?: boolean }) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.classList.add('is-in');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            if (options?.once !== false) io.unobserve(e.target);
          } else if (options?.once === false) {
            e.target.classList.remove('is-in');
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: options?.threshold ?? 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [options?.threshold, options?.once]);

  return ref;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const on = () => setMatches(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}

/** Rough device capability check — keeps the 3D stage off weak hardware. */
export function useCanRender3D(): boolean {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const cores = nav.hardwareConcurrency ?? 4;
    const mem = nav.deviceMemory ?? 4;
    const small = window.matchMedia('(max-width: 520px)').matches;
    setOk(!(cores <= 2 || (small && mem <= 2)));
  }, []);
  return ok;
}

/** Splits a string into word spans wrapped in overflow-hidden lines. */
export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}
