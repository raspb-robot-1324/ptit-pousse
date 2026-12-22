import type { Metadata } from 'next';
import Band, { Lines } from '@/components/order/Band';
import Photo from '@/components/order/Photo';
import { ShopLink } from '@/components/order/OrderChrome';
import { localePath } from '@/lib/i18n/paths';
import { siteConfig } from '@/lib/site-config';
import type { Locale } from '@/lib/i18n/ui';
import { buildPageMetadata, breadcrumbLd, graphLd } from '@/lib/seo';
import PageJsonLd from '@/components/seo/PageJsonLd';

type Props = { params: { locale: Locale } };

export function generateMetadata({ params: { locale } }: Props): Metadata {
  const copy = locale === 'fr'
    ? { title: 'À propos, 11 élèves à Montréal', description: 'P’tit Pousse est une entreprise étudiante de 11 élèves, avec JA Québec. Nous concevons et fabriquons des pots auto-arrosants modulaires à Montréal.' }
    : { title: 'About us, 11 students in Montréal', description: 'P’tit Pousse is a student company of 11, run with JA Québec. We design and make modular self-watering planters in Montréal.' };
  return buildPageMetadata({ ...copy, locale, path: '/about/', image: 'about' });
}

export default function AboutPage({ params }: Props) {
  const fr = params.locale === 'fr';
  const { email, instagram, linkedin, climate } = siteConfig.links;
  return (
    <>
      <PageJsonLd data={graphLd(params.locale, breadcrumbLd(params.locale, [[fr ? 'À propos' : 'About', '/about/']]))} />
      <Band ground="lime" first className="p-about-hero">
        <Lines as="h1" lines={fr ? ['Tout part', 'd’une plante', 'oubliée'] : ['It started', 'with a plant', 'we forgot']} />
        <p className="p-lede">{fr ? 'Un bureau, une plante, et quelqu’un qui l’oublie un mardi. Nous avons fait un pot qui s’occupe de l’eau.' : 'One desk, one plant, and a person who forgot it on a Tuesday. So we made a pot that looks after the water.'}</p>
        <Photo name="cut-trio" sizes="(min-width: 861px) 60vw, 100vw" priority alt={fr ? 'Trois pots P’tit Pousse reliés : un cactus, une plante feuillue et des tulipes' : 'Three joined P’tit Pousse pots holding a cactus, a leafy plant and tulips'} />
      </Band>

      <Band ground="cream" className="p-duo">
        <Photo name="desk" sizes="(min-width: 861px) 55vw, 100vw" alt={fr ? 'Un pot Screen souriant sur un bureau orange' : 'A smiling Screen pot on an orange desk'} />
        <div className="p-text">
          <Lines lines={fr ? ['Un peu de', 'compagnie'] : ['A little', 'company']} />
          <p>{fr ? 'Chaque pot garde son eau dans une base à visser, et une mèche en coton la fait monter jusqu’aux racines. Un plein dure de 30 à 40 jours pour une plante ordinaire.' : 'Each pot keeps its water in a screw-on base, and a cotton wick draws it up to the roots. One fill lasts an average plant 30 to 40 days.'}</p>
          <p>{fr ? 'Les pots se relient côte à côte. Le Screen y ajoute un visage, et sa batterie reste au sec derrière la paroi avant.' : 'Pots join side by side. Screen adds a face, and its battery stays dry behind the front wall.'}</p>
        </div>
      </Band>

      <Band ground="pink" className="p-name">
        <h2>
          <span className="p-right">P’tit</span>
          <s>{fr ? 'Petit' : 'Petit'}</s>
        </h2>
        <p>{fr ? <>Il y a une apostrophe après le P. Les moteurs de recherche proposent souvent « Petit Pousse », mais ces entreprises, ce n’est pas nous. Notre adresse est <b>ptit-pousse.com</b>.</> : <>There is an apostrophe after the P. Search engines often suggest “Petit Pousse”, but those businesses are not us. You will find us at <b>ptit-pousse.com</b>.</>}</p>
      </Band>

      <Band ground="sun" className="p-duo p-flip p-team">
        <Photo name="family" sizes="(min-width: 861px) 55vw, 100vw" alt={fr ? 'Quatre pots reliés avec un cactus, une plante feuillue, des tulipes et une sansevière' : 'Four joined pots with a cactus, a leafy plant, tulips and a snake plant'} />
        <div className="p-text">
          <Lines lines={fr ? ['Fait par', '11 élèves'] : ['Made by', '11 students']} />
          <p>{fr ? 'P’tit Pousse est notre entreprise étudiante, avec JA Québec. Nous avons fait nos 14 premières ventes au Marché des fêtes.' : 'P’tit Pousse is our student company, run with JA Québec. We made our first 14 sales at its holiday market, the Marché des fêtes.'}</p>
          <p>{fr ? 'Chaque pot est conçu et fabriqué à Montréal, en PLA éco-responsable. Il est fait pour durer sur un rebord de fenêtre.' : 'Every pot is designed and made in Montréal from eco-friendly PLA. It is built to last on a windowsill.'}</p>
          <p>{fr ? 'Les rails sont notre langue commune : un pot fait l’an prochain devrait encore se fixer à celui d’aujourd’hui.' : 'The rails are our shared language. A pot made next year should still dock beside one made today.'}</p>
        </div>
      </Band>

      <Band ground="sky" className="p-climate">
        <p className="p-one" aria-hidden="true">1{fr ? ' ' : ''}%</p>
        <div className="p-text">
          <Lines lines={fr ? ['pour retirer', 'du carbone'] : ['goes to', 'carbon removal']} />
          <p>{fr ? 'Nous sommes membres de Stripe Climate. 1 % de nos revenus finance l’élimination permanente du carbone.' : 'We are a Stripe Climate member. 1% of our revenue funds permanent carbon removal.'}</p>
          <a className="o-link" href={climate} target="_blank" rel="noreferrer">{fr ? 'Voir notre engagement' : 'See our commitment'}</a>
        </div>
      </Band>

      <Band ground="lilac" className="p-close">
        <Lines lines={fr ? ['Écrivez-nous'] : ['Say hello']} />
        <div className="p-cols">
          <p>{fr ? 'Une question sur les pots, la liste d’attente du Screen ou le ramassage à Montréal ?' : 'Questions about the pots, the Screen waitlist or Montréal pickup?'}<br /><a className="o-link o-email" href={`mailto:${email}`}>{email}</a></p>
          <p>{fr ? 'Suivez la fabrication sur ' : 'Follow the build on '}<a className="o-link" href={instagram} target="_blank" rel="noreferrer">Instagram</a>{fr ? ' et ' : ' and '}<a className="o-link" href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a>.</p>
          <p>{fr ? 'Les images de ce site sont des rendus 3D du vrai modèle. Les photos et les avis de clients viendront quand nous en aurons.' : 'The pictures on this site are 3D renders of the real model. Customer photos and reviews will come when we have them.'}</p>
        </div>
        <div className="o-actions"><ShopLink className="o-btn o-dark">{fr ? 'Voir les pots' : 'See the pots'}</ShopLink><a className="o-link" href={localePath(params.locale, '/guide/')}>{fr ? 'Lire les guides' : 'Read the guides'}</a></div>
      </Band>
    </>
  );
}
