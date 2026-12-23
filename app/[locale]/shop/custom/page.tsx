import type { Metadata } from 'next';
import BuyCustom from '@/components/order/BuyCustom';
import Band, { Lines, Questions } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata, breadcrumbLd, faqLd, graphLd, productLd } from '@/lib/seo';
import PageJsonLd from '@/components/seo/PageJsonLd';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const copy = locale === 'fr'
    ? { title: 'Pot auto-arrosant sur mesure dès 24,99 $', description: 'Choisissez la largeur de votre pot auto-arrosant, de 10 à 22 cm. De 24,99 $ à 29,99 $ selon la taille. Imprimé à Montréal après votre commande.' }
    : { title: 'Custom size self-watering planter from $24.99', description: 'Choose the width of your self-watering planter, from 10 to 22 cm. $24.99 to $29.99, depending on the size. Printed in Montréal after you order.' };
  return buildPageMetadata({ ...copy, locale, path: '/shop/custom/', image: 'core' });
}

export default function CustomPage({ params: { locale } }: Props) {
  const fr = locale === 'fr';
  const questions = fr
    ? [
        { q: 'Quelles tailles sont possibles ?', a: 'De 10 à 22 cm de large, par pas de 0,5 cm. Au-delà, le pot n’entre plus bien dans notre imprimante. La hauteur, l’ouverture et la réserve d’eau suivent la largeur.' },
        { q: 'Combien coûte-t-il ?', a: 'De 24,99 $ pour 10 cm à 29,99 $ pour 22 cm. Le prix suit la largeur, car un plus grand pot demande plus de matière.' },
        { q: 'Quand sera-t-il prêt ?', a: 'Nous l’imprimons après votre commande. Comptez 5 jours avant le ramassage ou l’envoi. Pour le ramassage à Montréal, seules les dates possibles s’affichent.' },
        { q: 'Combien de temps dure un plein ?', a: 'Cela dépend de la taille du pot et de la plante. Les 30 à 40 jours annoncés valent pour un Core ordinaire. Vérifiez le niveau d’eau plus souvent au début.' },
        { q: 'Se fixe-t-il à mes autres pots ?', a: 'Non. Les rails sont conçus pour la taille ordinaire. Un pot sur mesure s’utilise seul.' },
        { q: 'Que contient la boîte ?', a: 'Un pot, sa base à visser et la mèche en coton. La plante et la terre ne sont pas incluses.' },
      ]
    : [
        { q: 'Which sizes can I get?', a: 'From 10 to 22 cm wide, in steps of 0.5 cm. Bigger than that, the pot no longer fits well in our printer. The height, opening and water base follow the width.' },
        { q: 'How much does it cost?', a: 'From $24.99 at 10 cm to $29.99 at 22 cm. The price follows the width, because a bigger pot takes more material.' },
        { q: 'When will it be ready?', a: 'We print it after you order. Allow 5 days before pickup or shipping. For Montréal pickup, you only see dates that work.' },
        { q: 'How long does one fill last?', a: 'It depends on the size of the pot and the plant. Our 30 to 40 days is for a standard Core. Check the water more often at first.' },
        { q: 'Does it join my other pots?', a: 'No. The side rails are made for the standard size. A custom pot stands on its own.' },
        { q: 'What is in the box?', a: 'One pot, its screw-on base and the cotton wick. Plant and soil are not included.' },
      ];
  return (
    <>
      <PageJsonLd data={graphLd(locale, productLd('C', locale), faqLd(questions), breadcrumbLd(locale, [['Core', '/shop/core/'], [fr ? 'Sur mesure' : 'Custom', '/shop/custom/']]))} />
      <Band ground="sky" first className="p-product p-custom">
        <BuyCustom />
      </Band>

      <Band ground="cream" className="p-duo p-flip">
        <Photo name="kitchen" sizes="(min-width: 861px) 55vw, 100vw" alt={fr ? 'Des pots P’tit Pousse dans une cuisine' : 'P’tit Pousse pots in a kitchen'} />
        <div className="p-text">
          <Lines lines={fr ? ['Quelle', 'taille ?'] : ['Which', 'size?']} />
          <p>{fr ? 'Mesurez le haut du pot où vit votre plante. Choisissez une ouverture de 2 à 3 cm de plus, pour laisser de la place aux racines.' : 'Measure across the top of the pot your plant lives in now. Pick an opening 2 to 3 cm wider, so the roots have room.'}</p>
          <p>{fr ? 'Mesurez aussi l’endroit où il ira : la largeur est celle du pot au complet, d’un côté à l’autre.' : 'Then measure the spot it will sit in. The width is the whole pot, side to side.'}</p>
        </div>
      </Band>

      <Band ground="pink" className="p-faq">
        <Lines lines={fr ? ['Bon à', 'savoir'] : ['Good', 'to know']} />
        <Questions items={questions} />
      </Band>
    </>
  );
}
