'use client';

import { useEffect, useRef, useState } from 'react';
import { getScrollTrigger } from '@/lib/gsap';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * Pins a room to the viewport and hands back its 0..1 travel.
 *
 * The contract is deliberately dumb: the OUTER element owns the height (set in
 * CSS, e.g. `height: 320svh`), the INNER element is 100svh and gets pinned for
 * the length of that height. Nothing is injected into the document flow, so if
 * ScrollTrigger ever fails the page simply scrolls normally and the room still
 * reads.
 */
export function usePinnedProgress(options?: {
  /** Value reported when motion is reduced, or before the pin is measured. */
  still?: number;
  /** Name of the CSS custom property to publish progress to, if any. */
  property?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let killed = false;
    let trigger: { kill: () => void } | null = null;
    let raf = 0;
    let detach: (() => void) | null = null;

    if (prefersReducedMotion()) {
      setProgress(options?.still ?? 1);
      return;
    }

    /** Measured from the outer element, so it works with or without GSAP.
     *  Writes the CSS variable first: the hero reads its hand-off straight from
     *  `--hero-p` and must not wait on a React commit to move. */
    const measured = () => {
      const el = outer.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / span));
      if (options?.property) {
        document.documentElement.style.setProperty(options.property, p.toFixed(4));
      }
      setProgress(Math.round(p * 240) / 240);
    };

    const withFallback = () => {
      const onScroll = () => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          measured();
        });
      };
      measured();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      detach = () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (raf) window.cancelAnimationFrame(raf);
      };
    };

    getScrollTrigger()
      .then((ST) => {
        if (killed) return;
        if (!outer.current || !inner.current) {
          withFallback();
          return;
        }
        try {
          const st = ST.create({
            trigger: outer.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: inner.current,
            pinSpacing: false,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self: { progress: number }) => {
              if (options?.property) {
                document.documentElement.style.setProperty(options.property, self.progress.toFixed(4));
              }
              setProgress(Math.round(self.progress * 240) / 240);
            },
          });
          trigger = st as unknown as { kill: () => void };
          // Fonts and images settle after hydration; re-measure once they have.
          window.setTimeout(() => ST.refresh(), 320);
          window.addEventListener('load', () => ST.refresh(), { once: true });
        } catch {
          withFallback();
        }
      })
      .catch(() => {
        if (!killed) withFallback();
      });

    return () => {
      killed = true;
      trigger?.kill();
      detach?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { outer, inner, progress };
}
