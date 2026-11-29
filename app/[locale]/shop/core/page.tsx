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

const variant = product.variants.find((v) => v.id === 'A')!;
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
        ? 'Modèle A — Core, pot modulaire'
        : 'Model A — Core modular planter',
    description:
      locale === 'fr'
        ? 'P’tit Pousse Core : un pot modulaire éco-responsable avec réservoir vissé, mèche en coton et connecteurs latéraux. Fait à Montréal à partir de 25 $ CAD.'
        : 'P’tit Pousse Core: an eco-friendly modular planter with a screw-on water reservoir, cotton wick, and horizontal side connectors. Made in Montréal from CAD $25.',
    path: '/shop/core/',
    locale,
    image: {
      url: siteConfig.plates.core,
      alt: 'P’tit Pousse Core — assembled B3 modular planter',
      width: 900,
      height: 900,
    },
  });
}

export default function CoreProductPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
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
            { href: localePath(locale, '/'), label: 'Home' },
            { href: `${localePath(locale, '/')}#shop`, label: 'Shop' },
            { label: 'Core' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <Image
              src={siteConfig.plates.core}
              alt="P’tit Pousse Core — assembled B3 modular planter with screw-on reservoir"
              width={900}
              height={900}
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
              <Link href={localePath(locale, "/shop/screen/")} className="text-link">
                Add Screen later →
              </Link>
              <Link href={localePath(locale, "/guide/modular-planter-vs-smart-pot/")} className="text-link">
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
                <th scope="row">Made in</th>
                <td>Montréal, Québec · eco-friendly PLA</td>
              </tr>
            </tbody>
          </table>

          <h2>Who it is for</h2>
          <p>
            Start here if you want a complete planter without electronics. Core holds soil and water on its own — screw
            off the base to refill, cotton wick through the holes. When you want the companion face, the Screen docks
            beside it on the same connectors — no adapter, no stacking, no replacing the pot.
          </p>

          <h2>Related</h2>
          <ul className="content-related">
            <li>
              <Link href={localePath(locale, "/shop/screen/")}>Model B — Screen</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/desk-plants-small-spaces/")}>Desk plants for small spaces</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/about/")}>About P’tit Pousse</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
