import type { Metadata } from 'next';
import Band, { Lines } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import { readingMinutes, v2Guides } from '@/lib/content/v2-guides';
import { v2Path } from '@/lib/order-pages';
import type { Locale } from '@/lib/i18n/ui';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params }: Props): Metadata {
  return { title: 'Guides', description: params.locale === 'fr' ? 'Arroser avec une mèche, choisir une plante de bureau et comparer les pots.' : 'Watering with a wick, choosing a desk plant and comparing pots.' };
}

export default function GuidesPage({ params }: Props) {
  const { locale } = params;
  const fr = locale === 'fr';
  return (
    <Band ground="cream" first className="p-guides">
      <Lines as="h1" lines={fr ? ['Des guides', 'sans jargon'] : ['Short guides', 'for plant people']} />
      <ul>
        {v2Guides(locale).map((g, i) => (
          <li key={g.slug} className={`o-${g.ground}`}>
            <a href={v2Path(locale, `/guide/${g.slug}/`)}>
              <Photo name={g.photo} sizes={i ? '(min-width: 861px) 45vw, 92vw' : '(min-width: 861px) 60vw, 92vw'} priority={!i} />
              <div>
                <h2>{g.title}</h2>
                <p>{g.description}</p>
                <p className="p-min">{readingMinutes(g)} min</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </Band>
  );
}
