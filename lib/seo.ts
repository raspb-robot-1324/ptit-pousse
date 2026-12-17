import type { Metadata } from 'next';
import { product, fromPriceCents } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import { LOCALE_HTML, type Locale } from '@/lib/i18n/ui';
import { productFr } from '@/lib/i18n/product-fr';
import { localePath } from '@/lib/i18n/paths';

/** Canonical production origin — matches the Vercel custom domain. */
export const SITE_URL = 'https://ptit-pousse.com';

/** Official spelling — apostrophe after P. Not “Petit Pousse”. */
export const SITE_NAME = "P'tit Pousse";

/** Spellings people type / Google may treat as variants of the brand entity. */
export const SITE_NAME_ALIASES = [
  "P'tit Pousse",
  'P’tit Pousse',
  'Ptit Pousse',
  'ptit pousse',
  'ptit-pousse',
] as const;

export const DEFAULT_DESCRIPTION =
  "P'tit Pousse (spelled P'tit, not Petit) is an eco-friendly modular planter made in Montréal. Pods dock side by side with screw-on water bases and cotton wicks.";

export const DEFAULT_DESCRIPTION_FR =
  "P'tit Pousse est un pot de plantes modulaire éco-responsable fait à Montréal. Les modules s’accrochent côte à côte avec une base d’eau vissée et des mèches en coton.";

export const OG_IMAGE = {
  url: `${SITE_URL}/images/ptit-pousse-b8-lifestyle-windowsill.webp`,
  width: 1536,
  height: 936,
  alt: "P'tit Pousse modular planter with a green plant on a sunlit windowsill",
} as const;

export const KEYWORDS = [
  "P'tit Pousse",
  'Ptit Pousse',
  'ptit pousse',
  'ptit-pousse',
  'modular planter Montréal',
  'eco-friendly planter',
  'designer plant pot Montréal',
  'wick irrigation planter',
  'desk planter',
  'modular horizontal planter',
  'screw-on reservoir planter',
  'companion plant pot',
] as const;

export function absoluteUrl(path = '/'): string {
  if (path.startsWith('http')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/** Shared metadata builder for indexable content routes. */
export function buildPageMetadata({
  title,
  description,
  path,
  locale = 'en',
  image,
  type = 'website',
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  /** Bare path without locale prefix, e.g. `/about/`. */
  path: string;
  locale?: Locale;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: 'website' | 'article';
  /** Skip the root `%s — SITE_NAME` template (home brand titles). */
  absoluteTitle?: boolean;
}): Metadata {
  const localizedPath = localePath(locale, path);
  const url = absoluteUrl(localizedPath);
  const ogImage = image
    ? {
        url: image.url.startsWith('http') ? image.url : absoluteUrl(image.url),
        width: image.width ?? 1536,
        height: image.height ?? 936,
        alt: image.alt ?? title,
      }
    : OG_IMAGE;
  const socialTitle = absoluteTitle ? title : `${title} — ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: localizedPath,
      languages: {
        'en-CA': localePath('en', path),
        'fr-CA': localePath('fr', path),
        'x-default': localePath('en', path),
      },
    },
    openGraph: {
      title: socialTitle,
      description,
      url,
      type,
      siteName: SITE_NAME,
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [ogImage.url],
    },
  };
}

export function organizationLd(locale: Locale = 'en') {
  return {
    '@type': ['Organization', 'Brand'],
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [...SITE_NAME_ALIASES],
    legalName: "P'tit Pousse",
    slogan: locale === 'fr' ? 'Une plante qui demande de l’eau.' : 'A plant that asks for water.',
    description: locale === 'fr' ? DEFAULT_DESCRIPTION_FR : DEFAULT_DESCRIPTION,
    url: SITE_URL,
    email: siteConfig.links.email,
    logo: absoluteUrl('/images/ptit-pousse-b8-lifestyle-windowsill.webp'),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Montréal',
      addressRegion: 'QC',
      addressCountry: 'CA',
    },
    sameAs: [siteConfig.links.instagram, siteConfig.links.linkedin],
  };
}

export function productLd(variantId: 'A' | 'B', locale: Locale = 'en') {
  const v = (locale === 'fr' ? productFr : product).variants.find((x) => x.id === variantId)!;
  const path = localePath(locale, variantId === 'A' ? '/shop/core/' : '/shop/screen/');
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': absoluteUrl(`${path}#product`),
    name: v.name,
    description: v.blurb,
    sku: v.sku,
    brand: { '@type': 'Brand', name: SITE_NAME },
    image: [
      absoluteUrl(v.model === 'screen' ? siteConfig.plates.screen : siteConfig.plates.core),
      absoluteUrl(siteConfig.images.sill),
    ],
    material: 'PLA',
    countryOfOrigin: { '@type': 'Country', name: 'Canada' },
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(path),
      priceCurrency: siteConfig.commerce.currency,
      price: (v.priceCents / 100).toFixed(2),
      availability: v.waitlist || v.preorder
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock',
      seller: { '@id': `${SITE_URL}/#organization` },
    },
    isPartOf: { '@id': `${SITE_URL}/#product-group` },
  };
}

export function articleLd(guide: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  heroImage: string;
}, locale: Locale = 'en') {
  const path = localePath(locale, `/guide/${guide.slug}/`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: organizationLd(locale),
    publisher: organizationLd(locale),
    image: absoluteUrl(guide.heroImage),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: LOCALE_HTML[locale],
  };
}

/** Organization + Product + FAQPage JSON-LD for SEO and AI citation. */
export function buildJsonLd(locale: Locale = 'en') {
  const catalog = locale === 'fr' ? productFr : product;
  const description = locale === 'fr' ? DEFAULT_DESCRIPTION_FR : DEFAULT_DESCRIPTION;
  const homeUrl = absoluteUrl(localePath(locale, '/'));
  const fromCents = fromPriceCents();
  const fromPrice = (fromCents / 100).toFixed(2);

  const organization = organizationLd(locale);

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: [...SITE_NAME_ALIASES],
    description,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: ['en-CA', 'fr-CA'],
  };

  const products = catalog.variants.map((v) => ({
    '@type': 'Product',
    '@id': `${SITE_URL}/#product-${v.sku.toLowerCase()}`,
    name: v.name,
    description: v.blurb,
    sku: v.sku,
    brand: { '@type': 'Brand', name: SITE_NAME },
    image: [
      absoluteUrl(
        v.model === 'screen'
          ? siteConfig.plates.screen
          : siteConfig.plates.core,
      ),
      absoluteUrl(siteConfig.images.sill),
    ],
    material: 'PLA',
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Canada',
    },
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(localePath(locale, v.id === 'A' ? '/shop/core/' : '/shop/screen/')),
      priceCurrency: siteConfig.commerce.currency,
      price: (v.priceCents / 100).toFixed(2),
      availability: v.waitlist || v.preorder
        ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock',
      seller: { '@id': `${SITE_URL}/#organization` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: [
          { '@type': 'DefinedRegion', addressCountry: 'CA' },
          { '@type': 'DefinedRegion', addressCountry: 'US' },
        ],
      },
    },
  }));

  const faq = {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/#faq`,
    mainEntity: catalog.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: homeUrl,
        name: `${SITE_NAME} — ${locale === 'fr' ? 'Une plante qui demande de l’eau' : 'A plant that asks for water'}`,
        description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: OG_IMAGE.url,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
        inLanguage: LOCALE_HTML[locale],
      },
      {
        '@type': 'ProductGroup',
        '@id': `${SITE_URL}/#product-group`,
        name: product.name,
        description,
        brand: { '@type': 'Brand', name: SITE_NAME },
        productGroupID: product.sku,
        variesBy: ['https://schema.org/model'],
        hasVariant: products.map((p) => ({ '@id': p['@id'] })),
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: siteConfig.commerce.currency,
          lowPrice: fromPrice,
          highPrice: (Math.max(...product.variants.map((v) => v.priceCents)) / 100).toFixed(2),
          offerCount: product.variants.length,
        },
      },
      ...products,
      faq,
    ],
  };
}
