'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * The signature Sofi device: a fixed bar at the bottom of the viewport that
 * carries three plain promises on the left and a live scroll readout on the
 * right. Transparent ground, difference blend, so it reads on every room
 * colour without being restyled per section.
 */
export default function BottomBar() {
  const pctRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const smooth = !prefersReducedMotion();
    let raf = 0;

    const measure = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      if (lineRef.current) lineRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      if (pctRef.current) pctRef.current.textContent = `${Math.round(p * 100)}%`;
    };

    const onScroll = () => {
      if (!smooth) { measure(); return; }
      if (raf) return;
      raf = window.requestAnimationFrame(measure);
    };

    const onResize = () => onScroll();

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div className="bottom-bar" aria-hidden="true">
      <div className="bar-left">
        <span className="promise">build it up <b>·</b></span>
        <span className="promise">take it apart <b>·</b></span>
        <span className="promise">keep it alive</span>
      </div>
      <div className="bar-right">
        <span className="scroll-word">scroll down</span>
        <div className="scroll-indicator">
          <div className="line" ref={lineRef} />
        </div>
        <span className="pct" ref={pctRef}>0%</span>
      </div>
    </div>
  );
}