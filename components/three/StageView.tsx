'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useStage } from '@/components/three/stage-store';
import { useCanRender3D } from '@/lib/scroll';

/**
 * A measured hole in the page that the shared canvas draws into.
 *
 * The element itself is empty; it only owns a size and a position. Move it,
 * scale it, pin it — the object inside follows, because the canvas reads this
 * box every frame.
 */
export default function StageView({
  children,
  className = '',
  label,
  fov = 26,
}: {
  children: ReactNode;
  className?: string;
  label: string;
  fov?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const put = useStage((s) => s.put);
  const drop = useStage((s) => s.drop);
  const can = useCanRender3D();

  useEffect(() => {
    if (!can) return;
    const el = ref.current;
    const mount = () => put({ id, track: ref, node: children, fov });
    if (!el || className === 'hero-view' || !window.IntersectionObserver) {
      mount();
      return;
    }
    // Register once as a section approaches, keeping the scene for reverse scroll.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      mount();
    }, { rootMargin: '100% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [can, className, children, fov, id, put]);

  useEffect(() => () => drop(id), [drop, id]);

  if (!can) {
    return (
      <div className={`stage-fallback ${className}`} role="img" aria-label={label}>
        <span>3d view unavailable on this device</span>
      </div>
    );
  }

  return <div ref={ref} className={`stage-view ${className}`} role="img" aria-label={label} />;
}
