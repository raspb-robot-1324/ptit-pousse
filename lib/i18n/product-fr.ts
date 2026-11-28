import type { ProductCatalog } from '@/lib/product-data';

/** French catalog — same structure and prices as English. */
export const productFr: ProductCatalog = {
  name: "P'tit Pousse",
  subtitle: 'Pot modulaire, modules Ø 78 mm',
  sku: 'PP-A/B',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['Une plante qui', 'demande de'],
    emphasis: 'l’eau.',
    standfirst:
      'Un petit pot imprimé en 3D qui s’assemble module par module. Un écran rond accueille un compagnon discret qui remarque quand vous oubliez.',
    ctaPrimary: 'Voir le pot',
    ctaSecondary: 'Acheter un module',
    badge: 'Imprimé sur commande à Montréal · modules 78 mm',
    note: 'Faites défiler pour regarder de plus près',
    priceNote: 'à partir de 25 $ · imprimé à Montréal',
  },

  manifesto: {
    quote: 'La plupart des objets pour plantes vous demandent de *faire attention.* Celui-ci préfère vous *tenir compagnie.*',
    body: [
      'P’tit Pousse est né d’un petit problème ordinaire : une plante sur un bureau, et quelqu’un qui l’oublie un mardi. Pas un problème de données. Un problème de compagnie.',
      'Alors il n’y a pas d’appli, pas de sonde dans la terre, pas de compte. Il y a un pot que l’on peut démonter, et un petit visage sur le devant. Quand vous arrosez, vous appuyez sur un bouton. C’est toute la conversation.',
    ],
    aside: 'Conçu et imprimé à Montréal, Québec',
  },

  chapters: {
    intro: 'intro — le pot',
    context: '00 — pourquoi',
    anatomy: '01 — deux modules',
    architecture: '02 — le rail',
    features: '03 — les détails',
    companion: '04 — l’écran',
    incontext: '05 — à la maison',
    benefits: '06 — ce que ça veut dire',
    shop: '07 — les modules',
    faq: '08 — questions',
    final: '09 — une petite chose',
  },

  sections: {
    anatomy: {
      eyebrow: '01 — Deux modules',
      title: 'Une forme, *deux façons* de s’en servir.',
      intro:
        'Chaque module porte le même rail coulissant. Core et Screen s’accouplent côte à côte, ou restent seuls. Rien n’est collé, et rien n’est un cas particulier.',
    },
    architecture: {
      eyebrow: '02 — Le joint',
      title: 'Le rail, *c’est toute l’idée.*',
      intro:
        'Une languette d’un côté, une poche de l’autre. Deux pièces identiques se rencontrent, glissent, et s’arrêtent. Pas de support, pas d’adaptateur, pas d’outil.',
      foot: 'Un seul rail, imprimé de la même façon sur chaque module, depuis le premier prototype.',
    },
    features: {
      eyebrow: '03 — Dans les détails',
      title: 'Des choix discrets, *faits pour durer.*',
      intro:
        'Pas de capteur qui dérive, pas d’appli à mettre à jour, rien d’électrique dans la terre humide. Juste deux petits choix qui tiennent dans une vraie pièce.',
    },
    companion: {
      eyebrow: '04 — L’écran',
      title: 'Quelque chose sur le pot sait que c’est *mardi.*',
      intro:
        'L’écran rond porte un visage, pas un tableau de bord. Il réagit au bouton que vous pressez quand vous arrosez. Il ne sait pas qui vous êtes, et n’en a pas besoin.',
    },
    incontext: {
      eyebrow: '05 — À la maison',
      title: 'Il pose sur un rebord *comme une tasse.*',
      intro:
        'Soixante-dix-huit millimètres de côté. Assez petit pour un bureau, assez discret pour une table de chevet, et content d’être déplacé quand la lumière change.',
    },
    benefits: {
      eyebrow: '06 — Ce que ça veut dire',
      title: 'Fait pour être *démonté.*',
      intro: 'Quatre conséquences d’une seule décision : rendre chaque pièce un partenaire égal.',
    },
    shop: {
      eyebrow: '07 — Les modules',
      title: 'Commencez par un. *Ajoutez le reste plus tard.*',
      intro:
        'Les modules partent séparément parce que ce sont des pièces séparées. L’écran que vous précommandez aujourd’hui s’accouplera au Core que vous achetez maintenant.',
    },
    faq: {
      eyebrow: '08 — Questions',
      title: 'Avant d’*acheter.*',
      intro: 'Des réponses courtes sur les modules, l’arrosage, la livraison, et ce qui est — ou n’est pas — dans la boîte.',
    },
    final: {
      eyebrow: '09 — Une petite chose',
      title: 'Les belles choses *poussent lentement.*',
      intro:
        'Achetez un module, mettez-y une plante, et voyez comment ça va. Le reste peut attendre que vous sachiez où tombe la lumière.',
    },
  },

  specs: [
    { id: 'footprint', label: 'Emprise', value: '78 × 78 mm' },
    { id: 'height', label: 'Hauteur', value: '90 mm' },
    { id: 'wall', label: 'Paroi', value: '2.4 mm' },
    { id: 'reservoir', label: 'Réservoir', value: '204.7 ml' },
    { id: 'railTravel', label: 'Course du rail', value: '51.8 mm' },
    { id: 'railEngagement', label: 'Engagement du rail', value: '4.55 mm' },
    { id: 'joinClearance', label: 'Jeu d’assemblage', value: '0.5 mm' },
    { id: 'modulePitch', label: 'Pas des modules', value: '85.45 mm' },
    { id: 'massScreen', label: 'Masse, module écran', value: '132.9 g' },
    { id: 'printedIn', label: 'Impression', value: 'PLA, buse 0.4 mm' },
  ],

  modules: [
    {
      id: 'core',
      index: '01',
      label: 'Core',
      short: 'Le pot qui a tout commencé.',
      title: 'Un pot qui est aussi un connecteur',
      body: 'D’un côté une languette, de l’autre une poche. Deux modules s’assemblent parce que deux pièces identiques se rencontrent — pas de support caché, pas d’adaptateur à perdre.',
      detail: [
        { label: 'Taille', value: '78 × 78 × 90 mm' },
        { label: 'Eau', value: '204.7 ml dans la base' },
        { label: 'Assemblage', value: 'Glisse, sans outil' },
      ],
      placeholder: false,
    },
    {
      id: 'screen',
      index: '02',
      label: 'Screen',
      short: 'Là où vit le compagnon.',
      title: 'L’écran est aussi un pot',
      body: 'Le module à visage est un pot pleine taille avec une baie derrière la paroi avant. Il s’accouple sur le même rail que le Core, pour pouvoir bouger — ou être laissé de côté.',
      detail: [
        { label: 'Visage', value: 'Écran rond 32 mm' },
        { label: 'Alimentation', value: 'Rechargeable, ou 3 × AAA' },
        { label: 'Optionnel', value: 'Sans lui, le Core fonctionne' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Quelque chose sur le pot sait que c’est *mardi.*',
    body: 'L’écran rond porte un compagnon qui vit dans le pot. Ce n’est volontairement pas un tableau de bord : un visage, et une réaction à l’arrosage.',
    script: [
      { state: 'idle', line: 'Je regarde la lumière.' },
      { state: 'curious', line: 'Vous avez encore déplacé le pot.' },
      { state: 'thirsty', line: 'Quatorze jours depuis le dernier arrosage.' },
      { state: 'happy', line: 'Bien. C’est assez d’eau.' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Arrosage',
      title: 'Un minuteur, pas une sonde d’humidité',
      body: 'Une sonde ne connaît que la terre qu’elle touche. Ce pot compte les jours et vous demande : appuyez sur le bouton quand vous arrosez, et ça recommence. Rien à calibrer, rien dans la terre qui puisse corroder.',
      figure: { value: '1', unit: 'bouton', note: 'Appuyez quand vous arrosez', placeholder: false },
      model: 'core',
      focus: [0.428, 0.076, 0.228],
      explode: 0.055,
      placeholder: true,
    },
    {
      id: 'feature-2',
      label: 'Alimentation',
      title: 'Des piles changées en une minute',
      body: 'L’écran fonctionne sur une cellule rechargeable ou trois piles AAA ordinaires. Ouvrez l’arrière, glissez-les, fermez. Pas de câble qui traîne jusqu’au rebord de fenêtre.',
      figure: { value: '3 × AAA', unit: '', note: 'Ou rechargeable en USB-C', placeholder: false },
      model: 'screen',
      focus: [0.076, 0.09, 0.538],
      explode: 0.05,
      placeholder: true,
    },
  ],

  benefits: [
    {
      id: 'b1',
      title: 'Une forme, chaque pièce',
      body: 'Le rail est identique sur le Core et le Screen. Une pièce de rechange imprimée aujourd’hui s’adapte à un pot fait il y a un an.',
      placeholder: false,
    },
    {
      id: 'b2',
      title: 'Réparable par remplacement',
      body: 'La partie électrique est le Screen. S’il meurt, le Core non — il continue de tenir l’eau et la terre tout seul.',
      placeholder: false,
    },
    {
      id: 'b3',
      title: 'Droitier ou gaucher',
      body: 'Tournez un module de 180° et il s’assemble de l’autre côté. Core et Screen s’accouplent côte à côte sans quincaillerie supplémentaire.',
      placeholder: false,
    },
    {
      id: 'b4',
      title: 'Fait pour un rebord, pas un labo',
      body: 'Des parois solides de 2.4 mm et aucune électronique près de la terre. Rien à corroder, rien à calibrer.',
      placeholder: false,
    },
  ],

  variants: [
    {
      id: 'A',
      sku: 'PP-A',
      name: 'Modèle A — Core',
      blurb: 'Un module. Il tient la terre, l’eau, et s’assemble au suivant.',
      priceCents: 2500,
      includes: ['1 × module Core', 'Réservoir d’eau 204,7 ml'],
      placeholderPrice: false,
      model: 'core',
    },
    {
      id: 'B',
      sku: 'PP-B',
      name: 'Modèle B — Screen',
      blurb: 'Un pot avec une baie pour l’écran. C’est là que vit le compagnon. Disponible en précommande.',
      priceCents: 3500,
      includes: ['1 × module Screen', 'Fenêtre d’affichage ronde 32 mm', 'Rechargeable ou 3 × AAA'],
      placeholderPrice: false,
      model: 'screen',
      preorder: true,
    },
  ],

  faq: [
    {
      id: 'what',
      q: 'Qu’est-ce que P’tit Pousse ?',
      a: 'P’tit Pousse est un pot de plantes modulaire imprimé en 3D à Montréal. Core et Screen partagent le même rail coulissant : ils s’accouplent et se séparent sans support ni outil. Le Screen porte un petit visage compagnon qui remarque quand vous oubliez d’arroser.',
    },
    {
      id: 'spelling',
      q: 'Ça s’écrit Petit Pousse ou P’tit Pousse ?',
      a: 'La marque s’écrit P’tit Pousse — avec une apostrophe après le P (P’tit), pas Petit. Le site est ptit-pousse.com. C’est une marque de pots modulaires de Montréal, distincte des autres entreprises qui utilisent l’orthographe Petit Pousse.',
    },
    {
      id: 'modules',
      q: 'Ai-je besoin des deux modules ?',
      a: 'Non. Commencez par le Core — il tient terre et eau tout seul. Précommandez le Screen quand vous voulez le visage compagnon ; il s’accouplera sur le même rail à la livraison.',
    },
    {
      id: 'water',
      q: 'Comment fonctionne l’arrosage ?',
      a: 'Pas de sonde dans la terre, pas d’appli. Vous arrosez la plante, puis vous appuyez sur un bouton sur le Screen. Le compagnon compte les jours et redemande quand c’est le moment.',
    },
    {
      id: 'size',
      q: 'Quelle taille fait-il ?',
      a: 'Chaque module mesure 78 × 78 × 90 mm, avec un réservoir de 204,7 ml dans la base et des parois de 2,4 mm. Assez petit pour un bureau ou un rebord, assez solide pour bouger avec la lumière.',
    },
    {
      id: 'material',
      q: 'De quoi est-il fait ?',
      a: 'Imprimé sur commande en PLA avec une buse de 0,4 mm à Montréal. Aucune électronique dans la terre — le logement de piles du Screen reste au sec derrière la paroi avant.',
    },
    {
      id: 'preorder',
      q: 'Que veut dire la précommande du Screen ?',
      a: 'Vous réservez un module Screen maintenant au prix affiché. Nous imprimons et expédions quand la série est prête. Le Core est disponible et part selon son propre délai.',
    },
    {
      id: 'shipping',
      q: 'Où livrez-vous ?',
      a: 'Impression à Montréal. Le ramassage en ville est gratuit sur arrangement ; Postes Canada et la livraison suivie aux É.-U. sont disponibles au paiement. Les modules partent séparément parce que ce sont des pièces séparées.',
    },
    {
      id: 'app',
      q: 'Y a-t-il une application ?',
      a: 'Non. Pas de compte, pas de nuage, pas de capteur dans la terre. Toute la conversation, c’est un visage sur le pot et un bouton que vous pressez quand vous arrosez.',
    },
  ],

  shippingCopy:
    'Imprimé sur commande à Montréal. Les modules partent séparément parce que ce sont des pièces séparées — vous pouvez ajouter un Screen à un Core que vous avez déjà, sans rien remplacer.',

  marquee:
    'un rail, deux modules · 78 × 78 mm · 204.7 ml d’eau dans la base · s’accouple, se démonte · un petit visage qui remarque · imprimé à montréal · vendu par module · ',

  cta: {
    buyNow: 'Acheter',
    addToCart: 'Ajouter au panier',
    added: 'Ajouté',
    preorder: 'Précommander',
    buyModule: 'Acheter un module',
    stickyPrice: 'à partir de 25 $',
    sectionLead: 'Quand vous êtes prêt.',
    fromLabel: 'à partir de',
  },
};
