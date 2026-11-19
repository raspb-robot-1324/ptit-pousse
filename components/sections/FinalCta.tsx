import Image from 'next/image';
import SplitText from '@/components/ui/SplitText';
import Marquee from '@/components/ui/Marquee';
import Statement from '@/components/sections/Statement';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

const MARQUEE =
  'sliding dovetail · 78 × 78 mm module · 204.7 ml reservoir · 51.8 mm rail travel · 4.55 mm engagement · Ø32 mm face · printed in montréal · sold by the module · ';

/**
 * One photograph, one line, one action. Then a marquee that names what the
 * object actually is, and a quiet colophon.
 */
export default function FinalCta() {
  const s = product.sections.final;
  const fromCents = Math.min(...product.variants.filter((v) => !v.placeholderPrice).map((v) => v.priceCents));

  return (
    <>
      <section id="final-cta" aria-labelledby="final-title" className="final" data-theme="dark" data-chapter="08 — one small thing">
        <div className="final-bg" aria-hidden="true">
          <div className="final-img" data-speed="9">
            <Image src={siteConfig.images.room} alt="" width={1536} height={936} sizes="100vw" />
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
            <a href="#shop" className="btn btn-primary" data-magnetic>
              Buy a module <span className="arrow" aria-hidden="true">↗</span>
            </a>
            <p className="final-price">from <b>{formatCents(fromCents)}</b> · printed in Montréal</p>
          </div>
        </div>
      </section>

      <Marquee text={MARQUEE} />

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

        <div className="footer-mark" aria-hidden="true">P’tit Pousse</div>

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
