'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Stage from '@/components/three/Stage';
import { stripLocale } from '@/lib/i18n/paths';

/**
 * Mount the shared R3F canvas only once a 3D section is near the viewport,
 * so first paint is not blocked by Three/STL work.
 *
 * Remounts the canvas when the route changes so views re-register cleanly
 * after leaving ordering pages (pickup / waitlist / checkout).
 */
export default function DeferredStage() {
  const pathname = usePathname();
  const { path } = stripLocale(pathname);
  const onHome = path === '/';
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    let cancelled = false;
    let io: IntersectionObserver | null = null;

    const enable = () => {
      if (cancelled) return;
      const ric = (
        window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(() => { if (!cancelled) setReady(true); }, { timeout: 400 });
      } else {
        window.setTimeout(() => { if (!cancelled) setReady(true); }, 0);
      }
    };

    const watch = (nodes: Element[]) => {
      if (nodes.length === 0) {
        enable();
        return;
      }
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            enable();
            io?.disconnect();
          }
        },
        { root: null, rootMargin: '200px 0px', threshold: 0 },
      );
      nodes.forEach((n) => io?.observe(n));
    };

    const nodes = Array.from(document.querySelectorAll('[data-stage-anchor]'));
    if (nodes.length === 0 && onHome) {
      // Homepage sections may not be committed yet on this tick.
      const id = window.requestAnimationFrame(() => {
        watch(Array.from(document.querySelectorAll('[data-stage-anchor]')));
      });
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(id);
        io?.disconnect();
      };
    }

    watch(nodes);
    return () => {
      cancelled = true;
      io?.disconnect();
    };
  }, [ready, onHome, pathname]);

  if (!ready) return null;
  // Keep one WebGL root across EN/FR home (`/` vs `/fr/`) so the STL/canvas
  // does not reload on language switch. Remount only when leaving/entering
  // home vs other routes (pickup / waitlist / checkout / etc.).
  const stageKey = onHome ? 'home' : path;
  return <Stage key={stageKey} />;
}
