'use client';

import { startTransition, useMemo, useRef, useState } from 'react';
import StageView from '@/components/three/StageView';
import { CarouselScene, type Slot } from '@/components/three/scenes';
import SplitText from '@/components/ui/SplitText';
import { ScrollTrigger } from '@/lib/gsap';
import { scrollToY } from '@/lib/lenis';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import SectionCta from '@/components/ui/SectionCta';
import { useProduct, useT } from '@/lib/i18n/LocaleProvider';
import type { ModuleKey } from '@/components/three/pot-geometry';

const DIRS: Partial<Record<ModuleKey, [number, number, number]>> = {
  core: [0.45, 0.3, 0.68],
  // Head-on to the Screen flat — not corner-forward.
  screen: [0.04, 0.16, 0.96],
}

/**
 * Two modules, one pinned frame. Each module owns half of the scroll: the
 * reel hands the frame from one object to the next, the tab under the
 * reader fills as its chapter is read, and pressing a tab travels to it.
 */
export default function Anatomy() {
  const product = useProduct();
  const t = useT();
  const s = product.sections.anatomy;
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const pin = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  const slots = useMemo<Slot[]>(
    () =>
      product.modules.map((m) => ({
        model: m.id as ModuleKey,
        plant: true,
        dir: DIRS[m.id as ModuleKey] ?? [0.2, 0.1, 0.42],
        // Core: open the screw base + cotton wicks. Screen: stay closed, big face.
        explode: m.id === 'core' ? 0.95 : 0,
        showWicks: m.id === 'core',
        screen: m.id === 'screen',
      })),
    [product.modules],
  );
  const scene = useMemo(
    () => <CarouselScene slots={slots} source={() => signals.anatomy} fill={0.6} />,
    [slots],
  );

  const ref = useScene<HTMLElement>((scope) => {
    const fills = Array.from(scope.querySelectorAll<HTMLElement>('.tab-fill'));
    const n = product.modules.length;
    trigger.current = ScrollTrigger.create({
      trigger: pin.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const x = self.progress * n;
        const index = Math.min(n - 1, Math.floor(x));
        signals.anatomy.index = index;
        signals.anatomy.t = Math.min(1, x - index);
        fills.forEach((f, i) => {
          const v = i < index ? 1 : i === index ? Math.min(1, x - index) : 0;
          f.style.transform = `scaleX(${v.toFixed(4)})`;
        });
        if (index !== activeRef.current) {
          activeRef.current = index;
          startTransition(() => setActive(index));
        }
      },
    });
  });

  const go = (i: number) => {
    const st = trigger.current;
    if (!st) {
      setActive(i);
      signals.anatomy.index = i;
      return;
    }
    const n = product.modules.length;
    scrollToY(st.start + (st.end - st.start) * ((i + 0.12) / n));
  };

  const current = product.modules[active];

  return (
    <section id="anatomy" ref={ref} aria-labelledby="anatomy-title" className="anatomy" data-stage-anchor="" data-chapter={product.chapters.anatomy}>
      <div className="wrap section-head">
        <p className="eyebrow">{s.eyebrow}</p>
        <h2 id="anatomy-title" className="d2" data-reveal="set">
          <SplitText text={s.title} />
        </h2>
        <p className="lede head-lede" data-reveal="up">{s.intro}</p>
      </div>

      <div className="pin anatomy-pin" ref={pin}>
        <div className="pin-sticky anatomy-sticky">
          <div className="wrap explorer">
            <div className="explorer-stage" data-stage-clip>
              <StageView className="explorer-view" label={t(`${current.label} module, three-quarter view`, `Module ${current.label}, vue de trois quarts`)}>
                {scene}
              </StageView>
              <div className="stage-tag">
                <span className="roll" aria-hidden="true">
                  <span style={{ transform: `translateY(${-active * 1.2}em)` }}>
                    {product.modules.map((m) => <span key={m.id}>{m.index}</span>)}
                  </span>
                </span>
                <span>— {current.label}</span>
              </div>
              <span className="stage-corner" aria-hidden="true">{String(product.modules.length).padStart(2, '0')} {t('modules · horizontal dock', 'modules · assemblage horizontal')}</span>
            </div>

            <div className="explorer-copy">
              <div className="module-list" role="tablist" aria-label="Modules">
                {product.modules.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    className={`module-tab ${i === active ? 'is-active' : ''}`}
                    onClick={() => go(i)}
                  >
                    <span className="idx">{m.index}</span>
                    <span className="tab-text">
                      <span className="name">{m.label}</span>
                      <span className="short">{m.short}</span>
                    </span>
                    <span className="tab-bar" aria-hidden="true"><span className="tab-fill" /></span>
                  </button>
                ))}
              </div>

              <div key={current.id} className="module-detail" role="tabpanel">
                <p className="body-copy">{current.body}</p>
                <dl className="spec-list">
                  {current.detail.map((d, i) => (
                    <div key={d.label} style={{ '--i': i } as React.CSSProperties}>
                      <dt>{d.label}</dt>
                      <dd>{d.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap section-cta-wrap">
        <SectionCta />
      </div>
    </section>
  );
}
