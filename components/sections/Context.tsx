'use client';

import SplitText from '@/components/ui/SplitText';
import { gsap } from '@/lib/gsap';
import { useScene } from '@/lib/use-scene';
import { isTouchUi } from '@/lib/scroll';
import { useProduct, useT } from '@/lib/i18n/LocaleProvider';

/**
 * Why it exists. A small window of a room opens to fill the screen, and the
 * three sentences behind the product are read in — word by word, at the
 * speed of the scroll — one at a time, over it.
 */
export default function Context() {
  const product = useProduct();
  const t = useT();
  const m = product.manifesto;
  const steps = [m.quote, m.body[0], m.body[1]];

  const ref = useScene<HTMLElement>((scope, reduced) => {
    const lines = gsap.utils.toArray<HTMLElement>('.context-line', scope);
    const count = scope.querySelector<HTMLElement>('.context-count b');
    const touch = isTouchUi();
    // Phones start with a wider window — inset(24% 31%) reads as a postage stamp.
    const openFrom = touch ? 'inset(8% 10% 8% 10%)' : 'inset(24% 31% 24% 31%)';

    if (reduced) {
      gsap.set('.context-media', { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(lines, { autoAlpha: 0 });
      gsap.set(lines[0], { autoAlpha: 1 });
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scope,
        start: 'top top',
        end: 'bottom bottom',
        scrub: touch ? 0.4 : true,
        onUpdate: (self) => {
          if (!count) return;
          const n = self.progress < 0.56 ? 1 : self.progress < 0.79 ? 2 : 3;
          const s = `0${n}`;
          if (count.textContent !== s) count.textContent = s;
        },
      },
    });

    // The window opens.
    tl.fromTo('.context-media',
      { clipPath: openFrom },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: 'power2.inOut' }, 0)
      .fromTo('.context-media img', { scale: touch ? 1.18 : 1.4 }, { scale: 1.04, duration: 0.42, ease: 'power1.out' }, 0)
      .fromTo('.context-scrim', { opacity: 0.1 }, { opacity: 1, duration: 0.3 }, 0.08)
      .fromTo('.context-eyebrow', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.18);

    // Each sentence arrives dim and is read into full white, then hands over.
    const windows: [number, number][] = [[0.22, 0.52], [0.6, 0.75], [0.82, 0.96]];
    lines.forEach((line, i) => {
      const [a, b] = windows[i];
      tl.fromTo(line, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: 'power2.out' }, a - 0.04)
        .fromTo(line.querySelectorAll('.w'), { opacity: 0.14 }, { opacity: 1, duration: (b - a) / 3, stagger: { amount: ((b - a) * 2) / 3 } }, a);
      if (i < lines.length - 1) {
        tl.to(line, { autoAlpha: 0, y: -40, duration: 0.05, ease: 'power2.in' }, windows[i + 1][0] - 0.07);
      }
    });
    tl.to({}, { duration: 0.04 });
  });

  return (
    <section id="context" ref={ref} className="pin context-pin" data-theme="dark" data-chapter={product.chapters.context}>
      <div className="pin-sticky context-sticky">
        <figure className="context-media">
          <img
            src="/images/ptit-pousse-b8-lifestyle-shelf.webp"
            alt={t('P’tit Pousse Core with a living plant on a shelf', 'P’tit Pousse Core avec une plante vivante sur une étagère')}
            width={1536}
            height={936}
          />
          <div className="context-scrim" />
        </figure>

        <p className="eyebrow context-eyebrow">{product.chapters.context}</p>

        <div className="context-lines">
          {steps.map((text, i) => (
            <p key={i} className={i === 0 ? 'context-line context-quote' : 'context-line'}>
              <SplitText text={text} mode="plain" />
            </p>
          ))}
        </div>

        <div className="context-foot">
          <span>{m.aside}</span>
          <span className="context-count"><b>01</b> / 03</span>
        </div>
      </div>
    </section>
  );
}
