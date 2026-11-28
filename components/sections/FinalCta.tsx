'use client';

import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import Marquee from '@/components/ui/Marquee';
import Statement from '@/components/sections/Statement';
import { useProduct, useUi, useLocale } from '@/lib/i18n/LocaleProvider';
import { fromPriceCents } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/**
 * One photograph, one line, one action. Then a marquee that names what the
 * object actually is, and a quiet colophon.
 */
export default function FinalCta() {
  const product = useProduct();
  const ui = useUi();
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
              alt="P’tit Pousse modular planter with a plant in a bright living room"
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
              {product.cta.buyModule} <span className="arrow" aria-hidden="true">↗</span>
            </a>
            <p className="final-price">
              {product.cta.fromLabel} <b>{formatMoney(fromCents)}</b>
              <span>{product.hero.priceNote.split('·')[1]?.trim() ?? siteConfig.brand.city}</span>
            </p>
          </div>
        </div>
      </section>

      <Marquee text={product.marquee} />

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">P’tit Pousse</p>
            <p className="footer-blurb">{ui.footerBlurb}</p>
            <p className="meta" style={{ marginTop: '1.6rem', opacity: 0.55 }}>
              {ui.footerPhotoNote}
            </p>
          </div>

          <div className="footer-col">
            <h4>{ui.footerModules}</h4>
            {product.modules.map((m) => (
              <a key={m.id} href="#anatomy">{m.index} · {m.label}</a>
            ))}
            <a href="#shop">{ui.footerShop}</a>
            <a href="#faq">{ui.nav.faq}</a>
          </div>

          <div className="footer-col">
            <h4>{ui.footerHello}</h4>
            <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
            <a href={siteConfig.links.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>
            <a href={siteConfig.links.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="#top">{ui.footerTop}</a>
          </div>
        </div>

        <div className="footer-mark" aria-hidden="true">P’tit Pousse</div>

        <div className="wrap footer-bottom">
          <span>{ui.footerRights} {new Date().getFullYear()} P’tit Pousse</span>
          <span>{ui.footerMade}</span>
        </div>
      </footer>
    </>
  );
}
