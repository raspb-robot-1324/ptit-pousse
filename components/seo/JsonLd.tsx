import { buildJsonLd } from '@/lib/seo';

/** Server-rendered JSON-LD so crawlers and AI agents see product facts without JS. */
export default function JsonLd() {
  const data = buildJsonLd();
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
