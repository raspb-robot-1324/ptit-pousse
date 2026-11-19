'use client';

import { useState } from 'react';
import ExplodedStage from '@/components/three/ExplodedStage';
import CharacterFace from '@/components/three/CharacterFace';
import Statement from '@/components/sections/Statement';
import Count from '@/components/ui/Count';
import { usePinnedProgress } from '@/lib/use-pinned';
import { product } from '@/lib/product-data';

type FaceState = 'idle' | 'curious' | 'thirsty' | 'happy';

/**
 * The second dark room: the screen, pinned.
 *
 * Four lines, four faces. Scrolling steps through them, and you can press a
 * line to hold one; a held line stops the scroll from changing it, so the room
 * never fights the reader. The face is a placeholder — a real sprite or GLB
 * drops in at siteConfig.character without touching this file.
 */
export default function Companion() {
  const { outer, inner, progress } = usePinnedProgress({ still: 1 });
  const [held, setHeld] = useState<number | null>(null);
  const c = product.companion;
  const s = product.sections.companion;
  const steps = c.script.length;
  const scrolled = Math.min(steps - 1, Math.max(0, Math.floor(progress * steps)));
  const active = held ?? scrolled;
  const line = c.script[active];

  return (
    <section id="companion" ref={outer} className="companion-pin on-dark">
      <div className="companion-inner" ref={inner}>
        <div className="companion-grid wrap">
          <div className="companion-copy-col">
            <h2 id="companion-title" className="d2 companion-title" data-anim="split">
              <Statement text={c.title} />
            </h2>
            <p className="lede companion-copy" data-anim="up">{c.body}</p>

            <div className="states" role="group" aria-label="Companion states">
              {c.script.map((row, i) => (
                <button
                  key={row.state}
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => setHeld(held === i ? null : i)}
                  className={`state-btn ${active === i ? 'is-active' : ''}`}
                >
                  <span className="l">{row.line}</span>
                  <span className="now" aria-hidden="true" />
                </button>
              ))}
            </div>

            <p className="companion-note">{s.note}</p>
          </div>

          <div className="companion-stage-col">
            <div className="screen-wrap">
              <svg className="screen-rings" viewBox="0 0 400 400" aria-hidden="true">
                <circle cx="200" cy="200" r="196" />
                <circle cx="200" cy="200" r="150" />
              </svg>
              <div className="screen-bezel">
                <div className="screen-face">
                  <CharacterFace state={line.state as FaceState} />
                </div>
              </div>
            </div>
            <p className="screen-caption">
              Ø<Count value={32} /> mm face · Ø<Count value={38} /> mm bezel ·{' '}
              <span className="screen-state">{line.state}</span>
            </p>
          </div>
        </div>

        <div className="companion-module wrap">
          <div className="companion-module-stage">
            <ExplodedStage
              model="screen"
              explode={0.5 + progress * 0.5}
              camera={{ position: [0.3, 0.12, 0.5], target: [0, -0.02, 0], fov: 26 }}
              fill={62}
              pointer
              className="h-full w-full"
              label="Screen module with the display bay opened"
            />
          </div>
          <dl className="companion-specs">
            <div><dt>display</dt><dd>Ø32 mm round, Ø38 mm bezel</dd></div>
            <div><dt>bay</dt><dd>34 × 42 × 10.5 mm</dd></div>
            <div><dt>power</dt><dd>LiPo 402030, or 3 × AAA</dd></div>
            <div><dt>rail</dt><dd>same dovetail as every module</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
