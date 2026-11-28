import { product, fromPriceCents } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/** Canonical production origin — matches the Vercel custom domain. */
export const SITE_URL = 'https://ptit-pousse.com';

export const SITE_NAME = "P'tit Pousse";

export const DEFAULT_DESCRIPTION =
  'P’tit Pousse is a modular 3D-printed planter made in Montréal. Core and Screen dock on one sliding dovetail rail. A small round screen keeps a quiet companion. No app, no soil sensor, no water near the electronics.';

export const OG_IMAGE = {
  url: `${SITE_URL}/images/ptit-pousse-modular-planter-windowsill.webp`,
  width: 1536,
  height: 936,
  alt: 'P’tit Pousse modular planter with a green plant on a sunlit windowsill',
} as const;

export const KEYWORDS = [
  'P’tit Pousse',
  'modular planter',
  '3D printed planter',
  'designer plant pot Montréal',
  'self watering reminder planter',
  'desk planter',
  'sliding dovetail planter',
  'companion plant pot',
  'no app smart planter',
  'Montréal design',
] as const;

export function absoluteUrl(path = '/'): string {
  if (path.startsWith('http')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/** Organization + Product + FAQPage JSON-LD for SEO and AI citation. */
export function buildJsonLd() {
  const fromCents = fromPriceCents();
  const fromPrice = (fromCents / 100).toFixed(2);

  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    email: siteConfig.links.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Montréal',
      addressRegion: 'QC',
      addressCountry: 'CA',
    },
    sameAs: [siteConfig.links.instagram, siteConfig.links.linkedin],
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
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
      url: `${SITE_URL}/#shop`,
      priceCurrency: siteConfig.commerce.currency,
      price: (v.priceCents / 100).toFixed(2),
      availability: v.preorder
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
        name: `${SITE_NAME} — A plant that asks for water`,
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
