import Image from 'next/image';
import Statement from '@/components/sections/Statement';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/**
 * One photograph, one line, one action. Then a marquee that names what the
 * object actually is, and a quiet colophon.
 */
export default function FinalCta() {
  const s = product.sections.final;
  const fromCents = Math.min(...product.variants.filter((v) => !v.placeholderPrice).map((v) => v.priceCents));

  return (
    <>
      <section id="final-cta" aria-labelledby="final-title" className="final on-dark">
        <div className="final-bg" aria-hidden="true">
          <Image
            src={siteConfig.images.room}
            alt=""
            width={1536}
            height={936}
            sizes="100vw"
            data-parallax="0.18"
          />
          <div className="final-scrim" />
        </div>

        <div className="final-inner wrap">
          <h2 id="final-title" className="d1 final-title" data-anim="split">
            <Statement text={s.title} />
          </h2>
          <p className="lede" style={{ marginTop: '1.8rem', maxWidth: '38ch' }} >
            <Statement text={s.intro} />
          </p>
          <div className="final-actions">
            <a href="#shop" className="btn btn-primary" data-magnetic>
              Buy a module <span className="arrow" aria-hidden="true">↗</span>
            </a>
            <p className="final-price">from <b>{formatCents(fromCents)}</b> · printed in Montréal</p>
          </div>
        </div>
      </section>

      <div className="marquee" data-anim="fade" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <span key={dup}>
              sliding dovetail · 78 × 78 mm module · 204.7 ml reservoir · 51.8 mm rail travel ·
              4.55 mm engagement · Ø32 mm face · printed in montréal · sold by the module · sliding dovetail ·
              78 × 78 mm module · 204.7 ml reservoir · 51.8 mm rail travel · 4.55 mm engagement ·
              Ø32 mm face · printed in montréal · sold by the module ·
            </span>
          ))}
        </div>
      </div>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">P’tit Pousse</p>
            <p className="footer-blurb">
              A modular planter printed to order in Montréal, Québec. {siteConfig.brand.tagline} No app, no cloud,
              no sensor in the soil.
            </p>
            <p className="meta" style={{ marginTop: '1.6rem', opacity: 0.55 }}>
              Concept photography and character art are registered placeholders.
            </p>
          </div>

          <div className="footer-col">
            <h4>the modules</h4>
            {product.modules.map((m) => (
              <a key={m.id} href="#anatomy">{m.index} · {m.label}</a>
            ))}
            <a href="#shop">Shop all →</a>
          </div>

          <div className="footer-col">
            <h4>say hello</h4>
            <a href={`mailto:${siteConfig.links.email}`}>{siteConfig.links.email}</a>
            <a href={siteConfig.links.instagram}>Instagram ↗</a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>

        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} P’tit Pousse · preview build</span>
          <span>Designed and printed in Montréal, Québec</span>
        </div>
      </footer>
    </>
  );
}

function formatCents(cents: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: siteConfig.commerce.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
