'use client';

import ExplodedStage from '@/components/three/ExplodedStage';
import Statement from '@/components/sections/Statement';
import Count from '@/components/ui/Count';
import { usePinnedProgress } from '@/lib/use-pinned';
import { product } from '@/lib/product-data';

/**
 * The dark room. One pinned object, one scroll.
 *
 * The joint separates as you scroll: the Camera pulls back and turns while
 * the Tower lifts off the Core, so the rail's tongue and pocket are the only
 * thing in frame at the end. The four real dimensions sit at the corners.
 */
/**
 * The CAD writes dimensions with their units in the string ("51.8 mm"), so
 * read the number and the unit out separately: the counter animates the
 * number, the unit is typeset as a smaller trailing span.
 */
const specText = (label: string) => product.specs.find((s) => s.label === label)?.value ?? '';
const specNumber = (label: string) => Number.parseFloat(specText(label)) || 0;
const specDecimals = (label: string) => {
  // The unit lives in the same string ("51.8 mm"), so count only the digits
  // after the point — taking the whole tail gives "8 mm" and four decimals.
  const frac = /\.(\d+)/.exec(specText(label));
  return frac ? frac[1].length : 0;
};
const specUnit = (label: string) => specText(label).replace(/[\d.,\s]/g, '');

// The four real dimensions, counted up as the joint opens.
const CALLOUTS = [
  { label: 'Rail travel', pos: 'tl' },
  { label: 'Rail engagement', pos: 'tr' },
  { label: 'Module pitch', pos: 'bl' },
  { label: 'Join clearance', pos: 'br' },
];

export default function Architecture() {
  const { outer, inner, progress } = usePinnedProgress({ still: 1 });
  const s = product.sections.architecture;

  // Separate through the middle of the travel, so the first sixth is a slow
  // camera move and the joint is visibly open before the room lets go.
  const t = Math.min(1, Math.max(0, (progress - 0.16) / 0.52));
  const explode = t * t * (3 - 2 * t);
  const lifted = Math.min(1, Math.max(0, (progress - 0.12) / 0.5));

  return (
    <section id="architecture" ref={outer} className="arch-pin on-dark">
      <div className="arch-inner" ref={inner}>
        <div className="arch-head wrap">
          <h2 id="arch-title" className="d2 arch-title" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede arch-intro" data-anim="up">{s.intro}</p>
        </div>

        <div className="arch-stage-wrap">
          <ExplodedStage
            model="core"
            stack="tower"
            explode={explode}
            explodeStack={explode * 0.8}
            camera={{ position: [0.56, 0.13, 0.92], target: [0.02, 0.0, 0], fov: 30 }}
            scrub={{
              camera2: { position: [0.16, 0.26, 1.05], target: [0.0, -0.02, 0], fov: 26 },
              progress,
              from: 0.12,
              to: 0.86,
            }}
            fill={56}
            pointer
            className="arch-stage"
            label="Core and Tower modules separating along the shared sliding dovetail rail"
          />

          <div className="arch-grid" aria-hidden="true">
            {CALLOUTS.map((c) => (
              <div
                className={`callout ${c.pos}`}
                key={c.label}
                style={{ opacity: 0.25 + Math.min(1, lifted) * 0.75 }}
              >
                <span className="value">
                  <Count
                    value={specNumber(c.label)}
                    decimals={specDecimals(c.label)}
                    drive={Math.min(1, Math.max(0, (progress - 0.18 - 0.14 * CALLOUTS.indexOf(c)) / 0.3))}
                  />
                  <span className="unit">{specUnit(c.label)}</span>
                </span>
                <span className="label">{c.label}</span>
              </div>
            ))}
          </div>

          <div className="arch-progress" aria-hidden="true">
            <span className="arch-progress-fill" style={{ transform: `scaleX(${explode.toFixed(3)})` }} />
          </div>
        </div>

        <div className="arch-foot wrap">
          <span>{s.foot}</span>
          <span className="meta">
            rail travel <Count value={specNumber('Rail travel')} decimals={1} /> mm · engagement{' '}
            <Count value={specNumber('Rail engagement')} decimals={2} /> mm
          </span>
        </div>
      </div>
    </section>
  );
}
