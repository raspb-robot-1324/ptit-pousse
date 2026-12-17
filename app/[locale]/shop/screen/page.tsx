import type { Metadata } from 'next';
import Link from 'next/link';
import ContentHeader from '@/components/content/ContentHeader';
import AddToCartButton from '@/components/content/AddToCartButton';
import ProductStage from '@/components/content/ProductStage';
import SiteFooter from '@/components/chrome/SiteFooter';
import PageJsonLd from '@/components/seo/PageJsonLd';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import { buildPageMetadata, productLd } from '@/lib/seo';
import { isLocale, localePath } from '@/lib/i18n/paths';
import { translator } from '@/lib/i18n/ui';
import { productFr } from '@/lib/i18n/product-fr';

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
        ? 'P’tit Pousse Screen : un pot modulaire éco-responsable avec un visage compagnon de 32 mm et alimentation USB-C. Liste d’attente depuis Montréal.'
        : 'P’tit Pousse Screen: an eco-friendly modular planter with a 32 mm companion face and USB-C rechargeable power. Join the waitlist from Montréal.',
    path: '/shop/screen/',
    locale,
    image: {
      url: siteConfig.plates.screen,
      alt:
        locale === 'fr'
          ? 'P’tit Pousse Screen — pot modulaire avec visage compagnon'
          : 'P’tit Pousse Screen — modular planter with companion face',
      width: 900,
      height: 900,
    },
  });
}

export default function ScreenProductPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const catalog = t(product, productFr);
  const variant = catalog.variants.find((v) => v.id === 'B')!;
  const price = (variant.priceCents / 100).toFixed(2);
  const screenModule = catalog.modules.find((m) => m.id === 'screen')!;

  return (
    <>
      <PageJsonLd data={productLd('B', locale)} />
      <article className="content-page">
        <ContentHeader
          eyebrow={t('Shop · Screen · Waitlist', 'Boutique · Screen · Liste d’attente')}
          title={t('Screen — where the companion lives.', 'Screen — là où vit le compagnon.')}
          lede={variant.blurb}
          crumbs={[
            { href: localePath(locale, '/'), label: t('Home', 'Accueil') },
            { href: `${localePath(locale, '/')}#shop`, label: t('Shop', 'Boutique') },
            { label: 'Screen' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <ProductStage
              variant="B"
              label={t(
                'P’tit Pousse Screen — modular planter with companion face',
                'P’tit Pousse Screen — pot modulaire avec visage compagnon',
              )}
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>{t(`CAD $${price}`, `${price.replace('.', ',')} $ CAD`)}</b>
              <span className="meta"> · {t('Waitlist', 'Liste d’attente')} · {t(siteConfig.commerce.taxNote, siteConfig.commerce.taxNoteFr)}</span>
            </p>
            <AddToCartButton variantId="B" />
            <p className="meta product-page-note">
              {t(
                'Screen is not charged yet — join the waitlist and we will write at launch. It docks to any Core on the same connectors.',
                'Le Screen n’est pas encore facturé — inscrivez-vous à la liste d’attente et nous vous écrirons au lancement. Il s’accouple à n’importe quel Core sur les mêmes connecteurs.',
              )}
            </p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href={localePath(locale, "/shop/core/")} className="text-link">
                {t('Need Core first? →', 'D’abord un Core ? →')}
              </Link>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")} className="text-link">
                {t('How watering works →', 'Comment fonctionne l’arrosage →')}
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{screenModule.title}</h2>
          <p>{screenModule.body}</p>

          <h2>{t('What the Screen does', 'Ce que fait le Screen')}</h2>
          <p>
            {t(
              'The Screen waters the same way as the Core: its own screw-on reservoir and cotton wick. It adds a quiet companion face, with USB-C rechargeable power kept dry behind the front wall, away from wet soil.',
              'Le Screen s’arrose comme le Core : son propre réservoir à visser et sa mèche en coton. Il ajoute un visage compagnon discret, avec une batterie rechargeable par USB-C gardée au sec derrière la paroi avant, loin de la terre humide.',
            )}
          </p>

          <h2>{t('Module details', 'Détails du module')}</h2>
          <table className="content-table">
            <tbody>
              {screenModule.detail.map((d) => (
                <tr key={d.label}>
                  <th scope="row">{d.label}</th>
                  <td>{d.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">{t('Joint', 'Assemblage')}</th>
                <td>
                  {t(
                    'Same horizontal connectors as Core · side by side only',
                    'Mêmes connecteurs horizontaux que le Core · côte à côte seulement',
                  )}
                </td>
              </tr>
            </tbody>
          </table>

          <h2>{t('Related', 'À voir aussi')}</h2>
          <ul className="content-related">
            <li>
              <Link href={localePath(locale, "/shop/core/")}>Core</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/watering-without-an-app/")}>{t('How watering works', 'Comment fonctionne l’arrosage')}</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/modular-planter-vs-smart-pot/")}>{t('Modular vs smart pot', 'Pot modulaire ou pot intelligent')}</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
