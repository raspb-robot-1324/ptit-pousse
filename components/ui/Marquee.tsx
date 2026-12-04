'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { getLenis } from '@/lib/lenis';
import { prefersReducedMotion } from '@/lib/scroll';

/**
 * Continuous horizontal loop. Two identical halves so xPercent: -50
 * seams forever; scroll velocity nudges speed/direction.
 */
export default function Marquee({ text }: { text: string }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = root.current;
    const el = track.current;
    if (!wrap || !el || prefersReducedMotion()) return;

    // Four copies → two equal halves; plenty of text on wide screens.
    const loop = gsap.to(el, {
      xPercent: -50,
      duration: 42,
      ease: 'none',
      repeat: -1,
    });
    loop.totalTime(42 * 200);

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
    io.observe(wrap);

    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      loop.kill();
    };
  }, [text]);

  const copies = [0, 1, 2, 3];

  return (
    <div className="marquee" ref={root} aria-hidden="true">
      <div className="marquee-track" ref={track}>
        {copies.map((i) => (
          <span className="marquee-item" key={i}>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
