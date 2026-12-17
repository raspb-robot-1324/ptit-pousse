'use client';

import StageView from '@/components/three/StageView';
import { ArchScene } from '@/components/three/scenes';
import SplitText from '@/components/ui/SplitText';
import SectionCta from '@/components/ui/SectionCta';
import { gsap } from '@/lib/gsap';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import { isTouchUi } from '@/lib/scroll';
import { useProduct, useT } from '@/lib/i18n/LocaleProvider';

const CALLOUTS = [
  { id: 'join', pos: 'tl' },
  { id: 'reservoir', pos: 'tr' },
  { id: 'irrigation', pos: 'bl' },
  { id: 'stacking', pos: 'br' },
] as const;

/**
 * Dark room: unscrew → refill → screw back, with a side camera so the baked-in
 * connector bars stay visible. Corner callouts are product facts.
 */
export default function Architecture() {
  const product = useProduct();
  const t = useT();
  const s = product.sections.architecture;
  const label = (id: string) => product.specs.find((x) => x.id === id)?.label ?? id;
  const value = (id: string) => product.specs.find((x) => x.id === id)?.value ?? '';

  const ref = useScene<HTMLElement>((scope, reduced) => {
    const fill = scope.querySelector<HTMLElement>('.arch-progress-fill');
    const pctEl = scope.querySelector<HTMLElement>('.arch-pct');

    const write = (p: number) => {
      const open = reduced ? 1 : Math.min(1, Math.max(0, (p - 0.14) / 0.52));
      if (fill) fill.style.transform = `scaleX(${open.toFixed(4)})`;
      if (pctEl) {
        const t = `${Math.round(open * 100)}`.padStart(3, '0');
        if (pctEl.textContent !== t) pctEl.textContent = t;
      }
    };

    if (reduced) {
      signals.arch.p = 1;
      write(1);
      return;
    }

    const touch = isTouchUi();
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scope,
        start: 'top top',
        end: 'bottom bottom',
        scrub: touch ? 0.35 : true,
        onUpdate: (self) => {
          signals.arch.p = self.progress;
          write(self.progress);
        },
      },
    });

    tl.fromTo('.arch-intro', { autoAlpha: 1 }, { autoAlpha: 0.35, duration: 0.2 }, 0.3);
    gsap.utils.toArray<HTMLElement>('.callout', scope).forEach((el, i) => {
      const at = 0.2 + i * 0.1;
      tl.fromTo(el, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' }, at)
        .fromTo(el.querySelector('.lead'), { scaleX: 0 }, { scaleX: 1, duration: 0.14, ease: 'power2.out' }, at + 0.02);
    });
    tl.to({}, { duration: 0.05 }, 0.95);
    write(0);
  });

  return (
    <>
      <section id="architecture" ref={ref} className="pin arch-pin" data-theme="dark" data-chapter={product.chapters.architecture}>
        <div className="pin-sticky arch-sticky">
          <div className="arch-head wrap">
            <div>
              <p className="eyebrow arch-eyebrow">{s.eyebrow}</p>
              <h2 id="arch-title" className="d2 arch-title" data-reveal="set">
                <SplitText text={s.title} />
              </h2>
            </div>
            <p className="lede arch-intro">{s.intro}</p>
          </div>

          <div className="arch-stage-wrap" data-stage-clip>
            <StageView
              className="arch-view"
              label={t('Modular planter with baked-in side connector bars', 'Pot modulaire avec barres de connexion latérales intégrées')}
              fov={28}
            >
              <ArchScene />
            </StageView>

            <div className="arch-grid" aria-hidden="true">
              {CALLOUTS.map((c) => (
                <div className={`callout ${c.pos}`} key={c.id}>
                  <span className="value">
                    <span className="num-v arch-fact">{value(c.id)}</span>
                  </span>
                  <span className="label">{label(c.id)}</span>
                  <span className="lead" />
                </div>
              ))}
            </div>
          </div>

          <div className="arch-foot wrap">
            <span>{s.foot}</span>
            <span className="arch-meter">
              <span>{t('refill', 'remplissage')} <b className="arch-pct">000</b>%</span>
              <span className="arch-progress"><span className="arch-progress-fill" /></span>
            </span>
          </div>
        </div>
      </section>
      <div className="wrap section-cta-wrap">
        <SectionCta />
      </div>
    </>
  );
}
