export const LANGS = ['fr', 'en'];

export const site = {
  name: 'Brébotique',
  // Set to the final public URL (e.g. 'https://example.robo-crc.ca') to emit canonical/OG URLs.
  url: '',
  season: 'Aqua 2027',
  competitionStart: '2027-02-17T08:00:00-05:00',
  school: 'Collège Jean-de-Brébeuf',
  address: '3200, chemin de la Côte-Sainte-Catherine, Montréal (Québec) H3T 1C1',
  // Team contact address shown in the footer; left empty so no unverified mailto link ships.
  email: '',
  crcUrl: { fr: 'https://robo-crc.ca/fr', en: 'https://robo-crc.ca/en' },
  crcEventUrl: { fr: 'https://robo-crc.ca/fr/events/2027', en: 'https://robo-crc.ca/en/events/2027' },
  // Turn off once every placeholder has been replaced with real content.
  showPlaceholderBadges: true,
};

export const pages = [
  {
    id: 'home',
    slug: { fr: 'index.html', en: 'index.html' },
    nav: { fr: 'Accueil', en: 'Home' },
    title: { fr: 'Brébotique — Équipe de robotique du Collège Jean-de-Brébeuf', en: 'Brébotique — Collège Jean-de-Brébeuf Robotics Team' },
    description: {
      fr: 'Brébotique, l’équipe de robotique de 40 membres du Collège Jean-de-Brébeuf, en route vers la compétition CRC Aqua 2027.',
      en: 'Brébotique, the 40-member robotics team of Collège Jean-de-Brébeuf, on its way to the CRC Aqua 2027 competition.',
    },
  },
  {
    id: 'robot',
    slug: { fr: 'robot.html', en: 'robot.html' },
    nav: { fr: 'Le robot', en: 'The robot' },
    title: { fr: 'Le robot — Brébotique', en: 'The robot — Brébotique' },
    description: {
      fr: 'Conception, plans, prototypes et construction du robot de Brébotique pour la compétition CRC Aqua 2027.',
      en: 'Design, plans, prototypes and construction of Brébotique’s robot for the CRC Aqua 2027 competition.',
    },
  },
  {
    id: 'progress',
    slug: { fr: 'progression.html', en: 'progress.html' },
    nav: { fr: 'Progression', en: 'Progress' },
    title: { fr: 'Progression — Brébotique', en: 'Progress — Brébotique' },
    description: {
      fr: 'Notre avancement dans chaque volet de la compétition CRC, et les obstacles que nous avons surmontés.',
      en: 'Our progress in every CRC competition component, and the roadblocks we overcame.',
    },
  },
  {
    id: 'game',
    slug: { fr: 'jeu.html', en: 'game.html' },
    nav: { fr: 'Le jeu', en: 'The game' },
    title: { fr: 'Le jeu Aqua 2027 expliqué — Brébotique', en: 'The Aqua 2027 game explained — Brébotique' },
    description: {
      fr: 'Les règles du jeu CRC Aqua 2027 expliquées simplement : terrain, déroulement d’une manche, pointage et tournoi.',
      en: 'The CRC Aqua 2027 game rules explained simply: field, match flow, scoring and tournament.',
    },
  },
  {
    id: 'crc',
    slug: { fr: 'crc.html', en: 'crc.html' },
    nav: { fr: 'La CRC', en: 'The CRC' },
    title: { fr: 'La compétition CRC Robotique — Brébotique', en: 'The CRC Robotics Competition — Brébotique' },
    description: {
      fr: 'Qu’est-ce que la compétition CRC Robotique? Histoire, volets évalués et dates clés de la saison Aqua 2027.',
      en: 'What is the CRC Robotics Competition? History, evaluated components and key dates of the Aqua 2027 season.',
    },
  },
  {
    id: 'team',
    slug: { fr: 'equipe.html', en: 'team.html' },
    nav: { fr: 'Équipe', en: 'Team' },
    title: { fr: 'L’équipe — Brébotique', en: 'The team — Brébotique' },
    description: {
      fr: 'Les 40 élèves, enseignants et mentors de Brébotique, et la contribution de chacun.',
      en: 'The 40 students, teachers and mentors of Brébotique, and what each of them contributes.',
    },
  },
  {
    id: 'media',
    slug: { fr: 'videos.html', en: 'videos.html' },
    nav: { fr: 'Vidéos', en: 'Videos' },
    title: { fr: 'Vidéo et tutoriel — Brébotique', en: 'Video and tutorial — Brébotique' },
    description: {
      fr: 'La vidéo de présentation du jeu et le tutoriel de Brébotique pour la saison CRC Aqua 2027.',
      en: 'Brébotique’s game video and tutorial for the CRC Aqua 2027 season.',
    },
  },
  {
    id: 'ai',
    slug: { fr: 'ia.html', en: 'ai.html' },
    nav: { fr: 'IA', en: 'AI' },
    title: { fr: 'Utilisation de l’IA et crédits — Brébotique', en: 'AI usage and credits — Brébotique' },
    description: {
      fr: 'Comment l’intelligence artificielle a été utilisée pour produire ce site, et crédits des ressources.',
      en: 'How artificial intelligence was used to produce this website, and resource credits.',
    },
  },
];
