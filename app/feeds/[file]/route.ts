import { product } from '@/lib/product-data';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { absoluteUrl, SITE_NAME } from '@/lib/seo';
import { siteConfig } from '@/lib/site-config';

/* Product list for Google Merchant Center: /feeds/google-en.xml and /feeds/google-fr.xml, for shoppers in Canada.
   Only pots that can be bought today are in it, without the custom size, which has no single size to list. Screen joins once `waitlist` is removed in lib/product-data.ts,
   and will need its own words below. The prices are the ones checkout charges. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => [{ file: 'google-en.xml' }, { file: 'google-fr.xml' }];

const COPY: Record<string, Record<Locale, { title: string; description: string; type: string }>> = {
  A: {
    en: {
      title: `${SITE_NAME} Core Modular Self-Watering Planter, 14.8 cm, Made in Montréal`,
      description: 'A modular self-watering planter with a screw-on water base and a cotton wick. One fill lasts an average plant 30 to 40 days. Fill it through a hole in the rim, or unscrew the base and fill it at the sink. Side rails join several pots, and each keeps its own water. 14.8 cm wide, 13.4 cm deep and 12.7 cm tall, with an 11.7 cm opening and about 6 cm of soil. It suits small plants with shallow roots, like a young pothos or a peperomia. Made in Montréal from PLA. Includes one pot, one base and one cotton wick. Plant and soil are not included.',
      type: 'Plant pots > Self-watering pots',
    },
    fr: {
      title: `${SITE_NAME} Core, pot auto-arrosant modulaire, 14,8 cm, fait à Montréal`,
      description: 'Un pot auto-arrosant modulaire avec une base d’eau à visser et une mèche en coton. Un plein dure de 30 à 40 jours pour une plante ordinaire. Remplissez-le par un trou du rebord, ou dévissez la base et remplissez-la au robinet. Des rails latéraux relient plusieurs pots, et chacun garde son eau. 14,8 cm de large, 13,4 cm de profond et 12,7 cm de haut, avec une ouverture de 11,7 cm et environ 6 cm de terre. Il convient aux petites plantes à racines peu profondes, comme un jeune pothos ou un pépéromia. Fait à Montréal en PLA. Comprend un pot, une base et une mèche en coton. Plante et terre non incluses.',
      type: 'Pots à plantes > Pots auto-arrosants',
    },
  },
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cad = (cents: number) => `${(cents / 100).toFixed(2)} CAD`;

export function GET(_req: Request, { params }: { params: { file: string } }) {
  const locale: Locale = params.file === 'google-fr.xml' ? 'fr' : 'en';
  const canada = siteConfig.commerce.shipping.find((s) => s.id === 'ca')!;
  const items = product.variants.filter((v) => !v.waitlist && v.id !== 'C').map((v) => {
    const copy = COPY[v.id]?.[locale];
    if (!copy) throw new Error(`No Google listing words for ${v.name}`);
    const tags: [string, string][] = [
      ['id', v.sku],
      ['title', copy.title],
      ['description', copy.description],
      ['link', absoluteUrl(localePath(locale, '/shop/core/'))],
      ['image_link', absoluteUrl('/photos/google/core.jpg')],
      ['additional_image_link', absoluteUrl('/photos/google/core-open.jpg')],
      ['additional_image_link', absoluteUrl('/photos/google/core-top.jpg')],
      ['availability', 'in_stock'],
      ['price', cad(v.priceCents)],
      ['condition', 'new'],
      ['brand', SITE_NAME],
      ['identifier_exists', 'no'],
      ['product_type', copy.type],
      ['material', 'PLA'],
      ['product_width', '14.8 cm'],
      ['product_length', '13.4 cm'],
      ['product_height', '12.7 cm'],
    ];
    const lines = tags.map(([k, x]) => `<g:${k}>${esc(x)}</g:${k}>`);
    lines.push(`<g:shipping><g:country>CA</g:country><g:service>${locale === 'fr' ? 'Postes Canada' : 'Canada Post'}</g:service><g:price>${cad(canada.priceCents)}</g:price></g:shipping>`);
    return `<item>\n${lines.join('\n')}\n</item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n<title>${esc(SITE_NAME)}</title>\n<link>${absoluteUrl(localePath(locale, '/'))}</link>\n<description>${locale === 'fr' ? 'Pots auto-arrosants modulaires faits à Montréal' : 'Modular self-watering planters made in Montréal'}</description>\n${items.join('\n')}\n</channel>\n</rss>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
