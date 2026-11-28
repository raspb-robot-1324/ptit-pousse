'use client';

import { useMemo } from 'react';
import StageView from '@/components/three/StageView';
import { CarouselScene, type Slot } from '@/components/three/scenes';
import SplitText from '@/components/ui/SplitText';
import { ScrollTrigger } from '@/lib/gsap';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import { useProduct } from '@/lib/i18n/LocaleProvider';

/**
 * Sticky graphic, scrolling argument. The stage stays put while the short
 * cases scroll past it; each one brings its module into frame, swings the
 * camera to the detail it is about, and opens the part while it is read.
 */
export default function Features() {
  const product = useProduct();
  const s = product.sections.features;
  const slots = useMemo<Slot[]>(
    () => product.features.map((f) => ({ model: f.model, dir: f.focus, explode: 0.9 })),
    [product.features],
  );
  const scene = useMemo(
    () => <CarouselScene slots={slots} source={() => signals.features} fill={0.66} />,
    [slots],
  );

  const ref = useScene<HTMLElement>((scope) => {
    const steps = Array.from(scope.querySelectorAll<HTMLElement>('.feature-step'));
    const tag = scope.querySelector<HTMLElement>('.feature-tag-label');
    const num = scope.querySelector<HTMLElement>('.feature-tag-num');
    const ticks = Array.from(scope.querySelectorAll<HTMLElement>('.feature-ticks i'));

    const activate = (i: number) => {
      signals.features.index = i;
      steps.forEach((el, k) => el.classList.toggle('is-active', k === i));
      ticks.forEach((el, k) => el.classList.toggle('is-on', k <= i));
      if (tag) tag.textContent = product.features[i].label;
      if (num) num.textContent = String(i + 1).padStart(2, '0');
    };
    activate(0);

    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step,
        // On a phone the stage covers the top of the screen, so a step is
        // "being read" once it is in the lower part of the viewport.
        start: () => (window.innerWidth < 860 ? 'top 80%' : 'top 46%'),
        end: () => (window.innerWidth < 860 ? 'bottom 80%' : 'bottom 46%'),
        onToggle: (self) => { if (self.isActive) activate(i); },
        onUpdate: (self) => {
          if (signals.features.index === i) signals.features.t = self.progress;
        },
      });
    });
  });

  return (
    <section id="features" ref={ref} aria-labelledby="features-title" className="features" data-chapter={product.chapters.features}>
      <div className="wrap section-head">
        <p className="eyebrow">{s.eyebrow}</p>
        <h2 id="features-title" className="d2" data-reveal="set">
          <SplitText text={s.title} />
        </h2>
        <p className="lede head-lede" data-reveal="up">{s.intro}</p>
      </div>

      <div className="wrap feature-scrolly">
        <div className="feature-steps">
          {product.features.map((f, i) => (
            <article className="feature-step" key={f.id}>
              <p className="feature-idx">
                {String(i + 1).padStart(2, '0')} — {f.label}
              </p>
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
            </article>
          ))}
        </div>

        <div className="feature-stage-col">
          <div className="feature-stage" data-stage-clip>
            <StageView className="feature-view" label="The module for the feature being read, opened to show the detail">
              {scene}
            </StageView>
            <div className="stage-tag">
              <span className="feature-tag-num">01</span>
              <span>— <span className="feature-tag-label">{product.features[0].label}</span></span>
            </div>
            <div className="feature-ticks" aria-hidden="true">
              {product.features.map((f) => <i key={f.id} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
