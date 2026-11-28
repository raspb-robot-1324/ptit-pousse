'use client';

import StageView from '@/components/three/StageView';
import { ArchScene } from '@/components/three/scenes';
import SplitText from '@/components/ui/SplitText';
import SectionCta from '@/components/ui/SectionCta';
import { gsap } from '@/lib/gsap';
import { signals } from '@/lib/signals';
import { useScene } from '@/lib/use-scene';
import { useProduct } from '@/lib/i18n/LocaleProvider';
import type { ProductCatalog } from '@/lib/product-data';

const CALLOUTS = [
  { id: 'railTravel', pos: 'tl' },
  { id: 'railEngagement', pos: 'tr' },
  { id: 'modulePitch', pos: 'bl' },
  { id: 'joinClearance', pos: 'br' },
] as const;

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return 1 - Math.pow(1 - t, 3);
};

function useSpecHelpers(catalog: ProductCatalog) {
  const text = (id: string) => catalog.specs.find((s) => s.id === id)?.value ?? '';
  const number = (id: string) => Number.parseFloat(text(id).replace(',', '.')) || 0;
  const decimals = (id: string) => {
    const frac = /\.(\d+)/.exec(text(id).replace(',', '.'));
    return frac ? frac[1].length : 0;
  };
  const unit = (id: string) => text(id).replace(/[\d.,\s]/g, '');
  const label = (id: string) => catalog.specs.find((s) => s.id === id)?.label ?? id;
  return { number, decimals, unit, label };
}

/**
 * The dark room. The Screen lifts off the Core as you scroll, the camera
 * swings round to the open joint, and the four real dimensions of the rail
 * are drawn in at the corners and counted up to what the CAD says.
 */
export default function Architecture() {
  const product = useProduct();
  const s = product.sections.architecture;
  const specs = useSpecHelpers(product);

  const ref = useScene<HTMLElement>((scope, reduced) => {
    const values = Array.from(scope.querySelectorAll<HTMLElement>('.callout .num-v'));
    const fill = scope.querySelector<HTMLElement>('.arch-progress-fill');
    const pctEl = scope.querySelector<HTMLElement>('.arch-pct');

    const write = (p: number) => {
      values.forEach((el, i) => {
        const c = CALLOUTS[i];
        const k = reduced ? 1 : ease(0.22 + i * 0.1, 0.5 + i * 0.1, p);
        const id = c.id;
        const raw = el.dataset.value ?? '0';
        const max = Number.parseFloat(raw) || 0;
        const dec = Number.parseInt(el.dataset.decimals ?? '0', 10) || 0;
        const txt = (max * k).toFixed(dec);
        if (el.textContent !== txt) el.textContent = txt;
      });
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

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scope,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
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
            <StageView className="arch-view" label="Core and Screen modules separating along the shared sliding dovetail rail" fov={28}>
              <ArchScene />
            </StageView>

            <div className="arch-grid" aria-hidden="true">
              {CALLOUTS.map((c) => (
                <div className={`callout ${c.pos}`} key={c.id}>
                  <span className="value">
                    <span
                      className="num-v"
                      data-value={String(specs.number(c.id))}
                      data-decimals={String(specs.decimals(c.id))}
                    >
                      0
                    </span>
                    <span className="unit">{specs.unit(c.id)}</span>
                  </span>
                  <span className="label">{specs.label(c.id)}</span>
                  <span className="lead" />
                </div>
              ))}
            </div>
          </div>

          <div className="arch-foot wrap">
            <span>{s.foot}</span>
            <span className="arch-meter">
              <span>joint open <b className="arch-pct">000</b>%</span>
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
