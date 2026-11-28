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

const variant = product.variants.find((v) => v.id === 'A')!;
const price = (variant.priceCents / 100).toFixed(2);

export const metadata: Metadata = buildPageMetadata({
  title: 'Model A — Core modular planter',
  description:
    'P’tit Pousse Core: a 78 × 78 × 90 mm 3D-printed planter with a 204.7 ml reservoir and sliding dovetail rail. Printed in Montréal from CAD $25.',
  path: '/shop/core/',
  image: {
    url: siteConfig.plates.core,
    alt: 'P’tit Pousse Core module CAD view',
    width: 1500,
    height: 1000,
  },
});

export default function CoreProductPage() {
  const coreModule = product.modules.find((m) => m.id === 'core')!;

  return (
    <>
      <PageJsonLd data={productLd('A')} />
      <article className="content-page">
        <ContentHeader
          eyebrow="Shop · Model A · PP-A"
          title="Core — the pot that started it."
          lede={variant.blurb}
          crumbs={[
            { href: '/', label: 'Home' },
            { href: '/#shop', label: 'Shop' },
            { label: 'Core' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <Image
              src={siteConfig.plates.core}
              alt="P’tit Pousse Core module — 3D-printed modular planter CAD iso view"
              width={1500}
              height={1000}
              sizes="(min-width: 900px) 48vw, 100vw"
              priority
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>CAD ${price}</b>
              <span className="meta"> · {siteConfig.commerce.taxNote}</span>
            </p>
            <AddToCartButton variantId="A" />
            <p className="meta product-page-note">{product.shippingCopy}</p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href="/shop/screen/" className="text-link">
                Add Screen later →
              </Link>
              <Link href="/guide/modular-planter-vs-smart-pot/" className="text-link">
                vs smart pots →
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{coreModule.title}</h2>
          <p>{coreModule.body}</p>

          <h2>Specifications</h2>
          <table className="content-table">
            <tbody>
              {product.specs
                .filter((s) => !s.placeholder)
                .map((s) => (
                  <tr key={s.id}>
                    <th scope="row">{s.label}</th>
                    <td>{s.value}</td>
                  </tr>
                ))}
              <tr>
                <th scope="row">Printed in</th>
                <td>Montréal, Québec · PLA</td>
              </tr>
            </tbody>
          </table>

          <h2>Who it is for</h2>
          <p>
            Start here if you want a complete planter without electronics. Core holds soil and water on its own. When
            you want the companion face, the Screen docks on the same rail — no adapter, no rewiring, no replacing the
            pot.
          </p>

          <h2>Related</h2>
          <ul className="content-related">
            <li>
              <Link href="/shop/screen/">Model B — Screen</Link>
            </li>
            <li>
              <Link href="/guide/desk-plants-small-spaces/">Desk plants for small spaces</Link>
            </li>
            <li>
              <Link href="/about/">About P’tit Pousse</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
