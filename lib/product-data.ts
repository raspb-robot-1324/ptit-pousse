/**
 * Every string a visitor reads lives here (English). French lives in
 * lib/i18n/product-fr.ts and is selected through LocaleProvider.
 * Real CAD dimensions are safe to print; anything with `placeholder: true` is not.
 * `*word*` marks an italic accent when the copy is rendered.
 */
import { siteConfig } from '@/lib/site-config';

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
  /** Optional outbound link rendered after the answer (e.g. Stripe Climate). */
  linkHref?: string;
  linkLabel?: string;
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
  /** @deprecated use waitlist — kept for older copy paths */
  preorder?: boolean;
  /** Not sold via Stripe; joins the launch waitlist instead. */
  waitlist?: boolean;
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
  subtitle: 'Modular planter · horizontal pods',
  sku: 'CORE/SCREEN',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['A plant that', 'asks for'],
    emphasis: 'water.',
    standfirst:
      'An eco-friendly modular planter: pods join side by side, each with its own screw-on water base and cotton wick.',
    ctaPrimary: 'Meet the pot',
    ctaSecondary: 'Buy a module',
    badge: 'Eco-friendly · made in Montréal · modular planter',
    note: 'Scroll to look closer',
    priceNote: 'from $20 · eco-friendly · Montréal',
  },

  manifesto: {
    quote: 'Most things made for plants ask you to *pay attention.* This one would rather keep you *company.*',
    body: [
      'P’tit Pousse began with a small, ordinary problem: a plant on a desk, and a person who forgot it on a Tuesday. Not a data problem. A company problem.',
      'Each pod holds its own water in a screw-on base; a cotton rope wick feeds the soil. Pods dock side by side on eco-friendly connectors — made to last on a sill, not in a landfill.',
    ],
    aside: 'Designed in Montréal, Québec · eco-friendly',
  },

  chapters: {
    intro: 'intro — the pot',
    context: '00 — why it exists',
    anatomy: '01 — two modules',
    architecture: '02 — the connectors',
    features: '03 — the details',
    companion: '04 — the screen',
    incontext: '05 — at home',
    benefits: '06 — what it means',
    shop: '05 — the modules',
    faq: '06 — questions',
    final: '07 — one small thing',
  },

  sections: {
    anatomy: {
      eyebrow: '01 — Two modules',
      title: 'One family, *two jobs.*',
      intro:
        'Core holds soil and water on its own. Screen adds the companion face on the same horizontal connectors. Each stands alone; together they sit side by side.',
    },
    architecture: {
      eyebrow: '02 — The connectors',
      title: 'Side by side on the *sill.*',
      intro:
        'Picking up from the open Core: water finishes filling the reservoir, then the pot screws back on. The bars on the pot faces are the horizontal dock — each pod still keeps its own water and cotton wick.',
      foot: 'Open from 01 → fill → screw back · side bars · cotton wick.',
    },
    features: {
      eyebrow: '03 — In the details',
      title: 'Quiet decisions, *made to last.*',
      intro:
        'Nothing electric in wet soil — just capillary water and an eco-friendly base you refill at the sink. Scroll to unscrew, watch the cotton rope, and fill up.',
    },
    companion: {
      eyebrow: '04 — The screen',
      title: 'Company for an ordinary *Tuesday.*',
      intro:
        'The round screen holds one face, not a dashboard. It keeps you company — no account, nothing to sync.',
    },
    incontext: {
      eyebrow: '05 — At home',
      title: 'It sits on a sill *the way a cup does.*',
      intro:
        'Pods line up along a desk or sill. Small enough to move with the light; open enough that refilling water means unscrewing the base, not flooding the plant.',
    },
    benefits: {
      eyebrow: '06 — What it means',
      title: 'Built to be *taken apart.*',
      intro: 'Four consequences of one decision: keep water, soil, and electronics honest about their jobs.',
    },
    shop: {
      eyebrow: '05 — The modules',
      title: 'Start with one. *Add the rest later.*',
      intro:
        'Modules ship separately because they are separate parts. When the Screen launches, it will dock beside the Core you buy now.',
    },
    faq: {
      eyebrow: '06 — Questions',
      title: 'Before you *buy.*',
      intro: 'Short answers about modules, watering, shipping, and what is — and is not — in the box.',
    },
    final: {
      eyebrow: '07 — One small thing',
      title: 'Good things *grow slowly.*',
      intro:
        'Buy one module, put a plant in it, and see how it goes. The rest can wait until you know where the light falls.',
    },
  },

  /** Prototype B7 facts — mark unmeasured numbers as placeholder. */
  specs: [
    { id: 'layout', label: 'Layout', value: 'Horizontal pods only' },
    { id: 'size', label: 'Size', value: '134 × 148 × 127 mm' },
    { id: 'join', label: 'Join', value: 'Side connectors' },
    { id: 'reservoir', label: 'Reservoir', value: 'Screw-on lower compartment' },
    { id: 'irrigation', label: 'Irrigation', value: 'Cotton wick per pod' },
    { id: 'sharedWater', label: 'Shared water', value: 'None between pods' },
    { id: 'stacking', label: 'Stacking', value: 'None — horizontal only' },
    { id: 'printedIn', label: 'Material', value: 'Eco-friendly PLA' },
    { id: 'prototype', label: 'Prototype', value: 'B7 · B8 (Screen)', placeholder: true },
  ] as Spec[],

  modules: [
    {
      id: 'core',
      index: '01',
      label: 'Core',
      short: 'The pot that started it.',
      title: 'Soil above, water below',
      body: 'The upper body holds the plant. The lower compartment screws on for refill — take it to the sink without dumping the soil. A cotton rope wick through the holes feeds water up. Connectors on the sides join the next pod horizontally.',
      detail: [
        { label: 'Water', value: 'Screw-on reservoir' },
        { label: 'Feed', value: 'Cotton wick in the holes' },
        { label: 'Joins', value: 'Horizontal connectors' },
      ],
      placeholder: false,
    },
    {
      id: 'screen',
      index: '02',
      label: 'Screen',
      short: 'Where the companion lives.',
      title: 'The screen is a pot too',
      body: 'The face module is a full-size pot with a bay for the round display. It docks on the same horizontal connectors as the Core — beside it, never on top — or stays out entirely.',
      detail: [
        { label: 'Face', value: '32 mm round screen' },
        { label: 'Power', value: 'Rechargeable · USB-C' },
        { label: 'Optional', value: 'Leave it out, the Core still works' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Company for an ordinary *Tuesday.*',
    body: 'The round screen holds a companion that lives in the pot. It is intentionally not a dashboard: one quiet face — no notifications, no account.',
    script: [
      { state: 'idle', line: 'Good morning.' },
      { state: 'curious', line: 'Oh, hello.' },
      { state: 'thirsty', line: 'A slow sort of day.' },
      { state: 'happy', line: 'Nice to see you.' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Watering',
      title: 'A wick does the watering',
      body: 'Each pod keeps its own water in a screw-on base. Cotton rope through the holes draws water up by capillary action. Nothing shared between pods, nothing electric in the soil.',
      figure: { value: '1', unit: 'wick', note: 'Cotton rope per pod', placeholder: false },
      model: 'core',
      focus: [0.428, 0.076, 0.228],
      explode: 0.055,
      placeholder: false,
    },
    {
      id: 'feature-2',
      label: 'Refill',
      title: 'Unscrew the base, refill, screw back',
      body: 'The lower compartment detaches so you can refill at the sink without lifting the plant out. When it is full again, screw it back under the upper body — the same join every time.',
      figure: { value: '2', unit: 'parts', note: 'Upper pot + screw reservoir', placeholder: false },
      model: 'core',
      focus: [0.076, 0.09, 0.538],
      explode: 0.05,
      placeholder: false,
    },
  ] as FeatureSection[],

  benefits: [
    {
      id: 'b1',
      title: 'Independent water',
      body: 'Every pod has its own reservoir and wick. Linking pods sideways never means sharing irrigation — a thirsty neighbour does not empty the rest.',
      placeholder: false,
    },
    {
      id: 'b2',
      title: 'Repairable by replacement',
      body: 'The electrical part is the Screen. If it dies, the Core does not — it keeps holding soil and water on its own.',
      placeholder: false,
    },
    {
      id: 'b3',
      title: 'Horizontal only',
      body: 'Connectors are for side-by-side layouts. There is no vertical stack — the row stays stable on a sill or desk.',
      placeholder: false,
    },
    {
      id: 'b4',
      title: 'Made for a windowsill, not a lab',
      body: 'Eco-friendly capillary water and a screw-on base you can refill at the sink — made for a windowsill, not a lab.',
      placeholder: false,
    },
  ],

  variants: [
    {
      id: 'A',
      sku: 'CORE',
      name: 'Core',
      blurb: 'One pod. Soil above, screw-on water below, cotton wick, side connectors.',
      priceCents: 2000,
      includes: ['1 × Core module', 'Screw-on water reservoir', 'Cotton wick'],
      placeholderPrice: false,
      model: 'core' as const,
    },
    {
      id: 'B',
      sku: 'SCREEN',
      name: 'Screen',
      blurb: 'A pot with a bay for the display. This is where the companion lives. Join the waitlist for launch.',
      priceCents: 3500,
      includes: ['1 × Screen module', 'Screw-on water reservoir', 'Cotton wick', '32 mm round display window', 'USB-C rechargeable'],
      placeholderPrice: false,
      model: 'screen' as const,
      waitlist: true,
    },
  ],

  faq: [
    {
      id: 'what',
      q: 'What is P’tit Pousse?',
      a: 'P’tit Pousse is an eco-friendly modular planter from Montréal. Pods dock side by side on side connectors. Each has a screw-on water compartment and a cotton wick — independent water, horizontal layout only.',
    },
    {
      id: 'environment',
      q: 'How is it eco-friendly?',
      a: 'Every module is eco-friendly PLA, made in Montréal — built to last on a sill, not end up as single-use plastic. We are also a Stripe Climate member: 1% of our revenue goes to permanent carbon removal, so each purchase helps next-generation removal technologies scale.',
      linkHref: siteConfig.links.climate,
      linkLabel: 'See our Stripe Climate commitment',
    },
    {
      id: 'spelling',
      q: 'Is it spelled Petit Pousse or P’tit Pousse?',
      a: 'The brand is P’tit Pousse — with an apostrophe after the P (P’tit), not Petit. The site is ptit-pousse.com. It is a Montréal modular planter brand and is not the same as other businesses that use the spelling Petit Pousse.',
    },
    {
      id: 'modules',
      q: 'Do I need both modules?',
      a: 'No. Start with the Core — it holds soil and water on its own. Join the Screen waitlist if you want the companion face; it docks beside the Core on the same connectors when it ships.',
    },
    {
      id: 'water',
      q: 'How does watering work?',
      a: 'Unscrew the lower compartment, refill it with water, screw it back on. A cotton rope wick through the holes draws water up into the soil. Each pod is independent — there is no shared irrigation between pods.',
    },
    {
      id: 'size',
      q: 'How does it assemble?',
      a: 'Pods join horizontally with side connectors. The water base screws under the upper body for refill. There is no vertical stacking. A Core measures about 134 × 148 mm and stands 127 mm tall with its base on.',
    },
    {
      id: 'material',
      q: 'What is it made of?',
      a: 'Eco-friendly PLA, made in Montréal. No electronics sit in the soil — the Screen’s USB-C battery stays dry behind the front wall. We also contribute 1% of revenue to carbon removal as a Stripe Climate member.',
    },
    {
      id: 'preorder',
      q: 'How do I get a Screen?',
      a: 'The Screen is on a waitlist for launch — leave your name and we will write when it is ready. The Core is in stock and can ship or be picked up in Montréal on its own.',
    },
    {
      id: 'shipping',
      q: 'Where do you ship?',
      a: 'Made in Montréal. City pickup is free — pick a time at checkout. Tracked Canada Post and US shipping are also available. Modules ship separately because they are separate parts.',
    },
  ],

  shippingCopy:
    'Eco-friendly modules, made in Montréal. They ship separately because they are separate parts — you can add a Screen to a Core you already own without replacing anything.',

  marquee:
    'horizontal pods · screw-on water base · cotton wick · eco-friendly · a quiet face on the screen · made in montréal · sold by the module · ',

  cta: {
    buyNow: 'Buy now',
    addToCart: 'Add to cart',
    added: 'Added',
    preorder: 'Join waitlist',
    buyModule: 'Buy a module',
    stickyPrice: 'from $20',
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
