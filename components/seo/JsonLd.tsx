import { buildJsonLd } from '@/lib/seo';
import type { Locale } from '@/lib/i18n/ui';

/** Server-rendered JSON-LD so crawlers and AI agents see product facts without JS. */
export default function JsonLd({ locale }: { locale: Locale }) {
  const data = buildJsonLd(locale);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
