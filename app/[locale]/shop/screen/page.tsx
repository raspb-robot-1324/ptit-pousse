import type { Metadata } from 'next';
import Band, { Lines, Questions } from '@/components/order/Band';
import Faces from '@/components/order/Faces';
import Photo from '@/components/order/Photo';
import PotViews from '@/components/order/PotViews';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata, breadcrumbLd, faqLd, graphLd, productLd } from '@/lib/seo';
import PageJsonLd from '@/components/seo/PageJsonLd';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Screen, le pot auto-arrosant avec un visage', description: 'Un pot à mèche avec un écran rond : visages animés, heure, météo et IA gratuite dans l’appli. Liste d’attente ouverte.' }
    : { title: 'Screen, the self-watering planter with a face', description: 'A wick planter with a round display for animated faces, time, weather and free AI chat in the app. Waitlist open.' };
  return buildPageMetadata({ ...copy, locale, path: '/shop/screen/', image: 'screen' });
}

export default function ScreenPage({ params }: Props) {
  const { locale } = params;
  const fr = locale === 'fr';
  const specs = fr
    ? [['Taille', '14,8 cm de large, 13,3 cm de profond et 12,7 cm de haut'], ['Écran', 'Rond, 32 mm'], ['Connexion', 'Bluetooth et Wi-Fi intégré'], ['Batterie', 'Rechargeable par USB-C'], ['Eau', 'De 30 à 40 jours par plein, pour une plante ordinaire'], ['Assemblage', 'Mêmes rails que le Core'], ['Fabrication', 'Montréal, Québec']]
    : [['Size', '14.8 cm wide, 13.3 cm deep and 12.7 cm tall'], ['Display', 'Round, 32 mm'], ['Connection', 'Bluetooth and built-in Wi-Fi'], ['Battery', 'Recharges by USB-C'], ['Water', '30 to 40 days per fill, for an average plant'], ['Joining', 'Same rails as Core'], ['Made in', 'Montréal, Québec']];
  const wait = localePath(locale, '/waitlist/');
  const questions = fr
    ? [
        { q: 'Faut-il l’appli pour arroser ?', a: 'Non. L’arrosage se fait par la mèche. L’appli sert aux visages, à l’heure, à la météo et à l’IA.' },
        { q: 'Fonctionne-t-il avec mon Core ?', a: 'Oui. Il se fixe à côté, sur les mêmes rails.' },
        { q: 'Et si l’écran brise ?', a: 'Le pot garde quand même la terre et l’eau, et la mèche continue d’arroser.' },
      ]
    : [
        { q: 'Do I need the app to water it?', a: 'No. The wick does the watering. The app is for faces, time, weather and AI chat.' },
        { q: 'Does it work with my Core?', a: 'Yes. It docks beside it on the same rails.' },
        { q: 'What if the display breaks?', a: 'The pot still holds soil and water, and the wick keeps watering.' },
      ];
  return (
    <>
      <PageJsonLd data={graphLd(locale, productLd('B', locale), faqLd(questions), breadcrumbLd(locale, [['Screen', '/shop/screen/']]))} />
      <Band ground="pink" first className="p-product">
        <div className="p-buy">
          <h1 className="p-big">Screen</h1>
          <p className="p-lede">{fr ? 'Le pot qui vous rend votre sourire. Il arrose aussi votre plante.' : 'The pot that smiles back. It waters your plant, too.'}</p>
          <p className="p-price">{fr ? '34,99 $' : '$34.99'} <small>CAD</small></p>
          <a className="o-btn o-dark p-wide" href={wait}>{fr ? 'Rejoindre la liste d’attente' : 'Join the waitlist'}</a>
          <p>{fr ? 'Le Screen n’est pas encore en vente. L’inscription est gratuite et nous vous écrirons au lancement.' : 'Screen is not for sale yet. Joining is free, and we will write to you at launch.'}</p>
        </div>
        <PotViews
          label={fr ? 'Vues du pot' : 'Views of the pot'}
          views={[
            { photo: 'cut-screen-shadow', name: fr ? 'Devant' : 'Front', alt: fr ? 'Le Screen, un pot avec un visage souriant' : 'Screen, a pot with a smiling round display' },
            { photo: 'cut-duo', name: fr ? 'Avec un Core' : 'With a Core', alt: fr ? 'Un Screen relié à un Core' : 'A Screen joined to a Core' },
          ]}
        />
      </Band>

      <Band ground="sun" className="p-faces">
        <Lines lines={fr ? ['Choisissez', 'son humeur'] : ['Pick', 'a face']} />
        <p className="p-lede">{fr ? 'Un visage animé, l’heure ou la météo. Vous le changez dans l’appli.' : 'Show an animated face, the time or the weather. You change it in the app.'}</p>
        <Faces fr={fr} />
      </Band>

      <Band ground="lilac" className="p-duo">
        <Photo name="bedside" sizes="(min-width: 861px) 55vw, 100vw" alt={fr ? 'Un Screen endormi près d’une lampe, le soir' : 'A sleepy Screen beside a lamp in the evening'} />
        <div className="p-text">
          <Lines lines={fr ? ['Un peu de', 'jasette'] : ['Good', 'company']} />
          <p>{fr ? 'Discutez gratuitement avec l’IA du Screen dans l’appli. Elle se connecte au pot par Bluetooth et par Wi-Fi.' : 'Chat with Screen’s AI for free in the app. It connects to the pot over Bluetooth and Wi-Fi.'}</p>
          <p>{fr ? 'Hors ligne, la mèche en coton continue d’arroser. La batterie reste au sec derrière la paroi avant.' : 'When you are offline, the cotton wick keeps watering. The battery stays dry behind the front wall.'}</p>
        </div>
      </Band>

      <Band ground="cream" className="p-specs">
        <div>
          <Lines lines={fr ? ['Les', 'détails'] : ['The', 'details']} />
          <p>{fr ? 'Le Screen a sa propre base d’eau et sa propre mèche. Utilisez-le seul ou à côté d’un Core.' : 'Screen has its own water base and its own wick. Use it alone or beside a Core.'}</p>
        </div>
        <dl>{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </Band>

      <Band ground="sky" className="p-faq">
        <Lines lines={fr ? ['Bon à', 'savoir'] : ['Good', 'to know']} />
        <Questions items={questions} />
      </Band>

      <Band ground="lime" className="p-cross">
        <div>
          <Lines lines={fr ? ['Le Core', 'est prêt'] : ['Core is', 'ready now']} />
          <p>{fr ? 'Commencez avec un pot simple à 19,99 $. Le Screen pourra s’y ajouter plus tard.' : 'Start with the plain pot for $19.99. Screen can join it later.'}</p>
          <div className="o-actions"><a className="o-btn o-dark" href={localePath(locale, '/shop/core/')}>{fr ? 'Découvrir le Core' : 'Meet Core'}</a><a className="o-link" href={localePath(locale, '/guide/modular-planter-vs-smart-pot/')}>{fr ? 'Comparer avec un pot intelligent' : 'Compare with smart pots'}</a></div>
        </div>
        <Photo name="cut-lush" sizes="(min-width: 861px) 36vw, 80vw" />
      </Band>
    </>
  );
}
