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

const variant = product.variants.find((v) => v.id === 'B')!;
const price = (variant.priceCents / 100).toFixed(2);

export const metadata: Metadata = buildPageMetadata({
  title: 'Model B — Screen companion planter',
  description:
    'P’tit Pousse Screen: a modular planter with a 32 mm companion face and dry battery bay. Pre-order from Montréal. No app, no soil sensor.',
  path: '/shop/screen/',
  image: {
    url: siteConfig.plates.screen,
    alt: 'P’tit Pousse Screen module CAD view',
    width: 1500,
    height: 1000,
  },
});

export default function ScreenProductPage() {
  const screenModule = product.modules.find((m) => m.id === 'screen')!;

  return (
    <>
      <PageJsonLd data={productLd('B')} />
      <article className="content-page">
        <ContentHeader
          eyebrow="Shop · Model B · PP-B · Pre-order"
          title="Screen — where the companion lives."
          lede={variant.blurb}
          crumbs={[
            { href: '/', label: 'Home' },
            { href: '/#shop', label: 'Shop' },
            { label: 'Screen' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <Image
              src={siteConfig.plates.screen}
              alt="P’tit Pousse Screen module — companion planter CAD iso view"
              width={1500}
              height={1000}
              sizes="(min-width: 900px) 48vw, 100vw"
              priority
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>CAD ${price}</b>
              <span className="meta"> · Pre-order · {siteConfig.commerce.taxNote}</span>
            </p>
            <AddToCartButton variantId="B" />
            <p className="meta product-page-note">
              You reserve a Screen at the listed price. We print and ship when the run is ready. It docks to any Core
              on the same rail.
            </p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href="/shop/core/" className="text-link">
                Need Core first? →
              </Link>
              <Link href="/guide/watering-without-an-app/" className="text-link">
                Watering without an app →
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{screenModule.title}</h2>
          <p>{screenModule.body}</p>

          <h2>How the reminder works</h2>
          <p>
            There is no soil probe and no Wi‑Fi. You water the plant, then press one button. The companion counts the
            days from there and asks again when it is time. Power is rechargeable or 3 × AAA, kept in a bay behind the
            front wall — away from wet soil.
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
                <td>Same sliding dovetail as Core · 51.8 mm travel</td>
              </tr>
            </tbody>
          </table>

          <h2>Related</h2>
          <ul className="content-related">
            <li>
              <Link href="/shop/core/">Model A — Core</Link>
            </li>
            <li>
              <Link href="/guide/watering-without-an-app/">Watering without an app</Link>
            </li>
            <li>
              <Link href="/guide/modular-planter-vs-smart-pot/">Modular vs smart pot</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
