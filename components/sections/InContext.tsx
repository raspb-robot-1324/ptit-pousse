'use client';

import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import Statement from '@/components/sections/Statement';
import { gsap } from '@/lib/gsap';
import { useScene } from '@/lib/use-scene';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/**
 * A small editorial gallery: one wide frame that opens from a window to the
 * full width as it arrives, then three off-axis crops drifting at different
 * depths. Concept photographs, registered as placeholders.
 */
const SCENES = [
  { src: siteConfig.images.desk, label: 'On a desk', alt: 'Two docked planters on a pale desk in late afternoon light', speed: 10 },
  { src: siteConfig.images.kitchen, label: 'Kitchen sill', alt: 'A small planter on a stone kitchen windowsill', speed: -6 },
  { src: siteConfig.images.shelf, label: 'Shelf line', alt: 'Stacked modular planters on a shelf beside books', speed: 14 },
];

export default function InContext() {
  const s = product.sections.incontext;

  const ref = useScene<HTMLElement>((scope, reduced) => {
    if (reduced) return;
    gsap.fromTo('.gallery-hero',
      { clipPath: 'inset(12% 9% 12% 9%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: { trigger: '.gallery-hero', start: 'top 95%', end: 'top 20%', scrub: true },
      });
    gsap.fromTo('.gallery-hero img', { scale: 1.25 }, {
      scale: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.gallery-hero', start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  return (
    <section id="incontext" ref={ref} aria-labelledby="incontext-title" className="section rule-t" data-chapter="05 — at home">
      <div className="wrap">
        <div className="gallery-head">
          <div>
            <p className="eyebrow">{s.eyebrow}</p>
            <h2 id="incontext-title" className="d2" data-reveal="set">
              <SplitText text={s.title} />
            </h2>
          </div>
          <p className="lede gallery-lead" data-reveal="up"><Statement text={s.intro} /></p>
        </div>
      </div>

      <div className="wrap">
        <figure className="gallery-hero" data-reveal="fade">
          <Image
            src={siteConfig.images.sill}
            alt="A small ivory planter with a green plant on a sunlit windowsill"
            width={1536}
            height={936}
            sizes="100vw"
            priority
          />
          <figcaption>
            <div className="t">Morning, on the sill.</div>
            <div className="m">Fig. 01 — a 78 mm footprint, in a room</div>
          </figcaption>
        </figure>

        <div className="gallery-row">
          {SCENES.map((scene, i) => (
            <figure className="gallery-item" key={scene.label} data-reveal="up" style={{ '--i': i } as React.CSSProperties}>
              <div className="gallery-img" data-speed={scene.speed}>
                <Image src={scene.src} alt={scene.alt} width={1536} height={936} sizes="(min-width: 900px) 33vw, 100vw" />
              </div>
              <figcaption>{String(i + 2).padStart(2, '0')} — {scene.label}</figcaption>
            </figure>
          ))}
        </div>

        <p className="meta gallery-note" data-reveal="fade">{s.note}</p>
      </div>
    </section>
  );
}
