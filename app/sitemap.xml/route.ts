import { v2Guides } from '@/lib/content/v2-guides';
import { languageUrls, LAST_UPDATED } from '@/lib/seo';

/* A plain route, not app/sitemap.ts: Next cannot build that one from a folder with an apostrophe in its name. */
export const dynamic = 'force-static';

const PATHS = ['/', '/shop/core/', '/shop/custom/', '/shop/screen/', '/about/', '/guide/', ...v2Guides('en').map((g) => `/guide/${g.slug}/`), '/press/', '/waitlist/', '/returns/', '/privacy/'];

/** Every public page in both languages, each pointing to the other. */
export function GET() {
  const urls = PATHS.flatMap((path) => {
    const languages = languageUrls(path);
    const links = Object.entries(languages).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('');
    return [languages['en-CA'], languages['fr-CA']].map((loc) => `<url><loc>${loc}</loc><lastmod>${LAST_UPDATED}</lastmod>${links}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
