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
    lines: ['Fill the base.'],
    emphasis: 'Let it grow.',
    standfirst:
      'A Montréal-made planter with a refillable base. A cotton wick draws water up to the roots.',
    ctaPrimary: 'How it works',
    ctaSecondary: 'Pots from $19.99',
    badge: 'Eco-friendly · made in Montréal · modular planter',
    note: 'Scroll to look closer',
    priceNote: 'from $19.99 · eco-friendly · Montréal',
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
        'Core is a planter with a refillable base. Screen adds an animated face. Use either pot on its own or connect them side by side.',
    },
    architecture: {
      eyebrow: '02 — The connectors',
      title: 'Side by side on the *sill.*',
      intro:
        'Unscrew the base, fill it at the sink and twist it back on. Slide two pots together using the side connectors. Each keeps its own water.',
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
      title: 'A little *company.*',
      intro:
        'Pick an animated face, check the weather or display the time. Open the app to chat with your Screen’s AI for free.',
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
      title: 'Choose your *pot.*',
      intro:
        'Core is available now. Join the Screen waitlist and we’ll let you know when it launches.',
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
        { label: 'Connection', value: 'Bluetooth and built-in Wi-Fi' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'A little *company.*',
    body: 'Pick an animated face, check the weather or display the time. Open the app to chat with your Screen’s AI for free.',
    script: [
      { state: 'idle', line: 'Just hanging out.' },
      { state: 'curious', line: 'Room for one more?' },
      { state: 'sleepy', line: 'Five more minutes…' },
      { state: 'happy', line: 'I like it here.' },
    ],
    placeholder: true,
  },

  features: [
    {
      id: 'feature-1',
      label: 'Watering',
      title: 'Water travels up the wick',
      body: 'Each pod keeps its own water in a screw-on base. Cotton rope through the holes draws moisture up by capillary action. Nothing shared between pods, nothing electric in the soil, nothing to calibrate.',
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
      blurb: 'A refillable base, a cotton wick and side connectors for adding another pot.',
      priceCents: 1999,
      includes: ['1 × Core module', 'Screw-on water reservoir', 'Cotton wick'],
      placeholderPrice: false,
      model: 'core' as const,
    },
    {
      id: 'B',
      sku: 'SCREEN',
      name: 'Screen',
      blurb: 'Choose an animated face, a clock or the weather. Chat with your pot’s AI for free in the app.',
      priceCents: 3499,
      includes: ['1 × Screen module', '32 mm round display', 'Built-in Wi-Fi and Bluetooth', 'USB-C rechargeable'],
      placeholderPrice: false,
      model: 'screen' as const,
      waitlist: true,
    },
    {
      id: 'C',
      sku: 'CUSTOM',
      name: 'Custom',
      blurb: 'A Core made in the width you choose. Printed after you order.',
      priceCents: 2499,
      includes: ['1 × Core in your size', 'Screw-on water reservoir', 'Cotton wick'],
      placeholderPrice: false,
      model: 'core' as const,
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
      a: 'No. Each pot works on its own. You can connect a Screen to your Core when it launches.',
    },
    {
      id: 'screen-app',
      q: 'How does Screen connect to the app?',
      a: 'The app connects over Bluetooth and Wi-Fi. Screen has Wi-Fi built in. Choose a face, display the time or weather, and chat with the AI for free in the app. The cotton wick keeps working offline.',
    },
    {
      id: 'water',
      q: 'How does watering work?',
      a: 'Unscrew the lower compartment, refill it with water, screw it back on. A cotton rope wick through the holes draws water up into the soil. Each pod is independent — there is no shared irrigation between pods.',
    },
    {
      id: 'size',
      q: 'How does it assemble?',
      a: 'Pods join horizontally with side connectors. The water base screws under the upper body for refill. There is no vertical stacking. Exact outer dimensions are still settling.',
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
      a: 'Made in Montréal. City pickup is free — pick a time at checkout. Tracked Canada Post and US shipping are also available. We ship each pot separately.',
    },
  ],

  shippingCopy: 'We ship each pot separately.',

  marquee:
    'horizontal pods · screw-on water base · cotton wick · eco-friendly · a quiet face on the screen · made in montréal · sold by the module · ',

  cta: {
    buyNow: 'Buy now',
    addToCart: 'Add to cart',
    added: 'Added',
    preorder: 'Join waitlist',
    buyModule: 'Shop pots',
    stickyPrice: 'from $19.99',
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
