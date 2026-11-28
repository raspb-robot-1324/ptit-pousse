/**
 * Every string a visitor reads lives here (English). French lives in
 * lib/i18n/product-fr.ts and is selected through LocaleProvider.
 * Real CAD dimensions are safe to print; anything with `placeholder: true` is not.
 * `*word*` marks an italic accent when the copy is rendered.
 */
export interface Spec {
  id: string;
  label: string;
  value: string;
  placeholder?: boolean;
}

export interface FeatureSection {
  id: string;
  label: string;
  title: string;
  body: string;
  figure: { value: string; unit: string; note: string; placeholder: boolean };
  model: 'core' | 'tower' | 'screen';
  focus: [number, number, number];
  explode: number;
  placeholder: boolean;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  blurb: string;
  priceCents: number;
  includes: readonly string[];
  placeholderPrice: boolean;
  model: 'core' | 'tower' | 'screen';
  /** Available to reserve now; ships when the run is ready. */
  preorder?: boolean;
}

export interface ProductCatalog {
  name: string;
  subtitle: string;
  sku: string;
  hero: {
    eyebrow: string;
    lines: readonly string[];
    emphasis: string;
    standfirst: string;
    ctaPrimary: string;
    ctaSecondary: string;
    badge: string;
    note: string;
    priceNote: string;
  };
  manifesto: {
    quote: string;
    body: readonly string[];
    aside: string;
  };
  chapters: {
    intro: string;
    context: string;
    anatomy: string;
    architecture: string;
    features: string;
    companion: string;
    incontext: string;
    benefits: string;
    shop: string;
    faq: string;
    final: string;
  };
  sections: {
    anatomy: { eyebrow: string; title: string; intro: string };
    architecture: { eyebrow: string; title: string; intro: string; foot: string };
    features: { eyebrow: string; title: string; intro: string };
    companion: { eyebrow: string; title: string; intro: string };
    incontext: { eyebrow: string; title: string; intro: string };
    benefits: { eyebrow: string; title: string; intro: string };
    shop: { eyebrow: string; title: string; intro: string };
    faq: { eyebrow: string; title: string; intro: string };
    final: { eyebrow: string; title: string; intro: string };
  };
  specs: readonly Spec[];
  modules: readonly {
    id: string;
    index: string;
    label: string;
    short: string;
    title: string;
    body: string;
    detail: readonly { label: string; value: string }[];
    placeholder: boolean;
  }[];
  companion: {
    title: string;
    body: string;
    script: readonly { state: string; line: string }[];
    placeholder: boolean;
  };
  features: readonly FeatureSection[];
  benefits: readonly { id: string; title: string; body: string; placeholder: boolean }[];
  variants: readonly ProductVariant[];
  faq: readonly FaqItem[];
  shippingCopy: string;
  marquee: string;
  cta: {
    buyNow: string;
    addToCart: string;
    added: string;
    preorder: string;
    buyModule: string;
    stickyPrice: string;
    sectionLead: string;
    fromLabel: string;
  };
}

export const product: ProductCatalog = {
  name: "P'tit Pousse",
  subtitle: 'Modular planter, Ø 78 mm modules',
  sku: 'PP-A/B',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['A plant that', 'asks for'],
    emphasis: 'water.',
    standfirst:
      'A small, 3D-printed pot that docks to itself, one module at a time. A round screen keeps a quiet companion who notices when you forget.',
    ctaPrimary: 'Meet the pot',
    ctaSecondary: 'Buy a module',
    badge: 'Printed to order in Montréal · 78 mm modules',
    note: 'Scroll to look closer',
    priceNote: 'from $25 · printed in Montréal',
  },

  manifesto: {
    quote: 'Most things made for plants ask you to *pay attention.* This one would rather keep you *company.*',
    body: [
      'P’tit Pousse began with a small, ordinary problem: a plant on a desk, and a person who forgot it on a Tuesday. Not a data problem. A company problem.',
      'So there is no app, no soil probe, no account. There is a pot you can take apart, and a little face that lives on the front of it. When you water the plant, you press a button. That is the whole conversation.',
    ],
    aside: 'Designed and printed in Montréal, Québec',
  },

  chapters: {
    intro: 'intro — the pot',
    context: '00 — why it exists',
    anatomy: '01 — two modules',
    architecture: '02 — the rail',
    features: '03 — the details',
    companion: '04 — the screen',
    incontext: '05 — at home',
    benefits: '06 — what it means',
    shop: '07 — the modules',
    faq: '08 — questions',
    final: '09 — one small thing',
  },

  sections: {
    anatomy: {
      eyebrow: '01 — Two modules',
      title: 'One shape, *two ways* to use it.',
      intro:
        'Every module carries the same sliding rail. Core and Screen dock side by side, or each stands alone. Nothing is glued, and nothing is a special case.',
    },
    architecture: {
      eyebrow: '02 — The joint',
      title: 'The rail is *the whole idea.*',
      intro:
        'A tongue on one face, a pocket on the other. Two identical parts meet, slide, and stop. No bracket, no adapter, no tool.',
      foot: 'One rail, printed the same way on every module, since the first prototype.',
    },
    features: {
      eyebrow: '03 — In the details',
      title: 'Quiet decisions, *made to last.*',
      intro:
        'No sensor to drift, no app to update, nothing electric in wet soil. Just two small choices that hold up in a real room.',
    },
    companion: {
      eyebrow: '04 — The screen',
      title: 'Something on the pot knows it is *Tuesday.*',
      intro:
        'The round screen holds one face, not a dashboard. It reacts to a button you press when you water. It does not know who you are, and it does not need to.',
    },
    incontext: {
      eyebrow: '05 — At home',
      title: 'It sits on a sill *the way a cup does.*',
      intro:
        'Seventy-eight millimetres square. Small enough for a desk, quiet enough for a bedside table, and happy to be moved when the light changes.',
    },
    benefits: {
      eyebrow: '06 — What it means',
      title: 'Built to be *taken apart.*',
      intro: 'Four consequences of one decision: make every part an equal partner.',
    },
    shop: {
      eyebrow: '07 — The modules',
      title: 'Start with one. *Add the rest later.*',
      intro:
        'Modules ship separately because they are separate parts. A Screen you pre-order today will dock to the Core you buy now.',
    },
    faq: {
      eyebrow: '08 — Questions',
      title: 'Before you *buy.*',
      intro: 'Short answers about modules, watering, shipping, and what is — and is not — in the box.',
    },
    final: {
      eyebrow: '09 — One small thing',
      title: 'Good things *grow slowly.*',
      intro:
        'Buy one module, put a plant in it, and see how it goes. The rest can wait until you know where the light falls.',
    },
  },

  /** Real CAD dimensions — safe to print. */
  specs: [
    { id: 'footprint', label: 'Footprint', value: '78 × 78 mm' },
    { id: 'height', label: 'Height', value: '90 mm' },
    { id: 'wall', label: 'Wall', value: '2.4 mm' },
    { id: 'reservoir', label: 'Reservoir', value: '204.7 ml' },
    { id: 'railTravel', label: 'Rail travel', value: '51.8 mm' },
    { id: 'railEngagement', label: 'Rail engagement', value: '4.55 mm' },
    { id: 'joinClearance', label: 'Join clearance', value: '0.5 mm' },
    { id: 'modulePitch', label: 'Module pitch', value: '85.45 mm' },
    { id: 'massScreen', label: 'Mass, screen module', value: '132.9 g' },
    { id: 'printedIn', label: 'Printed in', value: 'PLA, 0.4 mm nozzle' },
  ] as Spec[],

  /** The two modules, shown in the interactive explorer. */
  modules: [
    {
      id: 'core',
      index: '01',
      label: 'Core',
      short: 'The pot that started it.',
      title: 'A pot that is also a connector',
      body: 'On one face a tongue, on the other a pocket. Two modules join because two identical parts meet — there is no bracket hiding inside and no adapter to lose.',
      detail: [
        { label: 'Size', value: '78 × 78 × 90 mm' },
        { label: 'Water', value: '204.7 ml kept in the base' },
        { label: 'Joins', value: 'Slides on, no tools' },
      ],
      placeholder: false,
    },
    {
      id: 'screen',
      index: '02',
      label: 'Screen',
      short: 'Where the companion lives.',
      title: 'The screen is a pot too',
      body: 'The face module is a full-size pot with a bay behind the front wall. It docks on the same rail as the Core, so it can move, or be left out entirely.',
      detail: [
        { label: 'Face', value: '32 mm round screen' },
        { label: 'Power', value: 'Rechargeable, or 3 × AAA' },
        { label: 'Optional', value: 'Leave it out, the Core still works' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Something on the pot knows it is *Tuesday.*',
    body: 'The round screen holds a companion that lives in the pot. It is intentionally not a dashboard: one face, and a reaction to whether you have watered.',
    script: [
      { state: 'idle', line: 'Watching the light.' },
      { state: 'curious', line: 'You moved the pot again.' },
      { state: 'thirsty', line: 'Fourteen days since the last one.' },
      { state: 'happy', line: 'Good. That is enough water.' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Watering',
      title: 'A timer, not a moisture probe',
      body: 'A probe only knows about the soil touching it. This pot counts the days and asks you: press the button when you water, and it starts again. Nothing to calibrate, and nothing in the soil to corrode.',
      figure: { value: '1', unit: 'button', note: 'Press it when you water', placeholder: false },
      model: 'core',
      focus: [0.428, 0.076, 0.228],
      explode: 0.055,
      placeholder: true,
    },
    {
      id: 'feature-2',
      label: 'Power',
      title: 'Batteries you change in a minute',
      body: 'The screen runs on a rechargeable cell or three ordinary AAA batteries. Open the back, drop them in, close it. No cable trailing to the windowsill.',
      figure: { value: '3 × AAA', unit: '', note: 'Or rechargeable over USB-C', placeholder: false },
      model: 'screen',
      focus: [0.076, 0.09, 0.538],
      explode: 0.05,
      placeholder: true,
    },
  ] as FeatureSection[],

  benefits: [
    {
      id: 'b1',
      title: 'One shape, every part',
      body: 'The rail is identical on Core and Screen. A spare printed today fits a pot made a year ago.',
      placeholder: false,
    },
    {
      id: 'b2',
      title: 'Repairable by replacement',
      body: 'The electrical part is the Screen. If it dies, the Core does not — it keeps holding water and soil on its own.',
      placeholder: false,
    },
    {
      id: 'b3',
      title: 'Left or right handed',
      body: 'Turn a module 180° and it joins the other way. Core and Screen dock side by side with no extra hardware.',
      placeholder: false,
    },
    {
      id: 'b4',
      title: 'Made for a windowsill, not a lab',
      body: 'Sturdy 2.4 mm walls and no electronics anywhere near the soil. Nothing to corrode, nothing to calibrate.',
      placeholder: false,
    },
  ],

  variants: [
    {
      id: 'A',
      sku: 'PP-A',
      name: 'Model A — Core',
      blurb: 'One module. Holds soil, holds water, joins to the next one.',
      priceCents: 2500,
      includes: ['1 × Core module', '204.7 ml water reservoir'],
      placeholderPrice: false,
      model: 'core' as const,
    },
    {
      id: 'B',
      sku: 'PP-B',
      name: 'Model B — Screen',
      blurb: 'A pot with a bay for the display. This is where the companion lives. Available now as a pre-order.',
      priceCents: 3500,
      includes: ['1 × Screen module', '32 mm round display window', 'Rechargeable or 3 × AAA'],
      placeholderPrice: false,
      model: 'screen' as const,
      preorder: true,
    },
  ],

  faq: [
    {
      id: 'what',
      q: 'What is P’tit Pousse?',
      a: 'P’tit Pousse is a modular 3D-printed planter from Montréal. Core and Screen share the same sliding rail, so they dock and come apart without brackets or tools. The Screen holds a small companion face that notices when you forget to water.',
    },
    {
      id: 'spelling',
      q: 'Is it spelled Petit Pousse or P’tit Pousse?',
      a: 'The brand is P’tit Pousse — with an apostrophe after the P (P’tit), not Petit. The site is ptit-pousse.com. It is a Montréal modular planter brand and is not the same as other businesses that use the spelling Petit Pousse.',
    },
    {
      id: 'modules',
      q: 'Do I need both modules?',
      a: 'No. Start with the Core — it holds soil and water on its own. Pre-order the Screen when you want the companion face; it docks on the same rail when it ships.',
    },
    {
      id: 'water',
      q: 'How does watering work?',
      a: 'There is no soil probe and no app. You water the plant, then press one button on the Screen. The companion counts the days from there and asks again when it is time.',
    },
    {
      id: 'size',
      q: 'How big is it?',
      a: 'Each module is 78 × 78 × 90 mm, with a 204.7 ml reservoir in the base and 2.4 mm walls. Small enough for a desk or sill, sturdy enough to move when the light changes.',
    },
    {
      id: 'material',
      q: 'What is it made of?',
      a: 'Printed to order in PLA on a 0.4 mm nozzle in Montréal. No electronics sit in the soil — the Screen’s battery bay stays dry behind the front wall.',
    },
    {
      id: 'preorder',
      q: 'What does Screen pre-order mean?',
      a: 'You reserve a Screen module now at the listed price. We print and ship when the run is ready. The Core is in stock and ships on its own schedule.',
    },
    {
      id: 'shipping',
      q: 'Where do you ship?',
      a: 'Printed in Montréal. Pickup in the city is free by arrangement; tracked Canada Post and US shipping are available at checkout. Modules ship separately because they are separate parts.',
    },
    {
      id: 'app',
      q: 'Is there an app?',
      a: 'No. No account, no cloud, no sensor in the soil. The whole conversation is a face on the pot and a button you press when you water.',
    },
  ],

  shippingCopy:
    'Printed to order in Montréal. Modules ship separately because they are separate parts — you can add a Screen to a Core you already own without replacing anything.',

  marquee:
    'one rail, two modules · 78 × 78 mm · 204.7 ml of water in the base · docks, comes apart · a small face that notices · printed in montréal · sold by the module · ',

  cta: {
    buyNow: 'Buy now',
    addToCart: 'Add to cart',
    added: 'Added',
    preorder: 'Pre-order',
    buyModule: 'Buy a module',
    stickyPrice: 'from $25',
    sectionLead: 'Ready when you are.',
    fromLabel: 'from',
  },
};

export const productFacts = {
  totalModules: product.modules.length,
  featureCount: product.features.length,
  variantCount: product.variants.length,
} as const;

/** Cheapest listed variant (including pre-order). */
export function fromPriceCents(catalog: ProductCatalog = product): number {
  const prices = catalog.variants.filter((v) => !v.placeholderPrice).map((v) => v.priceCents);
  return prices.length ? Math.min(...prices) : 0;
}
