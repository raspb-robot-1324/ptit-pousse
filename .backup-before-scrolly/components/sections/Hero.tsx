'use client';

import { useEffect, useState } from 'react';
import HeroStage from '@/components/three/HeroStage';
import { usePinnedProgress } from '@/lib/use-pinned';
import { product } from '@/lib/product-data';

/**
 * Room one. Pinned to the viewport for three screens of travel.
 *
 * Nothing here is decoration: as you scroll, the headline lifts away, the
 * object turns from a flat frontal read to a three-quarter read, and the
 * frame sets down onto the shelf line. Scroll back and it reverses.
 */
export default function Hero() {
  const h = product.hero;
  const lines = [...h.lines, h.emphasis];
  const { outer, inner } = usePinnedProgress({ still: 0.35, property: '--hero-p' });
  const [open, setOpen] = useState(false);

  // Two frames after mount, so the masked lines animate from their start state.
  useEffect(() => {
    const id = window.setTimeout(() => setOpen(true), 60);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section id="top" className="hero-pin" ref={outer} data-open={open ? 'true' : undefined}>
      <div className="hero-inner-pin" ref={inner}>
        <div className="hero room">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1 className="d1 hero-title">
                {lines.map((line) => (
                  <span className="line-mask" key={line}>
                    <span data-anim="split">{line}</span>
                  </span>
                ))}
              </h1>

              <p className="hero-sub">{h.standfirst}</p>

              <div className="hero-actions">
                <a href="#anatomy" className="btn btn-primary">
                  {h.ctaPrimary} <span className="arrow" aria-hidden="true">↗</span>
                </a>
                <a href="#shop" className="text-link">{h.ctaSecondary}</a>
              </div>
            </div>

            <div className="hero-stage">
              <HeroStage
                model="core"
                className="h-full w-full"
                label="P’tit Pousse planter with a small plant, three-quarter view"
              />
            </div>
          </div>

          <div className="hero-foot">
            <span className="hero-note">{h.note}</span>
            <span className="hero-price">from $11 · printed in Montréal</span>
          </div>
        </div>
      </div>
    </section>
  );
}
