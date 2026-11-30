import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import AddToCartButton from '@/components/content/AddToCartButton';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, productLd } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';

const variant = product.variants.find((v) => v.id === 'B')!;
const price = (variant.priceCents / 100).toFixed(2);

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title:
      locale === 'fr'
        ? 'Modèle B — Screen, pot compagnon'
        : 'Model B — Screen companion planter',
    description:
      locale === 'fr'
        ? 'P’tit Pousse Screen : un pot modulaire éco-responsable avec un visage compagnon de 32 mm et alimentation USB-C. Liste d’attente depuis Montréal.'
        : 'P’tit Pousse Screen: an eco-friendly modular planter with a 32 mm companion face and USB-C rechargeable power. Join the waitlist from Montréal.',
    path: '/shop/screen/',
    locale,
    image: {
      url: siteConfig.plates.screen,
      alt: 'P’tit Pousse Screen — assembled B3 with companion face',
      width: 900,
      height: 900,
    },
  });
}

export default function ScreenProductPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const screenModule = product.modules.find((m) => m.id === 'screen')!;

  return (
    <>
      <PageJsonLd data={productLd('B')} />
      <article className="content-page">
        <ContentHeader
          eyebrow="Shop · Model B · PP-B · Waitlist"
          title="Screen — where the companion lives."
          lede={variant.blurb}
          crumbs={[
            { href: localePath(locale, '/'), label: 'Home' },
            { href: `${localePath(locale, '/')}#shop`, label: 'Shop' },
            { label: 'Screen' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <Image
              src={siteConfig.plates.screen}
              alt="P’tit Pousse Screen — assembled B3 modular planter with companion face"
              width={900}
              height={900}
              sizes="(min-width: 900px) 48vw, 100vw"
              priority
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>CAD ${price}</b>
              <span className="meta"> · Waitlist · {siteConfig.commerce.taxNote}</span>
            </p>
            <AddToCartButton variantId="B" />
            <p className="meta product-page-note">
              Screen is not charged yet — join the waitlist and we will write at launch. It docks to any Core on the
              same connectors.
            </p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href={localePath(locale, "/shop/core/")} className="text-link">
                Need Core first? →
              </Link>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")} className="text-link">
                How watering works →
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{screenModule.title}</h2>
          <p>{screenModule.body}</p>

          <h2>What the Screen does</h2>
          <p>
            Watering stays on the Core: screw-on reservoir and cotton wick. The Screen holds a quiet companion face for
            company — USB-C rechargeable power, kept dry behind the front wall, away from wet soil.
          </p>

          <h2>Module details</h2>
          <table className="content-table">
            <tbody>
              {screenModule.detail.map((d) => (
                <tr key={d.label}>
                  <th scope="row">{d.label}</th>
                  <td>{d.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">SKU</th>
                <td>{variant.sku}</td>
              </tr>
              <tr>
                <th scope="row">Joint</th>
                <td>Same horizontal connectors as Core · side by side only</td>
              </tr>
            </tbody>
          </table>

          <h2>Related</h2>
          <ul className="content-related">
            <li>
              <Link href={localePath(locale, "/shop/core/")}>Model A — Core</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")}>How watering works</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/modular-planter-vs-smart-pot/")}>Modular vs smart pot</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
