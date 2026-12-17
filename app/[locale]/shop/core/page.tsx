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
        ? 'Core — pot modulaire'
        : 'Core — modular planter',
    description:
      locale === 'fr'
        ? 'P’tit Pousse Core : un pot modulaire éco-responsable avec réservoir vissé, mèche en coton et connecteurs latéraux. Fait à Montréal à partir de 20 $ CAD.'
        : 'P’tit Pousse Core: an eco-friendly modular planter with a screw-on water reservoir, cotton wick, and horizontal side connectors. Made in Montréal from CAD $20.',
    path: '/shop/core/',
    locale,
    image: {
      url: siteConfig.plates.core,
      alt: locale === 'fr' ? 'P’tit Pousse Core — pot modulaire' : 'P’tit Pousse Core — modular planter',
      width: 900,
      height: 900,
    },
  });
}

export default function CoreProductPage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? params.locale : 'en';
  const t = translator(locale);
  const catalog = t(product, productFr);
  const variant = catalog.variants.find((v) => v.id === 'A')!;
  const price = (variant.priceCents / 100).toFixed(2);
  const coreModule = catalog.modules.find((m) => m.id === 'core')!;

  return (
    <>
      <PageJsonLd data={productLd('A', locale)} />
      <article className="content-page">
        <ContentHeader
          eyebrow={t('Shop · Core', 'Boutique · Core')}
          title={t('Core — the pot that started it.', 'Core — le pot qui a tout commencé.')}
          lede={variant.blurb}
          crumbs={[
            { href: localePath(locale, '/'), label: t('Home', 'Accueil') },
            { href: `${localePath(locale, '/')}#shop`, label: t('Shop', 'Boutique') },
            { label: 'Core' },
          ]}
        />

        <div className="wrap product-page-grid">
          <figure className="product-page-media">
            <ProductStage
              variant="A"
              label={t(
                'P’tit Pousse Core — modular planter with screw-on reservoir',
                'P’tit Pousse Core — pot modulaire avec réservoir à visser',
              )}
            />
          </figure>

          <div className="product-page-buy">
            <p className="product-page-price">
              <b>{t(`CAD $${price}`, `${price.replace('.', ',')} $ CAD`)}</b>
              <span className="meta"> · {t(siteConfig.commerce.taxNote, siteConfig.commerce.taxNoteFr)}</span>
            </p>
            <AddToCartButton variantId="A" />
            <p className="meta product-page-note">{catalog.shippingCopy}</p>
            <ul className="product-page-includes">
              {variant.includes.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="content-cta-row">
              <Link href={localePath(locale, "/shop/screen/")} className="text-link">
                {t('Add Screen later →', 'Ajouter le Screen plus tard →')}
              </Link>
              <Link href={localePath(locale, "/guide/modular-planter-vs-smart-pot/")} className="text-link">
                {t('vs smart pots →', 'comparé aux pots intelligents →')}
              </Link>
            </p>
          </div>
        </div>

        <div className="wrap content-body product-page-copy">
          <h2>{coreModule.title}</h2>
          <p>{coreModule.body}</p>

          <h2>{t('Specifications', 'Caractéristiques')}</h2>
          <table className="content-table">
            <tbody>
              {catalog.specs
                .filter((s) => !s.placeholder)
                .map((s) => (
                  <tr key={s.id}>
                    <th scope="row">{s.label}</th>
                    <td>{s.value}</td>
                  </tr>
                ))}
              <tr>
                <th scope="row">{t('Made in', 'Fabrication')}</th>
                <td>{t('Montréal, Québec · eco-friendly PLA', 'Montréal, Québec · PLA éco-responsable')}</td>
              </tr>
            </tbody>
          </table>

          <h2>{t('Who it is for', 'Pour qui')}</h2>
          <p>
            {t(
              'Start here if you want a complete planter without electronics. Core holds soil and water on its own — screw off the base to refill, cotton wick through the holes. When you want the companion face, the Screen docks beside it on the same connectors — no adapter, no stacking, no replacing the pot.',
              'Commencez ici si vous voulez un pot complet sans électronique. Le Core tient terre et eau tout seul — dévissez la base pour la remplir, la mèche en coton passe dans les trous. Quand vous voudrez le visage compagnon, le Screen s’accouplera à côté, sur les mêmes connecteurs — sans adaptateur, sans empilement, sans remplacer le pot.',
            )}
          </p>

          <h2>{t('Related', 'À voir aussi')}</h2>
          <ul className="content-related">
            <li>
              <Link href={localePath(locale, "/shop/screen/")}>Screen</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/guide/desk-plants-small-spaces/")}>{t('Desk plants for small spaces', 'Plantes de bureau pour petits espaces')}</Link>
            </li>
            <li>
              <Link href={localePath(locale, "/about/")}>{t('About P’tit Pousse', 'À propos de P’tit Pousse')}</Link>
            </li>
          </ul>
        </div>
      </article>
      <SiteFooter />
    </>
  );
}
