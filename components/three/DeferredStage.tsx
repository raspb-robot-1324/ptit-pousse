'use client';

import { useEffect, useState } from 'react';
import Stage from '@/components/three/Stage';

/**
 * Mount the shared R3F canvas only once a 3D section is near the viewport,
 * so first paint is not blocked by Three/STL work.
 */
export default function DeferredStage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    const enable = () => {
      const ric = (
        window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(() => setReady(true), { timeout: 400 });
      } else {
        window.setTimeout(() => setReady(true), 0);
      }
    };

    const nodes = Array.from(document.querySelectorAll('[data-stage-anchor]'));
    if (nodes.length === 0) {
      enable();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          enable();
          io.disconnect();
        }
      },
      { root: null, rootMargin: '200px 0px', threshold: 0 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [ready]);

  if (!ready) return null;
  return <Stage />;
}
