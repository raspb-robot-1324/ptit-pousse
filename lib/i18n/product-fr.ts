import type { ProductCatalog } from '@/lib/product-data';
import { siteConfig } from '@/lib/site-config';

/** French catalog — same structure and prices as English. */
export const productFr: ProductCatalog = {
  name: "P'tit Pousse",
  subtitle: 'Pot modulaire · pods horizontaux',
  sku: 'CORE/SCREEN',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['Un peu d’eau.'],
    emphasis: 'Ça pousse.',
    standfirst:
      'Un pot à réserve d’eau fait à Montréal. Une mèche en coton amène l’eau aux racines.',
    ctaPrimary: 'Découvrir',
    ctaSecondary: 'Dès 19,99 $',
    badge: 'Éco-responsable · fait à Montréal · pot modulaire',
    note: 'Faites défiler pour regarder de plus près',
    priceNote: 'à partir de 19,99 $ · éco-responsable · Montréal',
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
        'Le Core est un pot à réserve d’eau. Le Screen y ajoute un visage animé. Utilisez-les seuls ou fixez-les côte à côte.',
    },
    architecture: {
      eyebrow: '02 — Les connecteurs',
      title: 'Côte à côte sur le *rebord.*',
      intro:
        'Dévissez la base, remplissez-la au robinet et revissez-la. Les attaches latérales relient les pots. Chacun garde sa réserve d’eau.',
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
      title: 'Un peu de *compagnie.*',
      intro:
        'Choisissez un visage animé, affichez la météo ou consultez l’heure. Dans l’appli, discutez gratuitement avec l’IA de votre Screen.',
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
      title: 'Choisissez *votre pot.*',
      intro:
        'Le Core est disponible dès maintenant. Inscrivez-vous à la liste d’attente du Screen pour connaître sa date de lancement.',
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
      body: 'Le Screen a son propre réservoir et une mèche en coton. Utilisez-le seul ou fixez-le à côté du Core.',
      detail: [
        { label: 'Visage', value: 'Écran rond 32 mm' },
        { label: 'Alimentation', value: 'Rechargeable · USB-C' },
        { label: 'Connexion', value: 'Bluetooth et Wi-Fi intégré' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Un peu de *compagnie.*',
    body: 'Choisissez un visage animé, affichez la météo ou consultez l’heure. Dans l’appli, discutez gratuitement avec l’IA de votre Screen.',
    script: [
      { state: 'idle', line: 'On est bien ici.' },
      { state: 'curious', line: 'Une place pour moi ?' },
      { state: 'sleepy', line: 'Encore cinq minutes…' },
      { state: 'happy', line: 'J’adore ce coin !' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Arrosage',
      title: 'L’eau monte par la mèche',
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
      blurb: 'Un réservoir à remplir, une mèche en coton et des attaches pour ajouter un autre pot.',
      priceCents: 1999,
      includes: ['1 × module Core', 'Réservoir d’eau à visser', 'Mèche en coton'],
      placeholderPrice: false,
      model: 'core',
    },
    {
      id: 'B',
      sku: 'SCREEN',
      name: 'Screen',
      blurb: 'Choisissez un visage animé, l’heure ou la météo. Discutez gratuitement avec l’IA dans l’appli.',
      priceCents: 3499,
      includes: ['1 × module Screen', 'Écran rond de 32 mm', 'Wi-Fi intégré et Bluetooth', 'Rechargeable USB-C'],
      placeholderPrice: false,
      model: 'screen',
      waitlist: true,
    },
    {
      id: 'C',
      sku: 'CUSTOM',
      name: 'Sur mesure',
      blurb: 'Un Core fait à la largeur de votre choix. Imprimé après votre commande.',
      priceCents: 2499,
      includes: ['1 × Core à votre taille', 'Réservoir d’eau à visser', 'Mèche en coton'],
      placeholderPrice: false,
      model: 'core',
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
      a: 'Non. Chaque pot fonctionne seul. Vous pourrez fixer un Screen à votre Core dès sa sortie.',
    },
    {
      id: 'screen-app',
      q: 'Comment connecter mon Screen à l’appli ?',
      a: 'L’appli communique avec le Screen par Bluetooth et par Wi-Fi. Le Screen intègre le Wi-Fi. Vous pouvez choisir un visage, afficher l’heure ou la météo et discuter gratuitement avec l’IA dans l’appli. L’arrosage par mèche fonctionne même sans connexion.',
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
      a: 'Fait à Montréal. Le ramassage en ville est gratuit — choisissez un créneau au paiement. Postes Canada et la livraison suivie aux É.-U. sont aussi disponibles. Chaque pot est expédié séparément.',
    },
  ],

  shippingCopy: 'Chaque pot est expédié séparément.',

  marquee:
    'pods horizontaux · base d’eau à visser · mèche en coton · éco-responsable · un visage discret sur l’écran · fait à montréal · vendu par module · ',

  cta: {
    buyNow: 'Acheter',
    addToCart: 'Ajouter au panier',
    added: 'Ajouté',
    preorder: 'Liste d’attente',
    buyModule: 'Voir les pots',
    stickyPrice: 'à partir de 19,99 $',
    sectionLead: 'Quand vous êtes prêt.',
    fromLabel: 'à partir de',
  },
};
