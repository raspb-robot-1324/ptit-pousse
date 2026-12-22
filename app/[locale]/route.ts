import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GTM_ID } from '@/lib/gtm';
import { homeFr } from '@/lib/content/home-fr';
import { localePath } from '@/lib/i18n/paths';
import { LOCALE_HTML, type Locale } from '@/lib/i18n/ui';
import { homeCopy, homeLd, languageUrls, shareImage, SITE_NAME } from '@/lib/seo';

/* The home page, in English at / and French at /fr/. It is plain HTML and three.js rather than React:
   content/home.html is the page, public/home its scripts and styles, lib/content/home-fr.ts its French.
   Built once per language, so search engines and AI crawlers get the full text without running anything. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => [{ locale: 'en' }, { locale: 'fr' }];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const text = (html: string) => html.replace(/<a [^>]*>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Text in attributes, which data-t does not reach. */
const ATTRS_FR: [string, string][] = [
  ['aria-label="Open cart"', 'aria-label="Ouvrir le panier"'],
  ['aria-label="Number of pots"', 'aria-label="Nombre de pots"'],
  ['aria-label="Arrange your pots"', 'aria-label="Disposez vos pots"'],
  ['aria-label="What the display shows"', 'aria-label="Ce que montre l’écran"'],
  ['aria-label="More"', 'aria-label="Plus"'],
  ['aria-label="Close cart"', 'aria-label="Fermer le panier"'],
];

export function GET(_req: Request, { params }: { params: { locale: string } }) {
  const locale: Locale = params.locale === 'fr' ? 'fr' : 'en';
  const fr = locale === 'fr';
  let html = readFileSync(join(process.cwd(), 'content/home.html'), 'utf8');

  const copy: Record<string, string> = {};
  html = html.replace(/(<(\w+)\b[^>]*\bdata-t="(\w+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (_all, open: string, _tag, key: string, inner: string, close: string) => {
    if (fr && !homeFr[key]) throw new Error(`content/home.html: "${key}" has no French in lib/content/home-fr.ts`);
    copy[key] = fr ? homeFr[key] : inner;
    return open + copy[key] + close;
  });
  if (fr) {
    for (const [en, french] of ATTRS_FR) {
      if (!html.includes(en)) throw new Error(`content/home.html no longer has ${en}`);
      html = html.replaceAll(en, french);
    }
  }

  const questions = Object.keys(copy).filter((k) => /^q\d+$/.test(k)).map((k) => ({ q: text(copy[k]), a: text(copy[k.replace('q', 'a')]) }));
  const { title, description } = homeCopy[locale];
  const urls = languageUrls('/');
  const url = fr ? urls['fr-CA'] : urls['en-CA'];
  const card = shareImage('home', locale);
  const meta = (attr: 'name' | 'property', k: string, v: string | number) => `<meta ${attr}="${k}" content="${esc(String(v))}">`;

  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${esc(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${url}">`,
    ...Object.entries(urls).map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1'),
    meta('name', 'theme-color', '#a4e34f'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', fr ? 'fr_CA' : 'en_CA'),
    meta('property', 'og:locale:alternate', fr ? 'en_CA' : 'fr_CA'),
    meta('property', 'og:image', card.url),
    meta('property', 'og:image:width', card.width),
    meta('property', 'og:image:height', card.height),
    meta('property', 'og:image:alt', title),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', card.url),
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" href="/icon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,400..900&family=Instrument+Sans:wght@400..700&display=block">',
    '<link rel="stylesheet" href="/home/style.css">',
    '<link rel="stylesheet" href="/home/look.css">',
    `<script type="application/ld+json">${JSON.stringify(homeLd(locale, questions)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');

  const tail = [
    `<script>addEventListener('load',function(){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.append(j)})(window,document,'script','dataLayer','${GTM_ID}')})</script>`,
    '<script defer src="/_vercel/insights/script.js"></script>',
    '<script defer src="/_vercel/speed-insights/script.js"></script>',
  ].join('\n');
  const noscript = `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`;

  const slots: Record<string, string> = {
    lang: LOCALE_HTML[locale], head, tail, noscript, base: fr ? '/fr' : '',
    other: `${localePath(fr ? 'en' : 'fr', '/')}" lang="${fr ? 'en' : 'fr'}" hreflang="${fr ? 'en-CA' : 'fr-CA'}" aria-label="${fr ? 'View the site in English' : 'Voir le site en français'}`,
    otherLabel: fr ? 'EN' : 'FR',
  };
  html = html.replace(/\{\{(\w+)\}\}/g, (_all, k: string) => {
    if (!(k in slots)) throw new Error(`content/home.html: unknown slot ${k}`);
    return slots[k];
  });
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
