import type { ProductCatalog } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/** French catalog — same structure and prices as English. */
export const productFr: ProductCatalog = {
  name: "P'tit Pousse",
  subtitle: 'Pot modulaire · pods horizontaux',
  sku: 'CORE/SCREEN',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['Une plante qui', 'demande de'],
    emphasis: 'l’eau.',
    standfirst:
      'Un pot modulaire éco-responsable : les pods s’assemblent côte à côte, chacun avec sa base à visser et une mèche en coton.',
    ctaPrimary: 'Voir le pot',
    ctaSecondary: 'Acheter un module',
    badge: 'Éco-responsable · fait à Montréal · pot modulaire',
    note: 'Faites défiler pour regarder de plus près',
    priceNote: 'à partir de 20 $ · éco-responsable · Montréal',
  },

  manifesto: {
    quote: 'La plupart des objets pour plantes vous demandent de *faire attention.* Celui-ci préfère vous *tenir compagnie.*',
    body: [
      'P’tit Pousse est né d’un petit problème ordinaire : une plante sur un bureau, et quelqu’un qui l’oublie un mardi. Pas un problème de données. Un problème de compagnie.',
      'Chaque pod garde son eau dans une base à visser ; une corde de coton fait office de mèche. Les pods s’assemblent côte à côte sur des connecteurs éco-responsables — faits pour durer sur un rebord, pas pour finir au rebut.',
    ],
    aside: 'Conçu à Montréal, Québec · éco-responsable',
  },

  chapters: {
    intro: 'intro — le pot',
    context: '00 — pourquoi',
    anatomy: '01 — deux modules',
    architecture: '02 — les connecteurs',
    features: '03 — les détails',
    companion: '04 — l’écran',
    incontext: '05 — à la maison',
    benefits: '06 — ce que ça veut dire',
    shop: '05 — les modules',
    faq: '06 — questions',
    final: '07 — une petite chose',
  },

  sections: {
    anatomy: {
      eyebrow: '01 — Deux modules',
      title: 'Une famille, *deux rôles.*',
      intro:
        'Le Core tient terre et eau tout seul. Le Screen ajoute le visage compagnon sur les mêmes connecteurs horizontaux. Chacun tient seul ; ensemble, ils se posent côte à côte.',
    },
    architecture: {
      eyebrow: '02 — Les connecteurs',
      title: 'Côte à côte sur le *rebord.*',
      intro:
        'En continuité avec le Core ouvert : l’eau finit de remplir le réservoir, puis le pot se revisse. Les barres sur les faces du pot sont le dock horizontal — chacun garde son eau et sa mèche.',
      foot: 'Ouvert depuis 01 → remplir → revisser · barres latérales · mèche.',
    },
    features: {
      eyebrow: '03 — Dans les détails',
      title: 'Des choix discrets, *faits pour durer.*',
      intro:
        'Rien d’électrique dans la terre humide — juste de l’eau par capillarité et une base éco-responsable à remplir au lavabo. Faites défiler pour dévisser, voir la corde de coton, et remplir.',
    },
    companion: {
      eyebrow: '04 — L’écran',
      title: 'Quelque chose sur le pot sait que c’est *mardi.*',
      intro:
        'L’écran rond porte un visage, pas un tableau de bord. Il tient compagnie — sans bouton, sans compte, sans synchronisation.',
    },
    incontext: {
      eyebrow: '05 — À la maison',
      title: 'Il pose sur un rebord *comme une tasse.*',
      intro:
        'Les pods s’alignent sur un bureau ou un rebord. Assez petits pour suivre la lumière ; assez ouverts pour remplir l’eau en dévissant la base, sans noyer la plante.',
    },
    benefits: {
      eyebrow: '06 — Ce que ça veut dire',
      title: 'Fait pour être *démonté.*',
      intro: 'Quatre conséquences d’une seule décision : laisser l’eau, la terre et l’électronique à leur juste place.',
    },
    shop: {
      eyebrow: '05 — Les modules',
      title: 'Commencez par un. *Ajoutez le reste plus tard.*',
      intro:
        'Les modules partent séparément parce que ce sont des pièces séparées. L’écran que vous précommandez aujourd’hui s’accouplera à côté du Core que vous achetez maintenant.',
    },
    faq: {
      eyebrow: '06 — Questions',
      title: 'Avant d’*acheter.*',
      intro: 'Des réponses courtes sur les modules, l’arrosage, la livraison, et ce qui est — ou n’est pas — dans la boîte.',
    },
    final: {
      eyebrow: '07 — Une petite chose',
      title: 'Les belles choses *poussent lentement.*',
      intro:
        'Achetez un module, mettez-y une plante, et voyez comment ça va. Le reste peut attendre que vous sachiez où tombe la lumière.',
    },
  },

  specs: [
    { id: 'layout', label: 'Disposition', value: 'Pods horizontaux seulement' },
    { id: 'join', label: 'Assemblage', value: 'Connecteurs latéraux' },
    { id: 'reservoir', label: 'Réservoir', value: 'Compartiment inférieur à visser' },
    { id: 'irrigation', label: 'Irrigation', value: 'Mèche en coton par pod' },
    { id: 'sharedWater', label: 'Eau partagée', value: 'Aucune entre pods' },
    { id: 'stacking', label: 'Empilement', value: 'Aucun — horizontal seulement' },
    { id: 'printedIn', label: 'Matière', value: 'PLA éco-responsable' },
    { id: 'prototype', label: 'Prototype', value: 'B7 · B8 (Screen)', placeholder: true },
  ],

  modules: [
    {
      id: 'core',
      index: '01',
      label: 'Core',
      short: 'Le pot qui a tout commencé.',
      title: 'La terre en haut, l’eau en bas',
      body: 'Le corps supérieur tient la plante. Le compartiment inférieur se visse pour le remplissage — au lavabo, sans vider la terre. Une corde de coton dans les trous fait remonter l’eau. Les connecteurs sur les côtés joignent le pod suivant à l’horizontale.',
      detail: [
        { label: 'Eau', value: 'Réservoir à visser' },
        { label: 'Alimentation', value: 'Mèche en coton dans les trous' },
        { label: 'Assemblage', value: 'Connecteurs horizontaux' },
      ],
      placeholder: false,
    },
    {
      id: 'screen',
      index: '02',
      label: 'Screen',
      short: 'Là où vit le compagnon.',
      title: 'L’écran est aussi un pot',
      body: 'Le module à visage est un pot pleine taille avec une baie pour l’écran rond. Il s’accouple sur les mêmes connecteurs horizontaux que le Core — à côté, jamais dessus — ou reste de côté.',
      detail: [
        { label: 'Visage', value: 'Écran rond 32 mm' },
        { label: 'Alimentation', value: 'Rechargeable · USB-C' },
        { label: 'Optionnel', value: 'Sans lui, le Core fonctionne' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Quelque chose sur le pot sait que c’est *mardi.*',
    body: 'L’écran rond porte un compagnon qui vit dans le pot. Ce n’est volontairement pas un tableau de bord : un visage discret — pas de bouton, pas de notifications, pas de compte.',
    script: [
      { state: 'idle', line: 'Je regarde la lumière.' },
      { state: 'curious', line: 'Vous avez encore déplacé le pot.' },
      { state: 'thirsty', line: 'La terre est tranquille aujourd’hui.' },
      { state: 'happy', line: 'Bien. La mèche fait son travail.' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Arrosage',
      title: 'Une mèche, pas une sonde d’humidité',
      body: 'Chaque pod garde son eau dans une base à visser. Une corde de coton dans les trous remonte l’humidité par capillarité. Rien de partagé entre pods, rien d’électrique dans la terre, rien à calibrer.',
      figure: { value: '1', unit: 'mèche', note: 'Corde de coton par pod', placeholder: false },
      model: 'core',
      focus: [0.428, 0.076, 0.228],
      explode: 0.055,
      placeholder: false,
    },
    {
      id: 'feature-2',
      label: 'Remplissage',
      title: 'Dévissez la base, remplissez, revissez',
      body: 'Le compartiment du bas se détache pour remplir au lavabo sans sortir la plante. Une fois plein, revissez-le sous le corps supérieur — le même joint à chaque fois.',
      figure: { value: '2', unit: 'pièces', note: 'Pot supérieur + réservoir à visser', placeholder: false },
      model: 'core',
      focus: [0.076, 0.09, 0.538],
      explode: 0.05,
      placeholder: false,
    },
  ],

  benefits: [
    {
      id: 'b1',
      title: 'Eau indépendante',
      body: 'Chaque pod a son réservoir et sa mèche. Les lier sur le côté ne signifie jamais partager l’irrigation — un voisin assoiffé ne vide pas les autres.',
      placeholder: false,
    },
    {
      id: 'b2',
      title: 'Réparable par remplacement',
      body: 'La partie électrique est le Screen. S’il meurt, le Core non — il continue de tenir terre et eau tout seul.',
      placeholder: false,
    },
    {
      id: 'b3',
      title: 'Horizontal seulement',
      body: 'Les connecteurs sont pour des rangées côte à côte. Pas d’empilement vertical — la ligne reste stable sur un rebord ou un bureau.',
      placeholder: false,
    },
    {
      id: 'b4',
      title: 'Fait pour un rebord, pas un labo',
      body: 'De l’eau par capillarité éco-responsable et une base à visser que l’on remplit au lavabo — fait pour un rebord, pas pour un labo.',
      placeholder: false,
    },
  ],

  variants: [
    {
      id: 'A',
      sku: 'CORE',
      name: 'Core',
      blurb: 'Un pod. Terre en haut, eau à visser en bas, mèche en coton, connecteurs latéraux.',
      priceCents: 2000,
      includes: ['1 × module Core', 'Réservoir d’eau à visser', 'Mèche en coton'],
      placeholderPrice: false,
      model: 'core',
    },
    {
      id: 'B',
      sku: 'SCREEN',
      name: 'Screen',
      blurb: 'Un pot avec une baie pour l’écran. C’est là que vit le compagnon. Inscrivez-vous à la liste d’attente pour le lancement.',
      priceCents: 3500,
      includes: ['1 × module Screen', 'Fenêtre d’affichage ronde 32 mm', 'Rechargeable USB-C'],
      placeholderPrice: false,
      model: 'screen',
      waitlist: true,
    },
  ],

  faq: [
    {
      id: 'what',
      q: 'Qu’est-ce que P’tit Pousse ?',
      a: 'P’tit Pousse est un pot de plantes modulaire éco-responsable de Montréal. Les pods s’assemblent côte à côte sur des connecteurs latéraux. Chacun a un compartiment d’eau à visser et une mèche en coton — eau indépendante, disposition horizontale seulement.',
    },
    {
      id: 'environment',
      q: 'En quoi est-ce éco-responsable ?',
      a: 'Chaque module est en PLA éco-responsable, fait à Montréal — conçu pour durer sur un rebord, pas pour finir en plastique à usage unique. Nous sommes aussi membre Stripe Climate : 1 % de nos revenus va à l’élimination permanente du carbone, pour que chaque achat aide les technologies de nouvelle génération à croître.',
      linkHref: siteConfig.links.climate,
      linkLabel: 'Voir notre engagement Stripe Climate',
    },
    {
      id: 'spelling',
      q: 'Ça s’écrit Petit Pousse ou P’tit Pousse ?',
      a: 'La marque s’écrit P’tit Pousse — avec une apostrophe après le P (P’tit), pas Petit. Le site est ptit-pousse.com. C’est une marque de pots modulaires de Montréal, distincte des autres entreprises qui utilisent l’orthographe Petit Pousse.',
    },
    {
      id: 'modules',
      q: 'Ai-je besoin des deux modules ?',
      a: 'Non. Commencez par le Core — il tient terre et eau tout seul. Inscrivez-vous à la liste d’attente du Screen pour le visage compagnon ; il s’accouplera à côté du Core sur les mêmes connecteurs à la livraison.',
    },
    {
      id: 'water',
      q: 'Comment fonctionne l’arrosage ?',
      a: 'Dévissez le compartiment du bas, remplissez-le d’eau, revissez. Une corde de coton dans les trous remonte l’eau dans la terre. Chaque pod est indépendant — pas d’irrigation partagée.',
    },
    {
      id: 'size',
      q: 'Comment s’assemble-t-il ?',
      a: 'Les pods s’assemblent à l’horizontale avec des connecteurs latéraux. La base d’eau se visse sous le corps supérieur pour le remplissage. Pas d’empilement vertical. Les dimensions exactes se précisent encore.',
    },
    {
      id: 'material',
      q: 'De quoi est-il fait ?',
      a: 'PLA éco-responsable, fait à Montréal. Aucune électronique dans la terre — la batterie USB-C du Screen reste au sec derrière la paroi avant. Nous versons aussi 1 % de nos revenus à l’élimination du carbone en tant que membre Stripe Climate.',
    },
    {
      id: 'preorder',
      q: 'Comment obtenir un Screen ?',
      a: 'Le Screen est sur une liste d’attente pour le lancement — laissez vos coordonnées et nous écrirons quand il sera prêt. Le Core est disponible et peut être livré ou ramassé à Montréal séparément.',
    },
    {
      id: 'shipping',
      q: 'Où livrez-vous ?',
      a: 'Fait à Montréal. Le ramassage en ville est gratuit — choisissez un créneau au paiement. Postes Canada et la livraison suivie aux É.-U. sont aussi disponibles. Les modules partent séparément parce que ce sont des pièces séparées.',
    },
  ],

  shippingCopy:
    'Modules éco-responsables, faits à Montréal. Ils partent séparément parce que ce sont des pièces séparées — vous pouvez ajouter un Screen à un Core que vous avez déjà, sans rien remplacer.',

  marquee:
    'pods horizontaux · base d’eau à visser · mèche en coton · éco-responsable · un visage discret sur l’écran · fait à montréal · vendu par module · ',

  cta: {
    buyNow: 'Acheter',
    addToCart: 'Ajouter au panier',
    added: 'Ajouté',
    preorder: 'Liste d’attente',
    buyModule: 'Acheter un module',
    stickyPrice: 'à partir de 20 $',
    sectionLead: 'Quand vous êtes prêt.',
    fromLabel: 'à partir de',
  },
};
