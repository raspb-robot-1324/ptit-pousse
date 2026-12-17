import type { Guide } from '@/lib/content/guides';

/** French text for each guide, keyed by slug. Slugs, dates and images come from guides.ts. */
export type GuideText = Pick<
  Guide,
  'title' | 'description' | 'eyebrow' | 'heroAlt' | 'intro' | 'sections' | 'faq' | 'cta'
>;

export const guidesFr: Record<string, GuideText> = {
  'watering-without-an-app': {
    title: 'Comment arroser avec une mèche',
    description:
      'Une mèche qui arrose par capillarité et une base d’eau à visser : la façon éco-responsable dont P’tit Pousse garde chaque pod indépendant.',
    eyebrow: 'Guide · Entretien',
    heroAlt: 'Pot modulaire P’tit Pousse avec une plante verte sur un rebord de fenêtre ensoleillé',
    intro: [
      'La plupart des produits « intelligents » pour plantes règlent l’oubli avec une application et un compte. Ça marche jusqu’au jour où vous coupez les alertes.',
      'Il y a une autre approche. Gardez un petit réservoir éco-responsable sous la plante et laissez une mèche en coton faire le travail, lentement.',
    ],
    sections: [
      {
        heading: 'Ce que fait la mèche',
        paragraphs: [
          'Une corde de coton passe dans les trous entre la base d’eau à visser et la terre, et fait monter l’eau par capillarité. Quand la base est vide, vous la remplissez au lavabo.',
          'Chaque pod garde sa propre eau : relier des pods côte à côte ne veut jamais dire partager l’irrigation.',
        ],
      },
      {
        heading: 'Ce que ça donne sur P’tit Pousse',
        paragraphs: [
          'Le module Core tient la terre dans le corps supérieur. Le compartiment du bas se dévisse pour le remplissage. Une mèche en coton passe dans les trous. Les pods s’assemblent à l’horizontale avec des connecteurs latéraux — jamais empilés, jamais reliés par l’eau.',
          'Le Screen, optionnel, est un pot complet qui ajoute un visage compagnon discret. Il s’arrose de la même façon : réservoir et mèche.',
        ],
        list: [
          'Matériaux éco-responsables',
          'Un réservoir à visser par pod',
          'Mèche en coton — eau indépendante, même quand les pods sont reliés',
          'Connecteurs latéraux seulement — chaque pod garde son eau',
        ],
      },
      {
        heading: 'Un rythme simple pour les plantes de bureau',
        paragraphs: [
          'Les petites plantes de bureau et de rebord veulent surtout un apport d’eau régulier. Remplissez la base, laissez la mèche travailler, et remplissez de nouveau quand le niveau baisse. Ajustez après deux ou trois cycles selon votre lumière et votre plante.',
          'Pas besoin de rien noter. La base vide est le rappel.',
        ],
      },
    ],
    faq: [
      {
        q: 'Les pods partagent-ils leur eau quand ils sont reliés ?',
        a: 'Non. Chaque pod a son propre réservoir à visser et sa mèche. Les connecteurs servent seulement à les tenir ensemble.',
      },
    ],
    cta: { label: 'Voir le module Core', href: '/shop/core/' },
  },
  'desk-plants-small-spaces': {
    title: 'Plantes de bureau pour petits espaces : ce qui rentre vraiment',
    description:
      'Comment choisir un pot pour un bureau ou un rebord de fenêtre quand l’espace est compté. Encombrement, lumière, et un pot modulaire qui s’aligne à l’horizontale.',
    eyebrow: 'Guide · Espace',
    heroAlt: 'Pots modulaires P’tit Pousse assemblés sur un bureau pâle, dans la lumière de fin d’après-midi',
    intro: [
      'Une plante de bureau échoue pour des raisons banales : le pot est trop large, la soucoupe tache le bois, ou la plante dépasse le seul coin ensoleillé que vous avez.',
      'Commencez par l’encombrement et la lumière. La personnalité peut venir une fois que l’objet rentre vraiment.',
    ],
    sections: [
      {
        heading: 'Mesurez la surface, pas l’allée du magasin',
        paragraphs: [
          'Gardez de la place pour un portable, une lampe ou un cahier. Un pot qui semble modeste en magasin peut envahir tout un bureau d’appartement.',
          'Les pods P’tit Pousse se joignent côte à côte. Un seul Core reste discret ; une courte rangée horizontale reste un objet de bureau, pas un jardin — et jamais une tour.',
        ],
      },
      {
        heading: 'La lumière avant les gadgets',
        paragraphs: [
          'Un rebord à l’est ou au sud, ou un bureau à moins d’un mètre d’une fenêtre lumineuse, convient à la plupart des plantes pour débutants.',
          'Si la lumière change avec les saisons, un pot modulaire que l’on détache et que l’on déplace est plus utile qu’une base lourde qui doit rester branchée.',
        ],
      },
      {
        heading: 'Arroser sans drame dans une chambre louée',
        paragraphs: [
          'Dévissez le compartiment du bas, remplissez-le au lavabo, revissez. La plante ne bouge pas. Gardez l’électronique loin des parties humides : un dégât d’eau reste une affaire de serviette, pas de chargeur.',
        ],
        list: [
          'Connecteurs horizontaux seulement — pas d’empilement',
          'Une base d’eau à visser par pod',
          'Irrigation par mèche en coton',
          'Le Screen, optionnel, s’accouple à côté du Core — laissez-le de côté pour un pot simple',
        ],
      },
      {
        heading: 'Où il se place bien',
        paragraphs: [
          'Rebords de fenêtre, étagères peu profondes, tables de chevet et comptoirs de cuisine qui reçoivent la lumière du matin. Évitez l’ombre profonde derrière un écran d’ordinateur, sauf si votre plante tolère vraiment peu de lumière.',
        ],
      },
    ],
    faq: [
      {
        q: 'Puis-je empiler les pods pour gagner de la place ?',
        a: 'Non. Les connecteurs sont horizontaux seulement. Alignez les pods côte à côte, ou gardez un seul Core.',
      },
      {
        q: 'Puis-je commencer avec un seul module ?',
        a: 'Oui. Achetez d’abord le Core ; inscrivez-vous à la liste d’attente du Screen et ajoutez-le plus tard. Ils partagent les mêmes connecteurs latéraux.',
      },
    ],
    cta: { label: 'Acheter le module Core', href: '/shop/core/' },
  },
  'modular-planter-vs-smart-pot': {
    title: 'Pot modulaire ou pot intelligent : ce qui change',
    description:
      'Comparez les pots intelligents reliés à une application avec un pot modulaire à réservoir vissé et à mèche, et son écran compagnon USB-C optionnel. Pas d’application, pas de compte.',
    eyebrow: 'Guide · Comparaison',
    heroAlt: 'Pots modulaires P’tit Pousse alignés sur une étagère à côté de livres',
    intro: [
      '« Pot intelligent » veut généralement dire une application, un compte et une base électronique permanente. Cette catégorie existe bel et bien — et ses points faibles aussi : de l’eau près des connecteurs, des comptes que l’on oublie et des notifications que l’on coupe.',
      'Un pot modulaire avec un compagnon optionnel pose une autre question : l’arrosage peut-il rester mécanique, et l’électronique rester facultative ?',
    ],
    sections: [
      {
        heading: 'Côte à côte',
        paragraphs: [
          'Servez-vous-en pour choisir, pas pour compter les points. Retenez le point faible avec lequel vous préférez vivre.',
        ],
        list: [
          'Pot intelligent : application et compte généralement requis · électronique souvent intégrée à la base',
          'P’tit Pousse : mèche + réservoir à visser · éco-responsable · sans application ni compte · Screen optionnel · le Core reste toujours un pot simple',
          'Les deux peuvent accueillir une plante ; un seul permet de commencer sans aucune électronique',
        ],
      },
      {
        heading: 'Réparation et durée de vie',
        paragraphs: [
          'Quand une base intelligente scellée meurt, tout l’objet devient souvent un déchet électronique. Sur P’tit Pousse, la partie électrique est le Screen. S’il s’arrête, le Core continue de tenir terre et eau. Un Screen de rechange fabriqué plus tard s’accouplera encore à côté, sur les mêmes connecteurs.',
        ],
      },
      {
        heading: 'Lequel choisir',
        paragraphs: [
          'Choisissez un système relié à une application si vous voulez des tableaux de bord et des graphiques pour plusieurs plantes, et si un compte ne vous dérange pas.',
          'Choisissez un pot compagnon modulaire si vous voulez un bel objet sur le bureau, un arrosage par capillarité que l’on remplit au lavabo, et aucune application entre vous et la plante.',
        ],
      },
      {
        heading: 'Le mécanisme, en bref',
        paragraphs: [
          'Chaque pod P’tit Pousse a un compartiment d’eau à visser et des trous pour la mèche en coton. Les pods se joignent à l’horizontale avec des connecteurs latéraux. PLA éco-responsable, fait à Montréal.',
        ],
      },
    ],
    faq: [
      {
        q: 'P’tit Pousse est-il un pot intelligent ?',
        a: 'Il peut accueillir un visage compagnon numérique, mais l’arrosage reste mécanique : réservoir à visser et mèche en coton. Le Core éco-responsable fonctionne toujours tout seul.',
      },
      {
        q: 'Puis-je utiliser seulement le pot ?',
        a: 'Oui. Le Core est un pot complet. Le Screen est optionnel.',
      },
    ],
    cta: { label: 'Découvrir les modules', href: '/#shop' },
  },
};
