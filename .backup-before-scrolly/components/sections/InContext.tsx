import Image from 'next/image';
import Statement from '@/components/sections/Statement';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/**
 * A small editorial gallery: one wide frame, then three off-axis crops.
 * These are concept photographs, registered as placeholders — the CAD plates
 * remain the only claim about the manufactured object.
 */
const SCENES = [
  { src: siteConfig.images.desk, label: 'On a desk', alt: 'Two docked planters on a pale desk in late afternoon light' },
  { src: siteConfig.images.kitchen, label: 'Kitchen sill', alt: 'A small planter on a stone kitchen windowsill' },
  { src: siteConfig.images.shelf, label: 'Shelf line', alt: 'Stacked modular planters on a shelf beside books' },
];

export default function InContext() {
  const s = product.sections.incontext;
  return (
    <section id="incontext" aria-labelledby="incontext-title" className="section rule-t">
      <div className="wrap">
        <div className="gallery-head">
          <h2 id="incontext-title" className="d2" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede gallery-lead" data-anim="up"><Statement text={s.intro} /></p>
        </div>
      </div>

      <div className="wrap">
        <figure className="gallery-hero" data-anim="clip">
          <Image
            src={siteConfig.images.sill}
            alt="A small ivory planter with a green plant on a sunlit windowsill"
            width={1536}
            height={936}
            sizes="100vw"
            data-parallax="0.16"
            priority
          />
          <figcaption>
            <div className="t">Morning, on the sill.</div>
            <div className="m">Fig. 01 — a 78 mm footprint, in a room</div>
          </figcaption>
        </figure>

        <div className="gallery-row">
          {SCENES.map((scene, i) => (
            <figure className="gallery-item" key={scene.label} data-anim="up" style={{ transitionDelay: `${i * 110}ms` }}>
              <Image src={scene.src} alt={scene.alt} width={1536} height={936} sizes="(min-width: 900px) 33vw, 100vw" />
              <figcaption>{String(i + 2).padStart(2, '0')} — {scene.label}</figcaption>
            </figure>
          ))}
        </div>

        <p className="meta gallery-note" data-anim="fade">{s.note}</p>
      </div>
    </section>
  );
}
