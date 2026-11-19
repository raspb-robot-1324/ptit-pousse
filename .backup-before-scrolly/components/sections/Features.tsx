'use client';

import ExplodedStage from '@/components/three/ExplodedStage';
import Statement from '@/components/sections/Statement';
import { useStageProgress } from '@/lib/use-stage-progress';
import { product, type FeatureSection } from '@/lib/product-data';

/**
 * Alternating rows: copy and object, each row one idea.
 *
 * The stage is square and the object is centred in it, so a feature close-up
 * reads at the same scale whether it is on the left or the right of the row.
 */
export default function Features() {
  const s = product.sections.features;
  return (
    <section id="features" aria-labelledby="features-title" className="section">
      <div className="wrap">
        <div className="split-head">
          <h2 id="features-title" className="d2" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede split-lead" data-anim="up">{s.intro}</p>
        </div>

        <div className="feature-list">
          {product.features.map((f, i) => (
            <FeatureRow key={f.id} f={f} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureRow({ f, flip }: { f: FeatureSection; flip: boolean }) {
  const { ref, progress } = useStageProgress({ start: 0.9, end: 0.18 });

  return (
    <article className={`feature-row ${flip ? 'is-flip' : ''}`}>
      <div className="feature-copy" data-anim="up">
        <h3 className="d3">{f.title}</h3>
        <p className="body-copy">{f.body}</p>
        <dl className="feature-figure">
          <div>
            <dt>{f.figure.note}</dt>
            <dd>
              <span className="value">{f.figure.value}</span>
              {f.figure.unit ? <span className="unit">{f.figure.unit}</span> : null}
            </dd>
          </div>
        </dl>
      </div>

      <div ref={ref} className="feature-stage" data-anim="scale">
        <ExplodedStage
          model={f.model}
          explode={progress * 0.9}
          camera={{ position: f.focus, target: [0, -0.02, 0], fov: 28 }}
          fill={74}
          className="h-full w-full"
          label={`${f.label} — revealed detail of the ${f.model} module`}
        />
      </div>
    </article>
  );
}
