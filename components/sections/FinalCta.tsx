'use client';

import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import Marquee from '@/components/ui/Marquee';
import Statement from '@/components/sections/Statement';
import { ArrowIcon } from '@/components/ui/Icons';
import { useLocale, useProduct, useT } from '@/lib/i18n/LocaleProvider';
import { fromPriceCents } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import SiteFooter from '@/components/chrome/SiteFooter';

/**
 * One photograph, one line, one action. Then a marquee that names what the
 * object actually is, and a quiet colophon.
 */
export default function FinalCta() {
  const product = useProduct();
  const t = useT();
  const { formatMoney } = useLocale();
  const s = product.sections.final;
  const fromCents = fromPriceCents(product);

  return (
    <>
      <section
        id="final-cta"
        aria-labelledby="final-title"
        className="final"
        data-theme="dark"
        data-chapter={product.chapters.final}
      >
        <div className="final-bg" aria-hidden="true">
          <div className="final-img" data-speed="9">
            <Image
              src={siteConfig.images.room}
              alt={t('P’tit Pousse Core with a living plant in a bright living room', 'P’tit Pousse Core avec une plante vivante dans un salon lumineux')}
              width={1536}
              height={936}
              sizes="100vw"
            />
          </div>
          <div className="final-scrim" />
        </div>

        <div className="final-inner wrap">
          <p className="eyebrow final-eyebrow" data-reveal="fade">{s.eyebrow}</p>
          <h2 id="final-title" className="d1 final-title" data-reveal="set">
            <SplitText text={s.title} />
          </h2>
          <p className="lede final-lede" data-reveal="up">
            <Statement text={s.intro} />
          </p>
          <div className="final-actions" data-reveal="up">
            <a href="#shop" className="btn btn-primary btn-cta" data-magnetic>
              {product.cta.buyModule} <ArrowIcon dir="ne" />
            </a>
            <p className="final-price">
              {product.cta.fromLabel} <b>{formatMoney(fromCents)}</b>
              <span>{product.hero.priceNote.split('·')[1]?.trim() ?? siteConfig.brand.city}</span>
            </p>
          </div>
        </div>
      </section>

      <Marquee text={product.marquee} />
      <SiteFooter />
    </>
  );
}
