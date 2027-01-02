import type { Metadata } from 'next';
import BuyCore from '@/components/order/BuyCore';
import Band, { Lines, Questions } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import PotViews from '@/components/order/PotViews';
import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata, breadcrumbLd, faqLd, graphLd, productLd } from '@/lib/seo';
import PageJsonLd from '@/components/seo/PageJsonLd';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Core, un pot auto-arrosant à 19,99 $', description: 'Un pot modulaire avec une réserve d’eau et une mèche en coton. De 30 à 40 jours d’eau pour une plante ordinaire. Fait à Montréal, livré au Canada et aux États-Unis.' }
    : { title: 'Core, a self-watering planter for $19.99', description: 'A modular planter with its own water reserve and a cotton wick. 30 to 40 days of water for an average plant. Made in Montréal, ships to Canada and the US.' };
  return buildPageMetadata({ ...copy, locale, path: '/shop/core/', image: 'core' });
}

export default function CorePage({ params }: Props) {
  const { locale } = params;
  const fr = locale === 'fr';
  const specs = fr
    ? [['Taille', '14,8 cm de large, 13,4 cm de profond et 12,7 cm de haut'], ['Ouverture', '11,7 cm'], ['Terre', 'Environ 6 cm de profond, un demi-litre'], ['Eau', 'Réserve sous la terre. De 30 à 40 jours par plein, pour une plante ordinaire'], ['Remplissage', 'Par le rebord, base vissée'], ['Arrosage', 'Mèche en coton'], ['Assemblage', 'Rails latéraux, côte à côte'], ['Matière', 'PLA éco-responsable'], ['Fabrication', 'Montréal, Québec']]
    : [['Size', '14.8 cm wide, 13.4 cm deep and 12.7 cm tall'], ['Opening', '11.7 cm across'], ['Soil', 'About 6 cm deep, half a litre'], ['Water', 'Reserve under the soil. 30 to 40 days per fill, for an average plant'], ['Filling', 'Through the rim, with the base on'], ['Watering', 'Cotton wick'], ['Joining', 'Side rails, side by side'], ['Material', 'Eco-friendly PLA'], ['Made in', 'Montréal, Québec']];
  const questions = fr
    ? [
        { q: 'Quelles plantes conviennent ?', a: 'De petites plantes aux racines peu profondes, comme un jeune pothos ou un pépéromia. La terre fait environ 6 cm de profond et l’ouverture, 11,7 cm.' },
        { q: 'Est-ce que le Core a besoin du Screen ?', a: 'Non. C’est un pot complet, sans électronique. Un Screen pourra se fixer à côté plus tard, sur les mêmes rails.' },
        { q: 'Peut-on empiler les pots ?', a: 'Non. Ils se relient seulement côte à côte, et chacun garde son eau.' },
        { q: 'Comment est-il expédié ?', a: 'Chaque pot est expédié séparément. Le ramassage à Montréal est gratuit et vous choisissez l’heure.' },
        { q: 'Puis-je le retourner ?', a: 'Oui, dans les 14 jours suivant la livraison ou le ramassage, si le pot n’a pas servi : ni terre, ni eau, ni plante. Vous payez le retour, ou vous le déposez gratuitement à Montréal. Nous remboursons le pot, mais pas la livraison initiale. S’il arrive brisé, défectueux ou si ce n’est pas le bon, envoyez-nous une photo par courriel dans les 14 jours : nous le remplaçons ou le remboursons sans frais, livraison comprise. Si un défaut apparaît plus tard, écrivez-nous et nous vous aiderons. Si vous retournez une partie d’un lot, nous remboursons ce que vous avez payé, moins le prix courant des pots gardés.' },
      ]
    : [
        { q: 'Which plants fit?', a: 'Small plants with shallow roots, like a young pothos or a peperomia. The soil is about 6 cm deep and the opening is 11.7 cm across.' },
        { q: 'Does Core need a Screen?', a: 'No. It is a complete pot with no electronics. A Screen can dock beside it later, on the same rails.' },
        { q: 'Can I stack them?', a: 'No. Pots join side by side only, and each keeps its own water.' },
        { q: 'How does it ship?', a: 'We ship each pot separately. Montréal pickup is free, and you choose the time.' },
        { q: 'Can I return it?', a: 'Yes, within 14 days of delivery or pickup, if the pot is unused: no soil, water or plant has been in it. You pay return shipping, or drop it off free in Montréal. We refund the pot, but not the original shipping. If it arrives broken, defective or wrong, email us a photo within 14 days and we replace or refund it for free, shipping included. If a defect shows up later, write to us and we will help. If you return part of a set, we refund what you paid minus the regular price of the pots you keep.' },
      ];
  return (
    <>
      <PageJsonLd data={graphLd(locale, productLd('A', locale), faqLd(questions), breadcrumbLd(locale, [['Core', '/shop/core/']]))} />
      <Band ground="sky" first className="p-product">
        <div className="p-buy">
          <h1 className="p-big">Core</h1>
          <p className="p-lede">{fr ? 'Un pot qui arrose une plante ordinaire pendant 30 à 40 jours, petit à petit.' : 'A pot that waters an average plant for 30 to 40 days, bit by bit.'}</p>
          <BuyCore />
          <p>{fr ? 'Ramassage gratuit à Montréal, ou livraison suivie au Canada et aux États-Unis. Les taxes, s’il y a lieu, s’affichent au paiement.' : 'Free pickup in Montréal, or tracked shipping to Canada and the US. Taxes, if any, show at checkout.'}</p>
        </div>
        <PotViews
          label={fr ? 'Vues du pot' : 'Views of the pot'}
          views={[
            { photo: 'cut-core-shadow', name: fr ? 'Devant' : 'Front', alt: fr ? 'Le Core avec une plante verte' : 'Core with a green plant' },
            { photo: 'cut-open', name: fr ? 'Base retirée' : 'Base off', alt: fr ? 'Le Core soulevé au-dessus de sa base, mèches visibles' : 'Core lifted off its base, showing the cotton wicks' },
            { photo: 'cut-top', name: fr ? 'Dessus' : 'Top', alt: fr ? 'Le Core vu du dessus, avec les trous du rebord' : 'Core from above, showing the holes in the rim' },
          ]}
        />
      </Band>

      <Band ground="cream" className="p-duo p-flip">
        <Photo name="rim" sizes="(min-width: 861px) 55vw, 100vw" alt={fr ? 'De l’eau versée dans un trou du rebord' : 'Water pouring into a hole in the rim'} />
        <div className="p-text">
          <Lines lines={fr ? ['Versez dans', 'le rebord'] : ['Pour it in', 'at the rim']} />
          <p>{fr ? 'L’eau descend dans la paroi et remplit l’espace sous la terre. La mèche en coton la remonte ensuite vers les racines.' : 'Water runs down inside the wall and fills the space under the soil. The cotton wick then draws it back up to the roots.'}</p>
          <p>{fr ? 'Gardez la base vissée. Si vous remplissez seulement la base, votre plante a beaucoup moins d’eau.' : 'Keep the base screwed on. Filling only the base gives your plant much less water.'}</p>
        </div>
      </Band>

      <Band ground="sun" className="p-specs">
        <div>
          <Lines lines={fr ? ['Dans', 'la boîte'] : ['In', 'the box']} />
          <ul className="p-box">{(fr ? ['Un pot Core', 'Une base à visser', 'Une mèche en coton'] : ['One Core pot', 'One screw-on base', 'One cotton wick']).map((t) => <li key={t}>{t}</li>)}</ul>
          <p>{fr ? 'La plante et la terre ne sont pas incluses.' : 'Plant and soil are not included.'}</p>
        </div>
        <dl>{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </Band>

      <Band ground="pink" className="p-faq">
        <Lines lines={fr ? ['Bon à', 'savoir'] : ['Good', 'to know']} />
        <Questions items={questions} />
      </Band>

      <Band ground="lilac" className="p-cross">
        <div>
          <Lines lines={fr ? ['Envie d’un', 'visage ?'] : ['Want one', 'with a face?']} />
          <p>{fr ? 'Le Screen est le même genre de pot, avec un petit écran rond.' : 'Screen is the same kind of pot, with a small round display.'}</p>
          <div className="o-actions"><a className="o-btn o-dark" href={localePath(locale, '/shop/screen/')}>{fr ? 'Découvrir le Screen' : 'Meet Screen'}</a><a className="o-link" href={localePath(locale, '/guide/watering-without-an-app/')}>{fr ? 'Arroser avec une mèche' : 'How the wick works'}</a></div>
        </div>
        <Photo name="cut-screen" sizes="(min-width: 861px) 36vw, 80vw" />
      </Band>
    </>
  );
}
