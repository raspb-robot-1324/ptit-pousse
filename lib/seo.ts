import type { Metadata } from 'next';
import { product, fromPriceCents } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/i18n/ui';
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

export function organizationLd() {
  return {
    '@type': ['Organization', 'Brand'],
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [...SITE_NAME_ALIASES],
    legalName: "P'tit Pousse",
    slogan: 'Fill the base. Let it grow.',
    description: DEFAULT_DESCRIPTION,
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

export function productLd(variantId: 'A' | 'B') {
  const v = product.variants.find((x) => x.id === variantId)!;
  const path = variantId === 'A' ? '/shop/core/' : '/shop/screen/';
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
      availability: v.waitlist
        ? 'https://schema.org/OutOfStock'
        : v.preorder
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
}) {
  const path = `/guide/${guide.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: organizationLd(),
    publisher: organizationLd(),
    image: absoluteUrl(guide.heroImage),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: 'en-CA',
  };
}

/** Organization + Product + FAQPage JSON-LD for SEO and AI citation. */
export function buildJsonLd() {
  const fromCents = fromPriceCents();
  const fromPrice = (fromCents / 100).toFixed(2);

  const organization = organizationLd();

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: [...SITE_NAME_ALIASES],
    description: DEFAULT_DESCRIPTION,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: ['en-CA', 'fr-CA'],
  };

  const products = product.variants.map((v) => ({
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
      url: absoluteUrl(v.id === 'A' ? '/shop/core/' : '/shop/screen/'),
      priceCurrency: siteConfig.commerce.currency,
      price: (v.priceCents / 100).toFixed(2),
      availability: v.waitlist
        ? 'https://schema.org/OutOfStock'
        : v.preorder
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
    mainEntity: product.faq.map((item) => ({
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
        url: SITE_URL,
        name: `${SITE_NAME} — Fill the base. Let it grow`,
        description: DEFAULT_DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: OG_IMAGE.url,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
        },
        inLanguage: 'en-CA',
      },
      {
        '@type': 'ProductGroup',
        '@id': `${SITE_URL}/#product-group`,
        name: product.name,
        description: DEFAULT_DESCRIPTION,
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
