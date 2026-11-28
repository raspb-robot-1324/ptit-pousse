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
    title: 'How to remember watering without an app',
    description:
      'A simple watering reminder that does not need Wi‑Fi, soil sensors, or another notification. Timer, button, and a quiet face on the pot.',
    eyebrow: 'Guide · Care',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    readingMinutes: 6,
    primaryKeyword: 'plant watering reminder no app',
    heroImage: '/images/ptit-pousse-modular-planter-windowsill.webp',
    heroAlt: 'P’tit Pousse modular planter with a green plant on a sunlit windowsill',
    intro: [
      'Most “smart” plant products solve forgetting with more software: an app, a soil probe, a push notification. That works until the sensor drifts, the battery dies mid-week, or you simply mute the alerts.',
      'There is another approach. Count the days from the last watering you actually did, and ask again when the interval is up. No account. No cloud. Nothing buried in wet soil.',
    ],
    sections: [
      {
        heading: 'Why soil sensors disappoint',
        paragraphs: [
          'A probe only knows about the soil touching it. Dry pockets, uneven watering, and mineral buildup all lie to the reading. Over a few months many cheap sensors drift or corrode — especially when electronics sit near water.',
          'If the reminder is wrong, you learn to ignore it. That defeats the whole point.',
        ],
      },
      {
        heading: 'A timer is honest',
        paragraphs: [
          'You water the plant. You press one button. The companion starts counting from that moment. When the interval returns, the face asks again. The conversation is physical and short.',
          'Nothing to calibrate. Nothing to update. If you skip a day on purpose, you still own the decision — the pot is not guessing for you.',
        ],
      },
      {
        heading: 'What this looks like on P’tit Pousse',
        paragraphs: [
          'The Screen module holds a 32 mm round face on the front of a full-size pot. Power stays in a dry bay (rechargeable or 3 × AAA). The Core module has no electronics at all — only soil, water, and the same sliding rail.',
          'Press the button when you water. That is the whole protocol.',
        ],
        list: [
          'No app or Wi‑Fi required',
          'No soil probe to corrode',
          'Electronics never sit in the wet pot body',
          'Core still works if you leave the Screen off entirely',
        ],
      },
      {
        heading: 'A simple cadence that works for desk plants',
        paragraphs: [
          'Small desk and sill plants usually want a steady rhythm more than a perfect moisture graph. Start with the interval your plant already likes (often weekly for many indoor tropicals in bright rooms), then adjust after two or three cycles.',
          'Write nothing down. The face on the pot is the note.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do I need both modules to get a watering reminder?',
        a: 'The companion face lives on the Screen module. The Core holds soil and water on its own; add Screen when you want the reminder.',
      },
      {
        q: 'Is this the same as a moisture sensor pot?',
        a: 'No. P’tit Pousse uses a timer reset by a button press, not a probe in the soil.',
      },
    ],
    cta: { label: 'See the Screen module', href: '/shop/screen/' },
  },
  {
    slug: 'desk-plants-small-spaces',
    title: 'Desk plants for small spaces: what actually fits',
    description:
      'How to choose a desk or windowsill planter when space is tight. Footprint, light, and a 78 × 78 mm modular pot made for real rooms.',
    eyebrow: 'Guide · Space',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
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
          'P’tit Pousse modules are 78 × 78 mm in plan and 90 mm tall — roughly the footprint of a large mug. Two modules docked side by side still read as a small object, not a garden.',
        ],
      },
      {
        heading: 'Light beats gadgets',
        paragraphs: [
          'East or south sills, or a desk within a metre of a bright window, cover most beginner plants. No sensor can invent photons.',
          'If the light moves with the seasons, a modular pot you can slide apart and carry is more useful than a heavy “smart” base that wants a cable.',
        ],
      },
      {
        heading: 'Water without drama in a rented room',
        paragraphs: [
          'A 204.7 ml reservoir in the base gives a buffer without a tray the size of a dinner plate. Keep electronics out of the wet parts so a spill is a towel problem, not a charger problem.',
        ],
        list: [
          '78 × 78 × 90 mm per module',
          '204.7 ml water kept in the base',
          '2.4 mm PLA walls, printed in Montréal',
          'Optional Screen docks on the same rail — leave it off if you want a plain pot',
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
        q: 'Is 78 mm big enough for a real plant?',
        a: 'Yes for small desk plants and cuttings. It is meant for intimate scale — not floor planters or large fiddle-leaf figs.',
      },
      {
        q: 'Can I start with one module?',
        a: 'Yes. Buy Core first; pre-order or add Screen later. They share the same rail.',
      },
    ],
    cta: { label: 'Shop the Core module', href: '/shop/core/' },
  },
  {
    slug: 'modular-planter-vs-smart-pot',
    title: 'Modular planter vs smart pot: what changes',
    description:
      'Compare app-connected sensor pots with a modular planter that uses a detachable screen and a button timer — no Wi‑Fi, no soil probe.',
    eyebrow: 'Guide · Compare',
    datePublished: '2026-11-28',
    dateModified: '2026-11-28',
    readingMinutes: 8,
    primaryKeyword: 'smart planter without app',
    heroImage: '/images/ptit-pousse-modular-planter-shelf.webp',
    heroAlt: 'P’tit Pousse modular planters stacked on a shelf beside books',
    intro: [
      '“Smart pot” usually means sensors, an app, and a permanent electronic base. That category is real — and so are its failure modes: water near connectors, accounts you forget, and reminders you silence.',
      'A modular planter with an optional companion asks a different question: can the electronics leave the wet work entirely?',
    ],
    sections: [
      {
        heading: 'Side by side',
        paragraphs: [
          'Use this as a buying lens, not a scoreboard. Pick the failure mode you prefer to live with.',
        ],
        list: [
          'Smart sensor pot: continuous moisture data · app required · electronics often integrated · charging or docks common',
          'P’tit Pousse: day-count reminder · no app · Screen is optional and detachable · Core is a plain pot forever',
          'Both can hold a plant; only one keeps the electrical part off the wet body by design',
        ],
      },
      {
        heading: 'Repair and longevity',
        paragraphs: [
          'When a sealed smart base dies, the whole object is often e-waste. On P’tit Pousse the electrical part is the Screen. If it stops, the Core still holds soil and water. A spare Screen printed later still docks on the same rail.',
        ],
      },
      {
        heading: 'Who should buy which',
        paragraphs: [
          'Choose a sensor-and-app system if you want dashboards, multi-plant graphs, and you accept accounts and charging as part of plant care.',
          'Choose a modular companion pot if you want a designed object on the desk, a reminder you cannot mute in a notification centre, and zero software between you and the plant.',
        ],
      },
      {
        heading: 'The mechanism, briefly',
        paragraphs: [
          'Every P’tit Pousse module carries the same sliding dovetail rail: 51.8 mm of travel, identical tongue and pocket. Core and Screen dock without brackets. Printed to order in PLA in Montréal.',
        ],
      },
    ],
    faq: [
      {
        q: 'Is P’tit Pousse a smart pot?',
        a: 'It can host a digital companion, but it is not an app-connected sensor pot. There is no Wi‑Fi and no soil probe.',
      },
      {
        q: 'Can I use only the pot?',
        a: 'Yes. Model A — Core is a complete planter. Screen is optional.',
      },
    ],
    cta: { label: 'Meet the modules', href: '/#shop' },
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
