import { html, esc, phTag, icon, lines, sectionHead, btn } from '../templates/ui.mjs';

// Placeholder percentages and notes: update them as the season advances.
export const components = [
  {
    id: 'game', pct: 55,
    name: { fr: 'Jeu robotique', en: 'Robot game' },
    now: { fr: 'Le robot complète deux des tâches du jeu de façon fiable en manche d’essai.', en: 'The robot reliably completes two of the game tasks in practice heats.' },
    next: { fr: 'Entraîner les pilotes sur des manches complètes de 5 minutes.', en: 'Train the drivers on full 5-minute heats.' },
  },
  {
    id: 'design', pct: 80,
    name: { fr: 'Conception du robot', en: 'Robot design' },
    now: { fr: 'Le modèle CAO de la version 3 est terminé et le rapport de conception est rédigé à 70 %.', en: 'The version 3 CAD model is complete and the design report is 70% written.' },
    next: { fr: 'Finaliser les mises en plan et le rapport.', en: 'Finish the blueprints and the report.' },
  },
  {
    id: 'build', pct: 60,
    name: { fr: 'Construction du robot', en: 'Robot construction' },
    now: { fr: 'Châssis et propulsion assemblés; le mécanisme de préhension est en fabrication.', en: 'Chassis and drive assembled; the gripping mechanism is being built.' },
    next: { fr: 'Gestion des fils et inspection de sécurité.', en: 'Cable management and safety inspection.' },
  },
  {
    id: 'kiosk', pct: 40,
    name: { fr: 'Kiosque', en: 'Kiosk' },
    now: { fr: 'Maquette à l’échelle approuvée; la structure est coupée.', en: 'Scale model approved; the structure has been cut.' },
    next: { fr: 'Peinture, éclairage et répétition de la présentation.', en: 'Painting, lighting and pitch rehearsal.' },
  },
  {
    id: 'prog', pct: 65,
    name: { fr: 'Programmation', en: 'Programming' },
    now: { fr: 'Contrôles du pilote terminés; routine autonome en test.', en: 'Driver controls done; autonomous routine in testing.' },
    next: { fr: 'Ateliers hebdomadaires pour le défi de programmation Python.', en: 'Weekly workshops for the Python programming challenge.' },
  },
  {
    id: 'video', pct: 35,
    name: { fr: 'Vidéo de présentation', en: 'Game video' },
    now: { fr: 'Scénario et plan de tournage terminés.', en: 'Script and shot list complete.' },
    next: { fr: 'Tournage au terrain d’essai, puis montage bilingue.', en: 'Filming on the practice field, then bilingual edit.' },
  },
  {
    id: 'tuto', pct: 30,
    name: { fr: 'Vidéo tutoriel', en: 'Tutorial video' },
    now: { fr: 'Sujet choisi et plan de leçon rédigé.', en: 'Topic chosen and lesson plan written.' },
    next: { fr: 'Enregistrement de la narration dans les deux langues.', en: 'Record the narration in both languages.' },
  },
  {
    id: 'web', pct: 70,
    name: { fr: 'Conception du site Web', en: 'Website design' },
    now: { fr: 'Structure, design et accessibilité en place; les photos arrivent.', en: 'Structure, design and accessibility in place; photos are coming.' },
    next: { fr: 'Tests sur tous les navigateurs et validation HTML et CSS.', en: 'Cross-browser testing and HTML and CSS validation.' },
  },
  {
    id: 'journalism', pct: 25,
    name: { fr: 'Journalisme Web', en: 'Website journalism' },
    now: { fr: 'Deux articles en révision.', en: 'Two articles under review.' },
    next: { fr: 'Publier un article par semaine jusqu’à la compétition.', en: 'Publish one article a week until the competition.' },
  },
];

const roadblocks = [
  {
    tag: { fr: 'Mécanique', en: 'Mechanical' },
    problem: { fr: 'Le bras pliait sous la charge', en: 'The arm bent under load' },
    story: {
      fr: 'Notre premier bras en aluminium mince fléchissait dès qu’il soulevait un élément de jeu, ce qui faisait tout tomber.',
      en: 'Our first thin aluminum arm flexed as soon as it lifted a game element, dropping everything.',
    },
    fix: {
      fr: 'Nous avons ajouté une poutre en triangle et déplacé le moteur près du pivot. Le bras est plus léger et ne plie plus.',
      en: 'We added a triangular brace and moved the motor closer to the pivot. The arm is lighter and no longer bends.',
    },
    lesson: { fr: 'Tester avec une vraie charge dès le premier prototype.', en: 'Test with a real load from the very first prototype.' },
  },
  {
    tag: { fr: 'Électrique', en: 'Electrical' },
    problem: { fr: 'Des pertes de connexion en plein match', en: 'Connection drops mid-match' },
    story: {
      fr: 'Le robot s’arrêtait parfois quelques secondes. Le coupable : un connecteur d’alimentation qui vibrait.',
      en: 'The robot sometimes froze for a few seconds. The culprit: a vibrating power connector.',
    },
    fix: {
      fr: 'Nous avons remplacé les connecteurs, ajouté des serre-câbles et créé une liste de vérification avant chaque manche.',
      en: 'We replaced the connectors, added cable ties and created a checklist used before every heat.',
    },
    lesson: { fr: 'Une liste de vérification évite les mauvaises surprises.', en: 'A checklist prevents nasty surprises.' },
  },
  {
    tag: { fr: 'Programmation', en: 'Programming' },
    problem: { fr: 'Une routine autonome imprévisible', en: 'An unpredictable autonomous routine' },
    story: {
      fr: 'Le robot ne s’arrêtait jamais au même endroit, car la vitesse des moteurs baissait avec la batterie.',
      en: 'The robot never stopped in the same place, because motor speed dropped as the battery drained.',
    },
    fix: {
      fr: 'Nous utilisons maintenant les encodeurs des roues pour mesurer la distance réelle parcourue plutôt que le temps.',
      en: 'We now use wheel encoders to measure the real distance travelled instead of relying on time.',
    },
    lesson: { fr: 'Mesurer plutôt que deviner.', en: 'Measure instead of guessing.' },
  },
  {
    tag: { fr: 'Organisation', en: 'Organisation' },
    problem: { fr: 'Quarante personnes, un seul atelier', en: 'Forty people, one workshop' },
    story: {
      fr: 'Au début de la saison, trop de monde voulait utiliser l’atelier en même temps et le travail avançait lentement.',
      en: 'Early in the season, too many people wanted the workshop at the same time and work moved slowly.',
    },
    fix: {
      fr: 'Nous avons créé un horaire par sous-équipe et un tableau de tâches partagé, mis à jour chaque semaine.',
      en: 'We created a schedule per sub-team and a shared task board, updated every week.',
    },
    lesson: { fr: 'Une bonne organisation vaut un outil de plus.', en: 'Good organisation is worth an extra tool.' },
  },
];

export function renderProgress(ctx) {
  const { t, href } = ctx;
  return html`
${ctx.pageHero({
  num: '02',
  kicker: { fr: 'Progression', en: 'Progress' },
  title: [{ fr: 'Pas à pas,', en: 'Step by step,' }, { fr: 'volet par volet.', en: 'part by part.' }],
  intro: { fr: 'Où en est chaque volet de la compétition, ce qui reste à faire, et les obstacles que nous avons appris à surmonter.', en: 'Where each competition component stands, what is left to do, and the roadblocks we learned to overcome.' },
})}

<section class="sec" aria-labelledby="components-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'A', kicker: { fr: 'Tableau de bord', en: 'Dashboard' }, title: { fr: 'Les neuf volets', en: 'The nine components' }, id: 'components-title',
      intro: { fr: 'Chaque volet est évalué séparément par les juges de la CRC. Voici notre avancement en date d’aujourd’hui.', en: 'Each component is evaluated separately by the CRC judges. Here is where we stand today.' } })}
    <p>${phTag(t, { fr: 'Données provisoires', en: 'Placeholder data' })}</p>
    <ul class="comp-grid">
      ${components.map((c, i) => html`<li class="comp" data-reveal style="--i:${i % 3}">
        <div class="comp__ring" style="--p:${c.pct}" role="img" aria-label="${esc(t({ fr: `${c.pct} % terminé`, en: `${c.pct}% complete` }))}">
          <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false"><circle class="comp__ring-bg" cx="18" cy="18" r="15.9155"/><circle class="comp__ring-fg" cx="18" cy="18" r="15.9155"/></svg>
          <span aria-hidden="true">${c.pct}<small>%</small></span>
        </div>
        <h3 class="h3">${t(c.name)}</h3>
        <dl class="comp__dl">
          <dt>${t({ fr: 'Aujourd’hui', en: 'Today' })}</dt><dd>${t(c.now)}</dd>
          <dt>${t({ fr: 'Prochaine étape', en: 'Next step' })}</dt><dd>${t(c.next)}</dd>
        </dl>
      </li>`)}
    </ul>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="roadblocks-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'B', kicker: { fr: 'Obstacles', en: 'Roadblocks' }, title: [{ fr: 'Ce qui a cassé,', en: 'What broke,' }, { fr: 'et comment on l’a réparé.', en: 'and how we fixed it.' }], id: 'roadblocks-title',
      intro: { fr: 'Chaque échec nous a appris quelque chose. Voici les principaux obstacles de la saison et la démarche suivie pour les surmonter.', en: 'Every failure taught us something. Here are the season’s main roadblocks and how we worked through them.' } })}
    <p>${phTag(t, { fr: 'Exemples provisoires', en: 'Placeholder examples' })}</p>
    <ol class="roadblocks">
      ${roadblocks.map((r, i) => html`<li class="roadblock" data-reveal>
        <div class="roadblock__head">
          <span class="roadblock__num" aria-hidden="true">0${i + 1}</span>
          <p class="roadblock__tag">${t(r.tag)}</p>
          <h3 class="h3">${t(r.problem)}</h3>
        </div>
        <div class="roadblock__body">
          <div class="roadblock__col"><h4 class="roadblock__label">${t({ fr: 'Le problème', en: 'The problem' })}</h4><p>${t(r.story)}</p></div>
          <div class="roadblock__col"><h4 class="roadblock__label">${icon('wrench')}${t({ fr: 'Notre solution', en: 'Our solution' })}</h4><p>${t(r.fix)}</p></div>
          <p class="roadblock__lesson"><strong>${t({ fr: 'Leçon retenue :', en: 'Lesson learned:' })}</strong> ${t(r.lesson)}</p>
        </div>
      </li>`)}
    </ol>
  </div>
</section>

<section class="sec next-links" aria-labelledby="next-title">
  <div class="wrap next-links__in">
    <h2 class="h2" id="next-title">${lines([t({ fr: 'Voir le robot', en: 'See the robot' }), t({ fr: 'de plus près.', en: 'up close.' })])}</h2>
    <p data-reveal>${btn(href('robot'), t({ fr: 'Le robot', en: 'The robot' }))}</p>
  </div>
</section>`;
}
