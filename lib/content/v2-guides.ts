import type { Locale } from '@/lib/i18n/ui';
import type { ShareImage } from '@/lib/seo';
import type { PhotoName } from '@/lib/content/v2-photos';

/** The guides, in both languages. */
export interface V2Section {
  heading: string;
  paragraphs: string[];
  list?: string[];
  /** Header row first. */
  table?: string[][];
  photo?: PhotoName;
  photoAlt?: string;
}
export interface V2Guide {
  slug: Exclude<ShareImage, 'home' | 'core' | 'screen' | 'about'>;
  ground: 'sky' | 'sun' | 'pink';
  photo: PhotoName;
  photoAlt: string;
  title: string;
  description: string;
  intro: string[];
  sections: V2Section[];
  faq: { q: string; a: string }[];
}

const en: V2Guide[] = [
  {
    slug: 'watering-without-an-app',
    ground: 'sky',
    photo: 'sill',
    photoAlt: 'Two P’tit Pousse pots on a sunny windowsill, one with a smiling display and one with tulips',
    title: 'How to water with a wick',
    description: 'Fill the base, and cotton rope carries the water up to the roots. No sensor, no schedule.',
    intro: [
      'Most “smart” plant products treat forgetting as a software problem. That works until the sensor drifts, the battery dies midweek, or you mute the alerts.',
      'There is a simpler way. Keep water under the plant and let a cotton wick move it.',
    ],
    sections: [
      {
        heading: 'What a wick does',
        paragraphs: [
          'Cotton rope runs through holes in the pot’s floor, from the water in the base up into the soil. The rope pulls water upward the way a paper towel does. This is called capillary action.',
          'There is nothing to calibrate and nothing to update. Each pot keeps its own water, even when several are joined.',
        ],
        photo: 'cut-open',
        photoAlt: 'The pot lifted off its base, with two cotton wicks hanging below it',
      },
      {
        heading: 'Two ways to fill it',
        paragraphs: ['One fill lasts an average plant 30 to 40 days. When it runs low, pick whichever is easier:'],
        list: [
          'Pour water into one of the holes in the rim. It runs down inside the wall to the base.',
          'Unscrew the base, fill it at the sink and screw it back on. The plant and soil stay in the pot.',
        ],
        photo: 'rim',
        photoAlt: 'Water pouring into the hole in the corner of the pot’s rim',
      },
      {
        heading: 'Why soil sensors disappoint',
        paragraphs: [
          'A probe only knows about the soil touching it. Dry pockets, uneven watering and mineral buildup all skew the reading, and many cheap sensors drift or corrode after a few months.',
          'Once a reminder is wrong a few times, you learn to ignore it.',
        ],
      },
      {
        heading: 'Finding your rhythm',
        paragraphs: [
          'How long a full base lasts depends on your plant and your light. Check it now and then for the first two or three fills, and you will know when to top it up.',
          'If you have a Screen, its app uses Bluetooth and Wi-Fi for faces, time, weather and AI chat. The wick keeps watering when you are offline.',
        ],
      },
    ],
    faq: [
      { q: 'Do joined pots share water?', a: 'No. Each pot has its own base and its own wick. The rails only hold the pots together.' },
      { q: 'Is this a moisture sensor pot?', a: 'No. There is no probe in the soil and no timer. Water moves up the cotton by itself.' },
    ],
  },
  {
    slug: 'desk-plants-small-spaces',
    ground: 'sun',
    photo: 'desk',
    photoAlt: 'A Screen pot on an orange desk beside pencils, a notebook and a stack of books',
    title: 'Desk plants for small spaces',
    description: 'Measure the surface, follow the light, and choose a pot you can fill without moving the plant.',
    intro: [
      'A desk plant fails for boring reasons. The pot is too wide, the saucer stains the wood, or the plant outgrows the only sunny corner you have.',
      'Start with space and light. Pick the pot’s personality after you know it fits.',
    ],
    sections: [
      {
        heading: 'Measure the surface first',
        paragraphs: [
          'Leave room for a laptop, a lamp or a notebook. A planter that looks modest in a shop can take over a small desk.',
          'P’tit Pousse pots join side by side. Start with one Core, and add another only if you have the room.',
        ],
      },
      {
        heading: 'Then follow the light',
        paragraphs: [
          'An east or south sill, or a desk within a metre of a bright window, suits most beginner plants.',
          'Light moves with the seasons. You can undock a small pot and carry it to a better spot.',
        ],
        photo: 'shelf',
        photoAlt: 'Two pots on a pink shelf between rows of books',
      },
      {
        heading: 'Keep the water contained',
        paragraphs: ['In a rented room, a leaking saucer is a real problem. Here the water stays in a screw-on base under the pot.'],
        list: [
          'Pour into a rim hole, or unscrew the base and fill it at the sink.',
          'One fill lasts an average plant 30 to 40 days.',
          'Pots join side by side. They never stack.',
        ],
      },
      {
        heading: 'Good spots',
        paragraphs: ['Windowsills, shallow shelves, bedside tables and kitchen ledges with morning light all work well. Avoid the deep shade behind a monitor unless you chose a true low-light plant.'],
        photo: 'bedside',
        photoAlt: 'A Screen pot with a sleepy face beside a glowing lamp in the evening',
      },
    ],
    faq: [
      { q: 'Can I stack pots to save space?', a: 'No. Pots join side by side only. Line them up, or keep a single Core.' },
      { q: 'Can I start with one pot?', a: 'Yes. Core works on its own. Screen joins the same rails when it launches.' },
    ],
  },
  {
    slug: 'modular-planter-vs-smart-pot',
    ground: 'pink',
    photo: 'shelf',
    photoAlt: 'A plain Core and a Screen with a smiling display side by side on a pink shelf',
    title: 'Modular planter or smart pot?',
    description: 'One measures the soil and tells you what to do. The other waters the plant by itself.',
    intro: [
      '“Smart pot” usually means sensors, an app and electronics built into the base. Those pots can show you a lot, but they also bring charging, accounts and reminders.',
      'P’tit Pousse starts from the other end. The watering is mechanical, and the electronics are optional.',
    ],
    sections: [
      {
        heading: 'Side by side',
        paragraphs: ['Neither is right for everyone. Decide which trade-offs you would rather live with.'],
        table: [
          ['', 'Sensor pot', 'P’tit Pousse'],
          ['Watering', 'Tells you when, or pumps', 'A cotton wick draws water up'],
          ['App', 'Usually required', 'Only with a Screen, and optional'],
          ['Electronics', 'Often built into the base', 'Only in Screen, behind a dry wall'],
          ['Charging', 'Common', 'None for Core, USB-C for Screen'],
          ['Water', 'Varies', '30 to 40 days for an average plant, separate for each pot'],
        ],
      },
      {
        heading: 'When something breaks',
        paragraphs: [
          'When a sealed smart base dies, the whole pot is often waste. With P’tit Pousse, the electrical part is the Screen. If its display stops, it still holds soil and water.',
          'Your Core is not affected either way, and a pot made next year should still fit the rails of one made today.',
        ],
        photo: 'cut-duo',
        photoAlt: 'A Core with a snake plant joined to a Screen with a leafy plant',
      },
      {
        heading: 'Which one to buy',
        paragraphs: [
          'Choose a sensor pot if you want dashboards and graphs, and you accept accounts and charging as part of plant care.',
          'Choose P’tit Pousse if you want a pot that looks after the watering between fills, with or without a face.',
        ],
      },
    ],
    faq: [
      { q: 'Is P’tit Pousse a smart pot?', a: 'Core is a plain planter with no electronics. Screen adds a display and an app, but both water the plant with a cotton wick.' },
      { q: 'Can I use only the pot?', a: 'Yes. Core is a complete planter by itself.' },
    ],
  },
];

const fr: V2Guide[] = [
  {
    ...en[0],
    photoAlt: 'Deux pots P’tit Pousse sur un rebord de fenêtre ensoleillé, l’un souriant, l’autre garni de tulipes',
    title: 'Arroser avec une mèche',
    description: 'Remplissez la base et une corde de coton amène l’eau aux racines. Sans capteur ni horaire.',
    intro: [
      'La plupart des produits « intelligents » pour plantes règlent l’oubli avec un logiciel. Ça marche jusqu’à ce que le capteur dérive, que la pile lâche en pleine semaine ou que vous coupiez les alertes.',
      'Il y a plus simple. Gardez de l’eau sous la plante et laissez une mèche en coton la faire monter.',
    ],
    sections: [
      {
        heading: 'Ce que fait la mèche',
        paragraphs: [
          'Une corde de coton passe par des trous au fond du pot, de l’eau de la base jusqu’à la terre. Elle tire l’eau vers le haut, comme un essuie-tout. C’est la capillarité.',
          'Rien à calibrer, rien à mettre à jour. Chaque pot garde sa propre eau, même quand plusieurs sont reliés.',
        ],
        photo: 'cut-open',
        photoAlt: 'Le pot soulevé au-dessus de sa base, avec deux mèches en coton qui dépassent',
      },
      {
        heading: 'Deux façons de remplir',
        paragraphs: ['Un plein dure de 30 à 40 jours pour une plante ordinaire. Quand le niveau baisse, choisissez le plus simple :'],
        list: [
          'Versez l’eau dans un des trous du rebord. Elle descend dans la paroi jusqu’à la base.',
          'Dévissez la base, remplissez-la au robinet et revissez-la. La plante et la terre restent dans le pot.',
        ],
        photo: 'rim',
        photoAlt: 'De l’eau versée dans le trou au coin du rebord du pot',
      },
      {
        heading: 'Les limites des capteurs',
        paragraphs: [
          'Une sonde ne connaît que la terre qui la touche. Les zones sèches, l’arrosage inégal et les dépôts minéraux faussent la lecture, et bien des capteurs bon marché dérivent ou rouillent après quelques mois.',
          'Après quelques fausses alertes, on apprend à les ignorer.',
        ],
      },
      {
        heading: 'Trouver votre rythme',
        paragraphs: [
          'La durée d’un plein dépend de votre plante et de votre lumière. Jetez-y un œil pendant les deux ou trois premiers remplissages, et vous saurez quand en remettre.',
          'Si vous avez un Screen, son appli utilise le Bluetooth et le Wi-Fi pour les visages, l’heure, la météo et l’IA. La mèche continue d’arroser même hors ligne.',
        ],
      },
    ],
    faq: [
      { q: 'Les pots reliés partagent-ils leur eau ?', a: 'Non. Chaque pot a sa base et sa mèche. Les rails servent seulement à tenir les pots ensemble.' },
      { q: 'Est-ce un pot à capteur d’humidité ?', a: 'Non. Il n’y a ni sonde dans la terre ni minuterie. L’eau monte toute seule dans le coton.' },
    ],
  },
  {
    ...en[1],
    photoAlt: 'Un pot Screen sur un bureau orange, avec des crayons, un cahier et une pile de livres',
    title: 'Des plantes pour petits espaces',
    description: 'Mesurez la surface, suivez la lumière et choisissez un pot qui se remplit sans déplacer la plante.',
    intro: [
      'Une plante de bureau échoue pour des raisons banales. Le pot est trop large, la soucoupe tache le bois ou la plante devient trop grande pour votre seul coin ensoleillé.',
      'Commencez par l’espace et la lumière. Le style du pot vient après.',
    ],
    sections: [
      {
        heading: 'Mesurez d’abord',
        paragraphs: [
          'Gardez de la place pour un portable, une lampe ou un cahier. Un pot qui semble modeste en magasin peut envahir un petit bureau.',
          'Les pots P’tit Pousse se relient côte à côte. Commencez avec un Core et ajoutez-en un autre si vous avez la place.',
        ],
      },
      {
        heading: 'Suivez la lumière',
        paragraphs: [
          'Un rebord à l’est ou au sud, ou un bureau à moins d’un mètre d’une fenêtre claire, convient à la plupart des plantes pour débuter.',
          'La lumière change avec les saisons. Un petit pot se détache et se déplace facilement.',
        ],
        photo: 'shelf',
        photoAlt: 'Deux pots sur une tablette rose entre des rangées de livres',
      },
      {
        heading: 'Gardez l’eau au bon endroit',
        paragraphs: ['En appartement, une soucoupe qui coule est un vrai problème. Ici, l’eau reste dans une base vissée sous le pot.'],
        list: [
          'Versez dans un trou du rebord, ou dévissez la base et remplissez-la au robinet.',
          'Un plein dure de 30 à 40 jours pour une plante ordinaire.',
          'Les pots se relient côte à côte. Ils ne s’empilent pas.',
        ],
      },
      {
        heading: 'Les bons endroits',
        paragraphs: ['Rebords de fenêtre, tablettes étroites, tables de chevet et comptoirs avec la lumière du matin conviennent bien. Évitez l’ombre derrière un écran, sauf pour une vraie plante d’ombre.'],
        photo: 'bedside',
        photoAlt: 'Un pot Screen au visage endormi à côté d’une lampe allumée, le soir',
      },
    ],
    faq: [
      { q: 'Peut-on empiler les pots ?', a: 'Non. Ils se relient seulement côte à côte. Alignez-les ou gardez un seul Core.' },
      { q: 'Peut-on commencer avec un seul pot ?', a: 'Oui. Le Core fonctionne seul. Le Screen se fixera aux mêmes rails à sa sortie.' },
    ],
  },
  {
    ...en[2],
    photoAlt: 'Un Core et un Screen souriant côte à côte sur une tablette rose',
    title: 'Pot modulaire ou pot intelligent ?',
    description: 'L’un mesure la terre et vous dit quoi faire. L’autre arrose la plante tout seul.',
    intro: [
      'Un « pot intelligent », c’est souvent des capteurs, une appli et de l’électronique dans la base. Ces pots en disent beaucoup, mais ils demandent aussi des recharges, des comptes et des rappels.',
      'P’tit Pousse part de l’autre côté. L’arrosage est mécanique et l’électronique est facultative.',
    ],
    sections: [
      {
        heading: 'Côte à côte',
        paragraphs: ['Aucun des deux ne convient à tout le monde. Choisissez les compromis qui vous dérangent le moins.'],
        table: [
          ['', 'Pot à capteurs', 'P’tit Pousse'],
          ['Arrosage', 'Vous avertit, ou pompe l’eau', 'Une mèche en coton fait monter l’eau'],
          ['Appli', 'Souvent obligatoire', 'Avec le Screen seulement, facultative'],
          ['Électronique', 'Souvent dans la base', 'Dans le Screen seulement, au sec'],
          ['Recharge', 'Fréquente', 'Aucune pour le Core, USB-C pour le Screen'],
          ['Eau', 'Variable', 'De 30 à 40 jours pour une plante ordinaire, propre à chaque pot'],
        ],
      },
      {
        heading: 'Quand quelque chose brise',
        paragraphs: [
          'Quand une base intelligente scellée lâche, tout le pot finit souvent aux rebuts. Chez P’tit Pousse, la partie électrique est le Screen. Si son écran s’éteint, il garde quand même la terre et l’eau.',
          'Votre Core n’est pas touché, et un pot fait l’an prochain devrait encore se fixer aux rails de celui d’aujourd’hui.',
        ],
        photo: 'cut-duo',
        photoAlt: 'Un Core avec une sansevière, relié à un Screen avec une plante feuillue',
      },
      {
        heading: 'Lequel choisir',
        paragraphs: [
          'Prenez un pot à capteurs si vous voulez des tableaux et des graphiques, et que les comptes et les recharges ne vous dérangent pas.',
          'Prenez P’tit Pousse si vous voulez un pot qui s’occupe de l’arrosage entre deux remplissages, avec ou sans visage.',
        ],
      },
    ],
    faq: [
      { q: 'P’tit Pousse est-il un pot intelligent ?', a: 'Le Core est un simple pot, sans électronique. Le Screen ajoute un écran et une appli, mais les deux arrosent la plante avec une mèche en coton.' },
      { q: 'Puis-je utiliser seulement le pot ?', a: 'Oui. Le Core est un pot complet à lui seul.' },
    ],
  },
];

export const v2Guides = (locale: Locale) => (locale === 'fr' ? fr : en);
export const v2Guide = (locale: Locale, slug: string) => v2Guides(locale).find((g) => g.slug === slug);

export function readingMinutes(g: V2Guide) {
  const words = [...g.intro, ...g.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.list ?? []), ...(s.table?.flat() ?? [])]), ...g.faq.flatMap((f) => [f.q, f.a])].join(' ').split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
