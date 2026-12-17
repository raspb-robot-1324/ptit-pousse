import { guidesFr } from '@/lib/content/guides-fr';
import type { Locale } from '@/lib/i18n/ui';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  datePublished: string;
  dateModified: string;
  readingMinutes: number;
  primaryKeyword: string;
  heroImage: string;
  heroAlt: string;
  intro: string[];
  sections: GuideSection[];
  faq: { q: string; a: string }[];
  cta: { label: string; href: string };
}

export const guides: Guide[] = [
  {
    slug: 'watering-without-an-app',
    title: 'How to water with a wick',
    description:
      'Capillary wick irrigation and a screw-on water base — an eco-friendly way P’tit Pousse keeps each pod independent.',
    eyebrow: 'Guide · Care',
    datePublished: '2026-11-28',
    dateModified: '2026-12-16',
    readingMinutes: 6,
    primaryKeyword: 'eco-friendly wick irrigation planter',
    heroImage: '/images/ptit-pousse-modular-planter-windowsill.webp',
    heroAlt: 'P’tit Pousse modular planter with a green plant on a sunlit windowsill',
    intro: [
      'Most “smart” plant products solve forgetting with an app and an account. That works until you mute the alerts.',
      'There is another approach. Keep a small eco-friendly reservoir under the plant and let a cotton wick do the slow work.',
    ],
    sections: [
      {
        heading: 'What the wick does',
        paragraphs: [
          'Cotton rope through the holes between the screw-on water base and the soil draws water up by capillary action. You refill at the sink when the base is empty.',
          'Each pod keeps its own water, so linking pods side by side never means sharing irrigation.',
        ],
      },
      {
        heading: 'What this looks like on P’tit Pousse',
        paragraphs: [
          'The Core module holds soil in the upper body. The lower compartment screws off for refill. A cotton wick sits in the holes. Pods dock horizontally with side connectors — never stacked, never plumbing into each other.',
          'The optional Screen is a full pot that adds a quiet companion face. It waters the same way: reservoir and wick.',
        ],
        list: [
          'Eco-friendly materials',
          'Screw-on reservoir per pod',
          'Cotton wick — independent water, even when pods are linked',
          'Side connectors only — each pod keeps its own water',
        ],
      },
      {
        heading: 'A simple cadence that works for desk plants',
        paragraphs: [
          'Small desk and sill plants usually want a steady supply of water. Fill the base, let the wick work, and refill when it runs low. Adjust after two or three cycles for your light and plant.',
          'Write nothing down. The empty base is the note.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do pods share water when they are connected?',
        a: 'No. Each pod has its own screw-on reservoir and wick. Connectors are structural only.',
      },
    ],
    cta: { label: 'See the Core module', href: '/shop/core/' },
  },
  {
    slug: 'desk-plants-small-spaces',
    title: 'Desk plants for small spaces: what actually fits',
    description:
      'How to choose a desk or windowsill planter when space is tight. Footprint, light, and a modular pot that lines up horizontally.',
    eyebrow: 'Guide · Space',
    datePublished: '2026-11-28',
    dateModified: '2026-12-16',
    readingMinutes: 7,
    primaryKeyword: 'desk planter small space',
    heroImage: '/images/ptit-pousse-modular-planter-desk.webp',
    heroAlt: 'P’tit Pousse modular planters docked on a pale desk in late afternoon light',
    intro: [
      'A desk plant fails for boring reasons: the pot is too wide for the surface, the saucer stains the wood, or the plant outgrows the only sunny corner you have.',
      'Start with footprint and light. Personality can come after the object actually fits.',
    ],
    sections: [
      {
        heading: 'Measure the surface, not the plant store aisle',
        paragraphs: [
          'Leave room for a laptop, a lamp, or a notebook. A planter that looks modest in a showroom can eat a whole rental desk.',
          'P’tit Pousse pods join side by side. A single Core stays intimate; a short horizontal row still reads as a desk object, not a garden — and never as a tower.',
        ],
      },
      {
        heading: 'Light beats gadgets',
        paragraphs: [
          'East or south sills, or a desk within a metre of a bright window, cover most beginner plants.',
          'If the light moves with the seasons, a modular pot you can undock and carry is more useful than a heavy base that has to stay plugged in.',
        ],
      },
      {
        heading: 'Water without drama in a rented room',
        paragraphs: [
          'Unscrew the lower compartment, refill at the sink, screw it back. The plant stays put. Keep electronics out of the wet parts so a spill is a towel problem, not a charger problem.',
        ],
        list: [
          'Horizontal connectors only — no stacking',
          'Screw-on water base per pod',
          'Cotton wick irrigation',
          'Optional Screen docks beside Core — leave it off for a plain pot',
        ],
      },
      {
        heading: 'Where it sits well',
        paragraphs: [
          'Windowsills, shallow shelves, bedside tables, and kitchen ledges that get morning light. Avoid deep shade behind a monitor unless you chose a truly low-light plant.',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I stack pods to save desk width?',
        a: 'No. The connectors are horizontal only. Line pods up side by side, or keep a single Core.',
      },
      {
        q: 'Can I start with one module?',
        a: 'Yes. Buy Core first; join the Screen waitlist and add it later. They share the same side connectors.',
      },
    ],
    cta: { label: 'Shop the Core module', href: '/shop/core/' },
  },
  {
    slug: 'modular-planter-vs-smart-pot',
    title: 'Modular planter vs smart pot: what changes',
    description:
      'Compare app-connected smart pots with a modular planter that uses a screw-on wick reservoir and an optional USB-C companion screen. No app, no account.',
    eyebrow: 'Guide · Compare',
    datePublished: '2026-11-28',
    dateModified: '2026-12-16',
    readingMinutes: 8,
    primaryKeyword: 'eco-friendly modular planter',
    heroImage: '/images/ptit-pousse-modular-planter-shelf.webp',
    heroAlt: 'P’tit Pousse modular planters lined on a shelf beside books',
    intro: [
      '“Smart pot” usually means an app, an account, and a permanent electronic base. That category is real — and so are its failure modes: water near connectors, accounts you forget, and notifications you silence.',
      'A modular planter with an optional companion asks a different question: can watering stay mechanical, and can the electronics stay optional?',
    ],
    sections: [
      {
        heading: 'Side by side',
        paragraphs: [
          'Use this as a buying lens, not a scoreboard. Pick the failure mode you prefer to live with.',
        ],
        list: [
          'Smart pot: app and account usually required · electronics often built into the base',
          'P’tit Pousse: wick + screw-on reservoir · eco-friendly · no app or account · Screen is optional · Core is a plain pot forever',
          'Both can hold a plant; only one lets you start with no electronics at all',
        ],
      },
      {
        heading: 'Repair and longevity',
        paragraphs: [
          'When a sealed smart base dies, the whole object is often e-waste. On P’tit Pousse the electrical part is the Screen. If it stops, the Core still holds soil and water. A spare Screen made later still docks beside it on the same connectors.',
        ],
      },
      {
        heading: 'Who should buy which',
        paragraphs: [
          'Choose an app-connected system if you want dashboards and multi-plant graphs, and you accept an account as part of plant care.',
          'Choose a modular companion pot if you want a designed object on the desk, capillary watering you refill at the sink, and no app between you and the plant.',
        ],
      },
      {
        heading: 'The mechanism, briefly',
        paragraphs: [
          'Each P’tit Pousse pod has a screw-on lower water compartment and cotton wick holes. Pods join horizontally with side connectors. Eco-friendly PLA, made in Montréal.',
        ],
      },
    ],
    faq: [
      {
        q: 'Is P’tit Pousse a smart pot?',
        a: 'It can host a digital companion face, but watering stays mechanical: screw-on reservoir and cotton wick. Eco-friendly Core works on its own forever.',
      },
      {
        q: 'Can I use only the pot?',
        a: 'Yes. Core is a complete planter. Screen is optional.',
      },
    ],
    cta: { label: 'Meet the modules', href: '/#shop' },
  },
];

export function getGuides(locale: Locale): Guide[] {
  return locale === 'fr' ? guides.map((g) => ({ ...g, ...guidesFr[g.slug] })) : guides;
}

export function getGuide(slug: string, locale: Locale = 'en'): Guide | undefined {
  return getGuides(locale).find((g) => g.slug === slug);
}
