/**
 * Every string a visitor reads lives here. Real CAD dimensions are safe to
 * print; anything with `placeholder: true` is not. `*word*` marks an italic
 * accent when the copy is rendered.
 */
export interface Spec {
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

export const product = {
  name: "P'tit Pousse",
  subtitle: 'Modular planter, Ø 78 mm modules',
  sku: 'PP-A/B/C',

  hero: {
    eyebrow: 'P’tit Pousse · Montréal, Québec',
    lines: ['A plant that', 'asks for'],
    emphasis: 'water.',
    standfirst:
      'A small, 3D-printed pot that docks to itself, one module at a time. A round screen keeps a quiet companion who notices when you forget.',
    ctaPrimary: 'Meet the pot',
    ctaSecondary: 'See the modules',
    badge: 'Printed to order in Montréal · 78 mm modules',
    note: 'Scroll to look closer',
  },

  manifesto: {
    quote: 'Most things made for plants ask you to *pay attention.* This one would rather keep you *company.*',
    body: [
      'P’tit Pousse began with a small, ordinary problem: a plant on a desk, and a person who forgot it on a Tuesday. Not a data problem. A company problem.',
      'So there is no app, no soil probe, no account. There is a pot you can take apart, and a little face that lives on the front of it. When you water the plant, you press a button. That is the whole conversation.',
    ],
    aside: 'Designed and printed in Montréal, Québec',
  },

  sections: {
    anatomy: {
      eyebrow: '01 — Three modules',
      title: 'One shape, *three ways* to use it.',
      intro:
        'Every module carries the same sliding rail. They dock side by side, stack upward, or stand alone. Nothing is glued, and nothing is a special case.',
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
        'No sensor to drift, no battery to charge through a wet pot, no software update for a plant. Just three small choices that hold up in a room.',
    },
    companion: {
      eyebrow: '04 — The screen',
      title: 'Something on the pot knows it is *Tuesday.*',
      intro:
        'The round screen holds one face, not a dashboard. It reacts to a button you press when you water. It does not know who you are, and it does not need to.',
      note: 'Character design and dialogue are still in progress — these lines are stand-ins.',
    },
    incontext: {
      eyebrow: '05 — At home',
      title: 'It sits on a sill *the way a cup does.*',
      intro:
        'Seventy-eight millimetres square. Small enough for a desk, quiet enough for a bedside table, and happy to be moved when the light changes.',
      note: 'Concept photography — a registered placeholder until the real shoot.',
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
        'Modules ship separately because they are separate parts. A Tower you buy next year fits the Core you buy today.',
    },
    final: {
      eyebrow: '08 — One small thing',
      title: 'Good things *grow slowly.*',
      intro:
        'Buy one module, put a plant in it, and see how it goes. The rest can wait until you know where the light falls.',
    },
  },

  /** Real CAD dimensions — safe to print. */
  specs: [
    { label: 'Footprint', value: '78 × 78 mm' },
    { label: 'Height', value: '90 mm' },
    { label: 'Wall', value: '2.4 mm' },
    { label: 'Reservoir', value: '204.7 ml' },
    { label: 'Rail travel', value: '51.8 mm' },
    { label: 'Rail engagement', value: '4.55 mm' },
    { label: 'Join clearance', value: '0.5 mm' },
    { label: 'Module pitch', value: '85.45 mm' },
    { label: 'Mass, screen module', value: '132.9 g' },
    { label: 'Printed in', value: 'PLA, 0.4 mm nozzle' },
  ] as Spec[],

  /** The three modules, shown in the interactive explorer. */
  modules: [
    {
      id: 'core',
      index: '01',
      label: 'Core',
      short: 'The pot that started it.',
      title: 'A pot that is also a connector',
      body: 'On one face a tongue, on the other a pocket. Two modules join because two identical parts meet — there is no bracket hiding inside and no adapter to lose.',
      detail: [
        { label: 'Tongue', value: '10.4 → 14.8 mm, 4.6 mm proud' },
        { label: 'Pocket', value: '13.2 → 17.8 mm, 7.2 mm deep' },
        { label: 'Stop', value: 'Closed 5 mm above the base' },
      ],
      placeholder: false,
    },
    {
      id: 'tower',
      index: '02',
      label: 'Tower',
      short: 'Stack it. The water follows.',
      title: 'It stacks, and the water follows',
      body: 'The base is also a 204.7 ml reservoir. Set a second module on the rim spigot and a Ø16 mm bore carries water down into the one below it.',
      detail: [
        { label: 'Spigot', value: 'Ø30 mm, 6 mm above the rim' },
        { label: 'Water path', value: 'Ø16 mm bore, sealed on the turn' },
        { label: 'Lock', value: 'Three lugs, quarter turn' },
      ],
      placeholder: false,
    },
    {
      id: 'screen',
      index: '03',
      label: 'Screen',
      short: 'Where the companion lives.',
      title: 'The screen is a pot too',
      body: 'The face module is a full-size pot with a bay behind the front wall. It docks on the same rail as everything else, so it can move, or be left out entirely.',
      detail: [
        { label: 'Display', value: 'Ø32 mm round, Ø38 mm bezel' },
        { label: 'Bay', value: '34 × 42 × 10.5 mm' },
        { label: 'Power', value: 'LiPo 402030, or 3 × AAA' },
      ],
      placeholder: false,
    },
  ],

  companion: {
    title: 'Something on the pot knows it is *Tuesday.*',
    body: 'The round screen holds a companion that lives in the pot. It is intentionally not a dashboard: one face, and a reaction to whether you have watered.',
    /** REPLACE: all four lines are stand-ins. */
    script: [
      { state: 'idle', line: 'Watching the light.' },
      { state: 'curious', line: 'You moved the pot again.' },
      { state: 'thirsty', line: 'Fourteen days since the last one.' },
      { state: 'happy', line: 'Good. That is enough water.' },
    ],
    placeholder: true,
  },

  /** REPLACE: this array. Add an entry and a new feature row appears. */
  features: [
    {
      id: 'feature-1',
      label: 'Watering',
      title: 'A timer, not a moisture probe',
      body: 'A probe only tells you about the soil touching the probe. This pot counts days and asks a person: press the button when you water, and it starts again. Nothing drifts out of calibration, and nothing in the soil can corrode.',
      figure: { value: '—', unit: '', note: 'Interval pending bench testing', placeholder: true },
      model: 'core',
      focus: [0.428, 0.076, 0.228],
      explode: 0.055,
      placeholder: true,
    },
    {
      id: 'feature-2',
      label: 'Sight glass',
      title: 'You can see the water',
      body: 'A 16 × 32 mm window on the back face sits flush behind clear PET. Read the level without lifting the pot or trusting a float that might jam.',
      figure: { value: '16 × 32', unit: 'mm', note: 'Window opening', placeholder: false },
      model: 'tower',
      focus: [-0.314, 0.122, 0.591],
      explode: 0.045,
      placeholder: true,
    },
    {
      id: 'feature-3',
      label: 'Power',
      title: 'Two ways to power it, one solder-free',
      body: 'The bay fits a LiPo 402030 with a USB-C charge board, or a 3 × AAA holder. With cells there is no charging port and no soldering: unscrew, drop them in, close.',
      figure: { value: '3 × AAA', unit: '', note: 'No-solder option', placeholder: false },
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
      body: 'The rail is identical on all three modules. A spare printed today fits a pot made a year ago.',
      placeholder: false,
    },
    {
      id: 'b2',
      title: 'Repairable by replacement',
      body: 'The electrical part is the front module. If the screen dies, the pot does not — the rest keeps holding water and soil.',
      placeholder: false,
    },
    {
      id: 'b3',
      title: 'Left or right handed',
      body: 'Turn a module 180° and it joins the other way. Rows run sideways or stack upward with no extra hardware.',
      placeholder: false,
    },
    {
      id: 'b4',
      title: 'Made for a windowsill, not a lab',
      body: 'PLA, 2.4 mm walls, no electronics in the wet half. There is nothing in the soil to corrode.',
      placeholder: false,
    },
    {
      id: 'b5',
      title: 'Placeholder',
      body: 'Fifth benefit slot. Add an entry to the array in lib/product-data.ts and this row fills in.',
      placeholder: true,
    },
  ],

  variants: [
    {
      id: 'A',
      sku: 'PP-A',
      name: 'Model A — Core',
      blurb: 'One module. Holds soil, holds water, joins to the next one.',
      priceCents: 2500,
      includes: ['1 × Core module', 'Sill, 204.7 ml reservoir'],
      placeholderPrice: false,
      model: 'core' as const,
    },
    {
      id: 'B',
      sku: 'PP-B',
      name: 'Model B — Tower',
      blurb: 'Stackable base with the rim spigot and the sight window.',
      priceCents: 1400,
      includes: ['1 × Tower module', 'Ø16 mm water path', '16 × 32 mm sight window'],
      placeholderPrice: false,
      model: 'tower' as const,
    },
    {
      id: 'C',
      sku: 'PP-C',
      name: 'Model C — Screen',
      blurb: 'A pot with a bay for the display. This is where the companion lives.',
      priceCents: 1100,
      includes: ['1 × Screen module', 'Ø32 mm display passage', 'USB-C cutout'],
      placeholderPrice: false,
      model: 'screen' as const,
    },
  ],

  shippingCopy:
    'Printed to order in Montréal. Modules ship separately because they are separate parts — you can add a Tower to a Core you already own without replacing anything.',
} as const;

export const productFacts = {
  totalModules: product.modules.length,
  featureCount: product.features.length,
  variantCount: product.variants.length,
} as const;
