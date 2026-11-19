'use client';

import { useState } from 'react';
import ExplodedStage, { type StageCamera } from '@/components/three/ExplodedStage';
import type { ModuleKey } from '@/components/three/pot-geometry';
import Statement from '@/components/sections/Statement';
import { product } from '@/lib/product-data';

/**
 * Three modules, one sticky object on a white ground.
 *
 * Choose a module and the object changes with it: the page never asks you to
 * compare three small pictures. The plant only appears on the module that is a
 * pot — which is the point the copy is making.
 */
const CAMERAS: Record<ModuleKey, StageCamera> = {
  core: { position: [0.24, 0.1, 0.41], target: [0, -0.03, 0], fov: 26 },
  tower: { position: [0.25, 0.1, 0.42], target: [0, -0.03, 0], fov: 26 },
  screen: { position: [0.23, 0.09, 0.4], target: [0, -0.03, 0], fov: 26 },
};

export default function Anatomy() {
  const [active, setActive] = useState(0);
  const s = product.sections.anatomy;
  const current = product.modules[active];

  return (
    <section id="anatomy" aria-labelledby="anatomy-title" className="section">
      <div className="wrap">
        <div className="split-head">
          <h2 id="anatomy-title" className="d2" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede split-lead" data-anim="up">{s.intro}</p>
        </div>

        <div className="explorer">
          <div className="explorer-stage">
            <div key={current.id} className="explorer-fade">
              <ExplodedStage
                model={current.id as ModuleKey}
                camera={CAMERAS[current.id as ModuleKey]}
                fill={78}
                pointer
                spin
                plant={current.id === 'core'}
                className="h-full w-full"
                label={`${current.label} module, three-quarter view`}
              />
            </div>
            <figcaption className="explorer-stage-tag">
              {current.index} — {current.label}
            </figcaption>
          </div>

          <div className="explorer-copy">
            <div className="module-list" role="list">
              {product.modules.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  className={`module-tab ${i === active ? 'is-active' : ''}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  data-anim="up"
                  style={{ transitionDelay: `${i * 70}ms` }}
                >
                  <span className="idx">{m.index}</span>
                  <span>
                    <span className="name">{m.label}</span>
                    <span className="short">{m.short}</span>
                  </span>
                </button>
              ))}
            </div>

            <div key={current.id} className="module-detail">
              <p className="body-copy">{current.body}</p>
              <dl className="spec-list">
                {current.detail.map((d, i) => (
                  <div key={d.label} data-anim="up" style={{ transitionDelay: `${i * 50}ms` }}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
