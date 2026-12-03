'use client';

import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import Statement from '@/components/sections/Statement';
import { gsap } from '@/lib/gsap';
import { useScene } from '@/lib/use-scene';
import { useProduct, useLocale } from '@/lib/i18n/LocaleProvider';
import { siteConfig } from '@/lib/site-config';

/**
 * A small editorial gallery: one wide frame that opens from a window to the
 * full width as it arrives, then three off-axis crops drifting at different
 * depths. Concept photographs, registered as placeholders.
 */
const SCENES = {
  en: [
    {
      src: siteConfig.images.photoshootThreeQuarter,
      label: 'Three-quarter',
      alt: 'P’tit Pousse Core with a living plant, three-quarter studio view',
      speed: 10,
    },
    {
      src: siteConfig.images.photoshootDetail,
      label: 'Close crop',
      alt: 'Close-up of P’tit Pousse rim, soil, and leaves',
      speed: -6,
    },
    {
      src: siteConfig.images.photoshootHero,
      label: 'Hero still',
      alt: 'P’tit Pousse Core with a living plant on a warm studio table',
      speed: 14,
    },
  ],
  fr: [
    {
      src: siteConfig.images.photoshootThreeQuarter,
      label: 'Trois-quarts',
      alt: 'P’tit Pousse Core avec une plante vivante, vue trois-quarts studio',
      speed: 10,
    },
    {
      src: siteConfig.images.photoshootDetail,
      label: 'Détail',
      alt: 'Gros plan du rebord, de la terre et des feuilles P’tit Pousse',
      speed: -6,
    },
    {
      src: siteConfig.images.photoshootHero,
      label: 'Vue hero',
      alt: 'P’tit Pousse Core avec une plante vivante sur une table studio chaude',
      speed: 14,
    },
  ],
};

export default function InContext() {
  const product = useProduct();
  const { locale } = useLocale();
  const s = product.sections.incontext;
  const scenes = SCENES[locale];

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
    <section id="incontext" ref={ref} aria-labelledby="incontext-title" className="section rule-t" data-chapter={product.chapters.incontext}>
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
            src={siteConfig.images.photoshootHero}
            alt="P’tit Pousse Core with a living plant — studio hero still"
            width={1152}
            height={864}
            sizes="100vw"
          />
          <figcaption>
            <div className="t">Assembled B3, with a plant.</div>
            <div className="m">Fig. 01 — Core, screw base, living foliage</div>
          </figcaption>
        </figure>

        <div className="gallery-row">
          {scenes.map((scene, i) => (
            <figure className="gallery-item" key={scene.label} data-reveal="up" style={{ '--i': i } as React.CSSProperties}>
              <div className="gallery-img" data-speed={scene.speed}>
                <Image src={scene.src} alt={scene.alt} width={1536} height={936} sizes="(min-width: 900px) 33vw, 100vw" />
              </div>
              <figcaption>{String(i + 2).padStart(2, '0')} — {scene.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
