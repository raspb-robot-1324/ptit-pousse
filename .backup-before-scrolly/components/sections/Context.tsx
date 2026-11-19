'use client';

import { usePinnedProgress } from '@/lib/use-pinned';
import { product } from '@/lib/product-data';
import Statement from '@/components/sections/Statement';

/**
 * The pinned shelf room.
 *
 * The one photograph on the site is pinned for a screen and a half, and the
 * two sentences that explain why this product exists arrive over it, one at a
 * time. The image is deliberately out of focus: it is the room, not the
 * product — the object is measured elsewhere on this page.
 */
export default function Context() {
  const { outer, inner, progress } = usePinnedProgress({ still: 1 });
  const m = product.manifesto;
  const steps = [m.quote, m.body[0], m.body[1]];

  return (
    <section id="context" className="shelf-pin" ref={outer}>
      <div className="shelf-inner" ref={inner}>
        <figure
          className="shelf"
          data-reduced-static
          style={{ transform: `scale(${(1.03 + progress * 0.07).toFixed(4)})` }}
        >
          <img src="/images/shelf.webp" alt="" width={1536} height={936} />
        </figure>

        <div className="shelf-lines">
          {steps.map((text, i) => {
            const start = i / steps.length;
            const end = (i + 1) / steps.length;
            const local = (progress - start) / (end - start);
            const on = Math.min(1, Math.max(0, local * 1.6 - 0.3));
            const off = Math.min(1, Math.max(0, (local - 0.72) * 3.6));
            const visible = on * (1 - off);
            return (
              <p
                key={i}
                className={i === 0 ? 'shelf-line d2' : 'shelf-line'}
                style={{
                  opacity: visible,
                  transform: `translate3d(0, ${((1 - on) * 26 - off * 22).toFixed(1)}px, 0)`,
                }}
              >
                <Statement text={text} />
              </p>
            );
          })}
        </div>

        <div className="shelf-foot">
          <span>{m.aside}</span>
          <span className="shelf-count">
            {String(Math.min(3, Math.floor(progress * 3) + 1)).padStart(2, '0')} / 03
          </span>
        </div>
      </div>
    </section>
  );
}
