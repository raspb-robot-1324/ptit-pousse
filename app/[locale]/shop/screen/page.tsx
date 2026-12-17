import type { Metadata } from 'next';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import AddToCartButton from '@/components/content/AddToCartButton';
import ProductStage from '@/components/content/ProductStage';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { productFr } from '@/lib/i18n/product-fr';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, productLd } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  return buildPageMetadata({
    title:
      locale === 'fr'
        ? 'Screen — pot compagnon'
        : 'Screen — companion planter',
    description:
      locale === 'fr'
        ? 'P’tit Pousse Screen : visages animés, heure, météo et discussion gratuite avec l’IA dans l’appli. Bluetooth et Wi-Fi intégré.'
        : 'P’tit Pousse Screen pairs a wick planter with animated faces, time, weather and free AI chat in the app. Bluetooth and built-in Wi-Fi.',
    path: '/shop/screen/',
    locale,
    image: {
      url: siteConfig.plates.screen,
      alt: 'P’tit Pousse Screen — modular planter with companion face',
      width: 900,
      height: 900,
    },
  });
}

export default function ScreenProductPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const fr = locale === 'fr';
  const catalog = fr ? productFr : product;
  const variant = catalog.variants.find(v => v.id === 'B')!;
  const price = new Intl.NumberFormat(fr ? 'fr-CA' : 'en-CA', {
    style: 'currency', currency: 'CAD', currencyDisplay: 'code',
  }).format(variant.priceCents / 100);
  const screenModule = catalog.modules.find((m) => m.id === 'screen')!;

  return (
    <>
      <PageJsonLd data={productLd('B')} />
      <article className="content-page">
        <ContentHeader
          eyebrow={fr ? 'Boutique · Screen · Liste d’attente' : 'Shop · Screen · Waitlist'}
          title={fr ? 'Screen, le pot qui sourit.' : 'Screen, the pot with a smile.'}
          lede={variant.blurb}
          crumbs={[
            { href: localePath(locale, '/'), label: fr ? 'Accueil' : 'Home' },
            { href: `${localePath(locale, '/')}#shop`, label: fr ? 'Boutique' : 'Shop' },
            { label: 'Screen' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <ProductStage
              variant="B"
              label={fr ? 'Pot Screen avec visage animé' : 'Screen planter with an animated face'}
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>{price}</b>
              <span className="meta"> · {fr ? 'Liste d’attente' : 'Waitlist'}</span>
            </p>
            <AddToCartButton variantId="B" />
            <p className="meta product-page-note">
              {fr ? 'L’inscription est gratuite. Nous vous écrirons au lancement.' : 'Joining the waitlist is free. We’ll email you at launch.'}
            </p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href={localePath(locale, "/shop/core/")} className="text-link">
                {fr ? 'Voir le Core' : 'See Core'} →
              </Link>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")} className="text-link">
                {fr ? 'Comment fonctionne l’arrosage' : 'How watering works'} →
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{screenModule.title}</h2>
          <p>{screenModule.body}</p>

          <h2>{fr ? 'Un visage à votre goût' : 'Pick a face for your pot'}</h2>
          <p>{fr
            ? 'L’appli se connecte au Screen par Bluetooth et par Wi-Fi. Le Wi-Fi est intégré au pot. Passez d’un visage animé à l’horloge ou à la météo, puis ouvrez la discussion dans l’appli pour parler gratuitement avec l’IA.'
            : 'The app connects to Screen over Bluetooth and Wi-Fi. The pot has Wi-Fi built in. Switch from an animated face to the clock or weather, then open the app to chat with your AI companion for free.'}</p>

          <h2>{fr ? 'Caractéristiques' : 'Module details'}</h2>
          <table className="content-table">
            <tbody>
              {screenModule.detail.map((d) => (
                <tr key={d.label}>
                  <th scope="row">{d.label}</th>
                  <td>{d.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">{fr ? 'Fixation' : 'Joint'}</th>
                <td>{fr ? 'Attaches latérales compatibles avec le Core' : 'Same horizontal connectors as Core · side by side only'}</td>
              </tr>
            </tbody>
          </table>

          <h2>{fr ? 'À découvrir' : 'Related'}</h2>
          <ul className="content-related">
            <li>
              <Link href={localePath(locale, "/shop/core/")}>Core</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")}>{fr ? 'Comment fonctionne l’arrosage' : 'How watering works'}</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/modular-planter-vs-smart-pot/")}>{fr ? 'Pot modulaire ou pot intelligent ?' : 'Modular vs smart pot'}</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
