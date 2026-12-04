'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { getLenis } from '@/lib/lenis';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * The page's one continuous loop. It idles at walking pace, and the scroll
 * leans on it: read faster and it runs faster, scroll back up and it turns
 * round, then it settles back to its own speed.
 */
export default function Marquee({ text }: { text: string }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el || prefersReducedMotion()) return;
    const loop = gsap.to(el, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    // Start deep inside the repeat so running backwards never hits time zero.
    loop.totalTime(38 * 400);
    let dir = 1;
    const tick = () => {
      const v = getLenis()?.velocity ?? 0;
      if (Math.abs(v) > 0.2) dir = v > 0 ? 1 : -1;
      const target = dir * (1 + Math.min(6, Math.abs(v) * 0.22));
      loop.timeScale(loop.timeScale() + (target - loop.timeScale()) * 0.08);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        loop.play();
        gsap.ticker.add(tick);
      } else {
        loop.pause();
        gsap.ticker.remove(tick);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      loop.kill();
    };
  }, []);

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" ref={track}>
        <span className="marquee-item">{text}</span>
        <span className="marquee-item">{text}</span>
      </div>
    </div>
  );
}
