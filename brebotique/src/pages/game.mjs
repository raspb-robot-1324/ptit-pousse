import { site } from '../content/site.mjs';
import { html, esc, phTag, icon, lines, sectionHead, btn } from '../templates/ui.mjs';

function field(t) {
  const L = (fr, en) => esc(t({ fr, en }));
  return `<svg class="field" viewBox="0 0 600 360" role="img" aria-labelledby="field-title field-desc">
    <title id="field-title">${L('Schéma du terrain de jeu', 'Game field diagram')}</title>
    <desc id="field-desc">${L('Vue de dessus d’un terrain rectangulaire avec une zone de départ à chaque extrémité, une zone centrale et quatre zones de pointage.', 'Top view of a rectangular field with a starting zone at each end, a central zone and four scoring zones.')}</desc>
    <defs><pattern id="field-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" class="bp-gridline"/></pattern></defs>
    <rect x="10" y="10" width="580" height="340" rx="6" class="field__border"/>
    <rect x="10" y="10" width="580" height="340" rx="6" fill="url(#field-grid)"/>
    <g class="field__zone field__zone--start"><rect x="10" y="130" width="80" height="100"/><text x="50" y="186">A</text></g>
    <g class="field__zone field__zone--start"><rect x="510" y="130" width="80" height="100"/><text x="550" y="186">B</text></g>
    <g class="field__zone field__zone--center"><circle cx="300" cy="180" r="62"/><circle cx="300" cy="180" r="34" class="field__thin"/><text x="300" y="186">C</text></g>
    <g class="field__zone field__zone--score">
      <rect x="160" y="30" width="80" height="60"/><rect x="360" y="30" width="80" height="60"/>
      <rect x="160" y="270" width="80" height="60"/><rect x="360" y="270" width="80" height="60"/>
      <text x="200" y="66">1</text><text x="400" y="66">2</text><text x="200" y="306">3</text><text x="400" y="306">4</text>
    </g>
    <path d="M300 10V118M300 242V350" class="field__thin field__dash"/>
  </svg>`;
}

const legend = [
  { k: 'A · B', v: { fr: 'Zones de départ : chaque robot commence la manche dans l’une des deux zones.', en: 'Starting zones: each robot starts the heat in one of the two zones.' } },
  { k: 'C', v: { fr: 'Zone centrale où se trouvent les éléments de jeu au départ.', en: 'Central zone where the game elements sit at the start.' } },
  { k: '1–4', v: { fr: 'Zones de pointage où l’on dépose les éléments pour marquer des points.', en: 'Scoring zones where elements are placed to score points.' } },
];

const phases = [
  { time: '0:00', title: { fr: 'Départ', en: 'Start' }, text: { fr: 'Les robots quittent leur zone de départ au signal de l’arbitre.', en: 'Robots leave their starting zone at the referee’s signal.' } },
  { time: '0:30', title: { fr: 'Collecte', en: 'Collecting' }, text: { fr: 'Les alliances récupèrent les éléments de jeu au centre du terrain.', en: 'Alliances collect game elements from the centre of the field.' } },
  { time: '2:30', title: { fr: 'Pointage', en: 'Scoring' }, text: { fr: 'Les éléments sont déposés dans les zones de pointage.', en: 'Elements are placed in the scoring zones.' } },
  { time: '4:30', title: { fr: 'Fin de manche', en: 'Endgame' }, text: { fr: 'Dernières secondes pour sécuriser des points bonus.', en: 'Final seconds to secure bonus points.' } },
  { time: '5:00', title: { fr: 'Arrêt', en: 'Stop' }, text: { fr: 'Les robots s’immobilisent et les arbitres comptent les points.', en: 'Robots stop and the referees count the points.' } },
];

const scoring = [
  { a: { fr: 'Élément déposé dans une zone de pointage', en: 'Element placed in a scoring zone' }, p: '+5' },
  { a: { fr: 'Élément empilé sur un autre', en: 'Element stacked on another' }, p: '+10' },
  { a: { fr: 'Robot stationné dans la zone centrale à la fin', en: 'Robot parked in the central zone at the end' }, p: '+15' },
  { a: { fr: 'Contact interdit avec un robot adverse', en: 'Illegal contact with an opposing robot' }, p: '−10' },
];

const rounds = [
  { fr: 'Préliminaires', en: 'Preliminaries' },
  { fr: 'Élimination', en: 'Knock-out' },
  { fr: 'Quarts de finale', en: 'Quarterfinals' },
  { fr: 'Demi-finales', en: 'Semi-finals' },
  { fr: 'Finale', en: 'Finals' },
];

const glossary = [
  { k: { fr: 'Manche', en: 'Heat' }, v: { fr: 'Un match de 5 minutes entre deux alliances.', en: 'A 5-minute match between two alliances.' } },
  { k: { fr: 'Alliance', en: 'Alliance' }, v: { fr: 'Deux équipes qui jouent ensemble le temps d’une manche. Les partenaires changent à chaque manche préliminaire.', en: 'Two teams playing together for one heat. Partners change every preliminary heat.' } },
  { k: { fr: 'Pilote', en: 'Driver' }, v: { fr: 'L’élève qui contrôle le robot à distance pendant la manche.', en: 'The student who controls the robot remotely during the heat.' } },
  { k: { fr: 'Élément de jeu', en: 'Game element' }, v: { fr: 'Un objet du terrain que les robots manipulent pour marquer des points.', en: 'A field object that robots handle to score points.' } },
  { k: { fr: 'Pénalité', en: 'Penalty' }, v: { fr: 'Points retirés pour une action interdite par le règlement.', en: 'Points removed for an action the rulebook forbids.' } },
];

const faq = [
  { q: { fr: 'Faut-il connaître la robotique pour suivre un match?', en: 'Do I need to know robotics to follow a match?' }, a: { fr: 'Non. Retenez simplement que chaque alliance essaie de déposer le plus d’éléments possible dans les zones de pointage en 5 minutes.', en: 'No. Just remember that each alliance tries to place as many elements as possible in the scoring zones in 5 minutes.' } },
  { q: { fr: 'Pourquoi les partenaires changent-ils?', en: 'Why do partners change?' }, a: { fr: 'Les alliances aléatoires obligent chaque équipe à bien communiquer avec des inconnus, une habileté que la CRC valorise.', en: 'Random alliances force every team to communicate well with strangers, a skill CRC values.' } },
  { q: { fr: 'Le robot est-il autonome?', en: 'Is the robot autonomous?' }, a: { fr: 'Il est surtout piloté à distance, mais certaines actions peuvent être automatisées par la programmation.', en: 'It is mostly remote-controlled, but some actions can be automated through programming.' } },
  { q: { fr: 'Où trouver le règlement complet?', en: 'Where can I find the full rulebook?' }, a: { fr: 'Le règlement officiel est publié par CRC Robotique sur son site Web.', en: 'The official rulebook is published by CRC Robotics on its website.' } },
];

export function renderGame(ctx) {
  const { t, href } = ctx;
  return html`
${ctx.pageHero({
  num: '03',
  kicker: { fr: 'Le jeu · Aqua 2027', en: 'The game · Aqua 2027' },
  title: [{ fr: 'Cinq minutes', en: 'Five minutes' }, { fr: 'pour tout donner.', en: 'to give it all.' }],
  intro: { fr: 'Jamais vu un match de robotique? Cette page explique le jeu Aqua 2027 de A à Z, sans jargon.', en: 'Never seen a robotics match? This page explains the Aqua 2027 game from A to Z, without jargon.' },
  links: [
    { href: '#basics', label: { fr: 'L’essentiel', en: 'The basics' } },
    { href: '#field', label: { fr: 'Le terrain', en: 'The field' } },
    { href: '#scoring', label: { fr: 'Pointage', en: 'Scoring' } },
    { href: '#tournament', label: { fr: 'Tournoi', en: 'Tournament' } },
  ],
})}

<section class="sec" id="basics" aria-labelledby="basics-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'A', kicker: { fr: 'L’essentiel', en: 'The basics' }, title: { fr: 'Le jeu en 30 secondes', en: 'The game in 30 seconds' }, id: 'basics-title' })}
    <ul class="basics">
      <li class="basic" data-reveal><span class="basic__big">2<small>×</small>2</span><h3 class="h3">${t({ fr: 'Deux contre deux', en: 'Two against two' })}</h3><p>${t({ fr: 'Chaque manche oppose deux alliances de deux robots. Les partenaires sont choisis au hasard.', en: 'Each heat pits two alliances of two robots against each other. Partners are drawn at random.' })}</p></li>
      <li class="basic" data-reveal style="--i:1"><span class="basic__big">5:00</span><h3 class="h3">${t({ fr: 'Cinq minutes', en: 'Five minutes' })}</h3><p>${t({ fr: 'Une manche dure exactement cinq minutes, du signal de départ à l’arrêt des robots.', en: 'A heat lasts exactly five minutes, from the start signal until the robots stop.' })}</p></li>
      <li class="basic" data-reveal style="--i:2"><span class="basic__big">${icon('plus')}</span><h3 class="h3">${t({ fr: 'Marquer des points', en: 'Score points' })}</h3><p>${t({ fr: 'Les robots déplacent des éléments de jeu vers des zones de pointage. L’alliance avec le plus de points gagne.', en: 'Robots move game elements into scoring zones. The alliance with the most points wins.' })} ${phTag(t)}</p></li>
    </ul>
  </div>
</section>

<section class="sec sec--blueprint" id="field" aria-labelledby="field-heading">
  <div class="wrap">
    ${sectionHead(t, { num: 'B', kicker: { fr: 'Le terrain', en: 'The field' }, title: { fr: 'Le terrain, vu de haut', en: 'The field, from above' }, id: 'field-heading' })}
    <p>${phTag(t, { fr: 'Schéma provisoire : à remplacer par le terrain officiel', en: 'Placeholder diagram: replace with the official field' })}</p>
    <div class="field-wrap">
      <div class="field-wrap__svg" data-reveal="clip">${field(t)}</div>
      <dl class="legend">
        ${legend.map((l, i) => `<div class="legend__row" data-reveal style="--i:${i}"><dt>${l.k}</dt><dd>${t(l.v)}</dd></div>`).join('')}
      </dl>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="flow-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'C', kicker: { fr: 'Déroulement', en: 'Match flow' }, title: { fr: 'Une manche, minute par minute', en: 'A heat, minute by minute' }, id: 'flow-title' })}
    <p>${phTag(t)}</p>
    <ol class="phases" data-phases>
      <li class="phases__rail" aria-hidden="true"><span></span></li>
      ${phases.map((p, i) => html`<li class="phase" data-reveal style="--i:${i}">
        <p class="phase__time">${p.time}</p>
        <h3 class="h3">${t(p.title)}</h3>
        <p>${t(p.text)}</p>
      </li>`)}
    </ol>
  </div>
</section>

<section class="sec" id="scoring" aria-labelledby="scoring-title">
  <div class="wrap two-col">
    <div>
      ${sectionHead(t, { num: 'D', kicker: { fr: 'Pointage', en: 'Scoring' }, title: { fr: 'Comment on marque', en: 'How to score' }, id: 'scoring-title',
        intro: { fr: 'Le tableau ci-contre résume les principales façons de gagner ou de perdre des points pendant une manche.', en: 'The table summarises the main ways to win or lose points during a heat.' } })}
      <p>${phTag(t, { fr: 'Valeurs provisoires', en: 'Placeholder values' })}</p>
    </div>
    <div class="table-wrap" data-reveal tabindex="0" role="region" aria-labelledby="score-caption">
      <table class="score-table">
        <caption class="sr-only" id="score-caption">${t({ fr: 'Points par action', en: 'Points per action' })}</caption>
        <thead><tr><th scope="col">${t({ fr: 'Action', en: 'Action' })}</th><th scope="col">${t({ fr: 'Points', en: 'Points' })}</th></tr></thead>
        <tbody>${scoring.map((s) => `<tr><td>${t(s.a)}</td><td class="score-table__pts${s.p.startsWith('−') ? ' is-neg' : ''}">${s.p}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="sec sec--deep" id="tournament" aria-labelledby="tournament-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'E', kicker: { fr: 'Le tournoi', en: 'The tournament' }, title: { fr: 'Cinq rondes jusqu’au titre', en: 'Five rounds to the title' }, id: 'tournament-title',
      intro: { fr: 'Pendant les préliminaires, chaque équipe joue plusieurs manches avec des partenaires différents. Les meilleures équipes avancent ensuite dans un tableau à élimination.', en: 'During the preliminaries, each team plays several heats with different partners. The best teams then advance through an elimination bracket.' } })}
    <ol class="rounds">
      ${rounds.map((r, i) => `<li class="round" data-reveal style="--i:${i}"><span class="round__n" aria-hidden="true">${i + 1}</span><span class="round__name">${t(r)}</span></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="glossary-title">
  <div class="wrap two-col">
    <div>
      ${sectionHead(t, { num: 'F', kicker: { fr: 'Lexique', en: 'Glossary' }, title: { fr: 'Les mots du jeu', en: 'Game vocabulary' }, id: 'glossary-title' })}
      <dl class="glossary">
        ${glossary.map((g) => `<div class="glossary__row" data-reveal><dt>${t(g.k)}</dt><dd>${t(g.v)}</dd></div>`).join('')}
      </dl>
    </div>
    <div>
      <h2 class="h3 faq-title">${t({ fr: 'Questions fréquentes', en: 'Frequently asked questions' })}</h2>
      <div class="faq">
        ${faq.map((f) => `<details class="faq__item" data-reveal><summary>${t(f.q)}<span class="faq__icon" aria-hidden="true">${icon('plus')}</span></summary><p>${t(f.a)}</p></details>`).join('')}
      </div>
      <p class="faq-more">${btn(t(site.crcEventUrl), t({ fr: 'Page officielle d’Aqua 2027', en: 'Official Aqua 2027 page' }), { variant: 'dark', external: true, t })}</p>
    </div>
  </div>
</section>

<section class="sec next-links" aria-labelledby="next-title">
  <div class="wrap next-links__in">
    <h2 class="h2" id="next-title">${lines([t({ fr: 'Qui organise', en: 'Who runs' }), t({ fr: 'la compétition?', en: 'the competition?' })])}</h2>
    <p data-reveal>${btn(href('crc'), t({ fr: 'Découvrir la CRC', en: 'Discover CRC' }))}</p>
  </div>
</section>`;
}
