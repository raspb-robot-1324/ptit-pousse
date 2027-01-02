import type { Metadata } from 'next';
import { CUSTOM_EXTRA } from '@/lib/commerce/custom';
import { product } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import { LOCALE_HTML, type Locale } from '@/lib/i18n/ui';
import { localePath } from '@/lib/i18n/paths';

/** The address the site is served at. The bare domain redirects here, so canonical links must use it. */
export const SITE_URL = 'https://www.ptit-pousse.com';

/** Official spelling: an apostrophe after the P. Not “Petit Pousse”. */
export const SITE_NAME = "P'tit Pousse";

/** Spellings people type for the same brand. */
export const SITE_NAME_ALIASES = ['P’tit Pousse', 'Ptit Pousse', 'ptit pousse', 'ptit-pousse'] as const;

/** When the words on the site last changed. Used by the sitemap and the guides. */
export const LAST_UPDATED = '2026-12-23';

export const homeCopy: Record<Locale, { title: string; description: string }> = {
  en: {
    title: `${SITE_NAME} | Modular self-watering planter made in Montréal`,
    description: 'A modular planter that waters an average plant for 30 to 40 days per fill, with its own water reserve and a cotton wick. Made by 11 students in Montréal. From $19.99.',
  },
  fr: {
    title: `${SITE_NAME} | Pot auto-arrosant modulaire fait à Montréal`,
    description: 'Un pot modulaire qui arrose une plante ordinaire de 30 à 40 jours par plein, avec une réserve d’eau et une mèche en coton. Fait par 11 élèves à Montréal. Dès 19,99 $.',
  },
};

/** Share images, drawn by scripts/make-brand-images.mjs as public/og/<name>-<locale>.jpg. */
export type ShareImage = 'home' | 'core' | 'screen' | 'about' | 'watering-without-an-app' | 'desk-plants-small-spaces' | 'modular-planter-vs-smart-pot';
export const shareImage = (name: ShareImage, locale: Locale) => ({ url: `${SITE_URL}/og/${name}-${locale}.jpg`, width: 1200, height: 630 });

export function absoluteUrl(path = '/'): string {
  if (path.startsWith('http')) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Title, description, canonical address, language versions and share card for one page. */
export function buildPageMetadata({
  title,
  description,
  path,
  locale,
  image = 'home',
  imageAlt,
  type = 'website',
  index = true,
}: {
  title: string;
  description: string;
  /** Without the language, e.g. `/about/`. */
  path: string;
  locale: Locale;
  image?: ShareImage;
  imageAlt?: string;
  type?: 'website' | 'article';
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(localePath(locale, path));
  const full = `${title} | ${SITE_NAME}`;
  const card = { ...shareImage(image, locale), alt: imageAlt ?? full };
  return {
    title: { absolute: full },
    description,
    ...(index ? { alternates: { canonical: url, languages: languageUrls(path) } } : { robots: { index: false, follow: true } }),
    openGraph: {
      title: full,
      description,
      url,
      type,
      siteName: SITE_NAME,
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      alternateLocale: locale === 'fr' ? 'en_CA' : 'fr_CA',
      images: [card],
      ...(type === 'article' && { publishedTime: '2026-11-28', modifiedTime: LAST_UPDATED }),
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [card] },
  };
}

/** The same page in each language. */
export const languageUrls = (path: string) => ({
  'en-CA': absoluteUrl(localePath('en', path)),
  'fr-CA': absoluteUrl(localePath('fr', path)),
  'x-default': absoluteUrl(localePath('en', path)),
});

/* ---------------------------------------------------------------- structured data */

const ORG = `${SITE_URL}/#organization`;
const SITE = `${SITE_URL}/#website`;

export function organizationLd(locale: Locale) {
  const fr = locale === 'fr';
  return {
    '@type': ['Organization', 'Brand'],
    '@id': ORG,
    name: SITE_NAME,
    alternateName: [...SITE_NAME_ALIASES],
    slogan: fr ? 'Un peu d’eau. Ça pousse.' : 'Just add water. Let it grow.',
    description: fr
      ? 'Entreprise étudiante de 11 élèves, avec JA Québec, qui conçoit et fabrique des pots auto-arrosants modulaires à Montréal.'
      : 'A student company of 11, run with JA Québec, that designs and makes modular self-watering planters in Montréal.',
    url: `${SITE_URL}/`,
    email: siteConfig.links.email,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
    image: shareImage('home', locale).url,
    address: { '@type': 'PostalAddress', addressLocality: 'Montréal', addressRegion: 'QC', addressCountry: 'CA' },
    areaServed: [{ '@type': 'Country', name: 'Canada' }, { '@type': 'Country', name: 'United States' }],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: siteConfig.links.email, availableLanguage: ['en', 'fr'] },
    sameAs: [siteConfig.links.instagram, siteConfig.links.linkedin],
  };
}

const cm = (value: number) => ({ '@type': 'QuantitativeValue', value, unitCode: 'CMT' });

export function productLd(variantId: 'A' | 'B' | 'C', locale: Locale) {
  const v = product.variants.find((x) => x.id === variantId)!;
  const fr = locale === 'fr';
  const custom = variantId === 'C';
  const core = variantId !== 'B';
  const path = custom ? '/shop/custom/' : core ? '/shop/core/' : '/shop/screen/';
  const url = absoluteUrl(localePath(locale, path));
  const photos = core ? ['cut-core-shadow', 'cut-open', 'rim', 'sill'] : ['cut-screen-shadow', 'cut-duo', 'desk'];
  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: `${SITE_NAME} ${v.name}`,
    description: custom
      ? fr
        ? 'Pot auto-arrosant fait à la largeur de votre choix, de 10 à 22 cm, avec une base d’eau à visser et une mèche en coton. Imprimé après la commande.'
        : 'Self-watering planter made in the width you choose, from 10 to 22 cm, with a screw-on water base and a cotton wick. Printed after you order.'
      : core
      ? fr
        ? 'Pot auto-arrosant modulaire avec une base d’eau à visser et une mèche en coton. Un plein dure de 30 à 40 jours pour une plante ordinaire. Sans électronique.'
        : 'Modular self-watering planter with a screw-on water base and a cotton wick. One fill lasts an average plant 30 to 40 days. No electronics.'
      : fr
        ? 'Pot auto-arrosant modulaire avec un écran rond de 32 mm : visages animés, heure, météo et IA gratuite dans l’appli. Sur liste d’attente.'
        : 'Modular self-watering planter with a 32 mm round display for animated faces, time, weather and free AI chat in the app. On a waitlist.',
    sku: v.sku,
    url,
    category: fr ? 'Pots à plantes' : 'Plant pots',
    brand: { '@type': 'Brand', name: SITE_NAME },
    manufacturer: { '@id': ORG },
    image: photos.map((p) => absoluteUrl(`/photos/${p}.webp`)),
    material: 'PLA',
    ...(!custom && { width: cm(14.8), depth: cm(core ? 13.4 : 13.3), height: cm(12.7) }),
    countryOfOrigin: { '@type': 'Country', name: 'Canada' },
    offers: {
      '@type': custom ? 'AggregateOffer' : 'Offer',
      url,
      priceCurrency: siteConfig.commerce.currency,
      ...(custom
        ? { lowPrice: (v.priceCents / 100).toFixed(2), highPrice: ((v.priceCents + CUSTOM_EXTRA.most) / 100).toFixed(2) }
        : { price: (v.priceCents / 100).toFixed(2) }),
      itemCondition: 'https://schema.org/NewCondition',
      availability: v.waitlist ? 'https://schema.org/OutOfStock' : custom ? 'https://schema.org/MadeToOrder' : 'https://schema.org/InStock',
      seller: { '@id': ORG },
      ...(!v.waitlist && {
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: ['CA', 'US'],
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 14,
          merchantReturnLink: absoluteUrl(localePath(locale, '/returns/')),
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
          itemDefectReturnFees: 'https://schema.org/FreeReturn',
          itemCondition: 'https://schema.org/NewCondition',
          refundType: 'https://schema.org/FullRefund',
        },
        shippingDetails: siteConfig.commerce.shipping.flatMap((s) => (s.days ? [{
          '@type': 'OfferShippingDetails',
          shippingRate: { '@type': 'MonetaryAmount', value: (s.priceCents / 100).toFixed(2), currency: siteConfig.commerce.currency },
          shippingDestination: { '@type': 'DefinedRegion', addressCountry: s.countries[0] },
        }] : [])),
      }),
    },
  };
}

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export function breadcrumbLd(locale: Locale, crumbs: [name: string, path: string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [[SITE_NAME, '/'] as [string, string], ...crumbs].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(localePath(locale, path)) })),
  };
}

export function articleLd(locale: Locale, guide: { slug: ShareImage; title: string; description: string; photo: string }) {
  const url = absoluteUrl(localePath(locale, `/guide/${guide.slug}/`));
  return {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: guide.title,
    description: guide.description,
    datePublished: '2026-11-28',
    dateModified: LAST_UPDATED,
    author: { '@id': ORG },
    publisher: { '@id': ORG },
    image: [shareImage(guide.slug, locale).url, absoluteUrl(`/photos/${guide.photo}.webp`)],
    mainEntityOfPage: url,
    inLanguage: LOCALE_HTML[locale],
  };
}

/** Wraps nodes with the organization they all point to. */
export const graphLd = (locale: Locale, ...nodes: Record<string, unknown>[]) => ({ '@context': 'https://schema.org', '@graph': [organizationLd(locale), ...nodes] });

export function homeLd(locale: Locale, faq: { q: string; a: string }[]) {
  const url = absoluteUrl(localePath(locale, '/'));
  const card = shareImage('home', locale);
  return graphLd(
    locale,
    { '@type': 'WebSite', '@id': SITE, url: `${SITE_URL}/`, name: SITE_NAME, alternateName: [...SITE_NAME_ALIASES], publisher: { '@id': ORG }, inLanguage: ['en-CA', 'fr-CA'] },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: homeCopy[locale].title,
      description: homeCopy[locale].description,
      isPartOf: { '@id': SITE },
      about: { '@id': ORG },
      primaryImageOfPage: { '@type': 'ImageObject', url: card.url, width: card.width, height: card.height },
      dateModified: LAST_UPDATED,
      inLanguage: LOCALE_HTML[locale],
    },
    productLd('A', locale),
    productLd('B', locale),
    faqLd(faq),
  );
}
