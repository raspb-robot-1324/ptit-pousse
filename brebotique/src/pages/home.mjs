import { site } from '../content/site.mjs';
import { members } from '../content/team.mjs';
import { html, esc, ph, phTag, icon, lines, words, sectionHead, btn, blueprintGear } from '../templates/ui.mjs';
import { components } from './progress.mjs';

const steps = [
  {
    title: { fr: 'Analyser le jeu', en: 'Analyse the game' },
    text: {
      fr: 'Dès le lancement, nous décortiquons le règlement, calculons ce qui rapporte le plus de points et choisissons une stratégie.',
      en: 'From kickoff, we break down the rulebook, work out what scores the most points and choose a strategy.',
    },
  },
  {
    title: { fr: 'Esquisser et prototyper', en: 'Sketch and prototype' },
    text: {
      fr: 'Croquis, maquettes en carton et premiers essais : on échoue vite et à peu de frais pour apprendre plus vite.',
      en: 'Sketches, cardboard mock-ups and first trials: we fail fast and cheaply so we can learn faster.',
    },
  },
  {
    title: { fr: 'Modéliser et construire', en: 'Model and build' },
    text: {
      fr: 'Chaque pièce est modélisée en CAO avant d’être coupée, pliée, imprimée en 3D et assemblée à l’atelier.',
      en: 'Every part is modelled in CAD before being cut, bent, 3D-printed and assembled in the workshop.',
    },
  },
  {
    title: { fr: 'Tester et améliorer', en: 'Test and improve' },
    text: {
      fr: 'Des centaines de manches d’essai pour fiabiliser le robot, entraîner les pilotes et peaufiner le code.',
      en: 'Hundreds of practice heats to make the robot reliable, train the drivers and fine-tune the code.',
    },
  },
];

const dates = [
  { date: { fr: '26 oct. 2026', en: 'Oct. 26, 2026' }, title: { fr: 'Lancement de la saison', en: 'Season kickoff' }, text: { fr: 'Dévoilement du jeu Aqua 2027 et du règlement officiel.', en: 'The Aqua 2027 game and official rulebook are revealed.' }, done: true },
  { date: { fr: 'Nov.–déc. 2026', en: 'Nov.–Dec. 2026' }, title: { fr: 'Prototypes et conception', en: 'Prototypes and design' }, text: { fr: 'Stratégie, prototypes et modèle CAO du robot.', en: 'Strategy, prototypes and the robot’s CAD model.' }, done: true },
  { date: { fr: '1er févr. 2027', en: 'Feb. 1, 2027' }, title: { fr: 'Remises préliminaires', en: 'Preliminary submissions' }, text: { fr: 'Remise du site Web, des vidéos et des documents.', en: 'Website, videos and documents are submitted.' } },
  { date: { fr: '17–20 févr. 2027', en: 'Feb. 17–20, 2027' }, title: { fr: 'Compétition Aqua 2027', en: 'Aqua 2027 competition' }, text: { fr: 'Quatre jours de manches, d’évaluations et de finales à Montréal.', en: 'Four days of heats, evaluations and finals in Montréal.' } },
];

export function renderHome(ctx) {
  const { t, href, asset } = ctx;
  const initials = (n) => n.split(/[\s-]+/).map((p) => p[0]).slice(0, 2).join('');
  const strip = members.slice(0, 20).map((m) => `<li><span class="mini-avatar" aria-hidden="true">${initials(m.name)}</span><span>${esc(m.name)}</span></li>`).join('');

  return html`
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__grid" aria-hidden="true"></div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="eyebrow" data-reveal><span class="dot" aria-hidden="true"></span>${site.school} · Montréal</p>
      <h1 class="display" id="hero-title"><span class="sr-only">Brébotique — ${t({ fr: 'club de robotique', en: 'robotics club' })}</span><span aria-hidden="true">${lines(['Bré', 'botique'])}</span></h1>
      <p class="hero__tagline" data-reveal style="--i:2">${t({
        fr: 'Quarante esprits, un seul robot. Nous concevons, construisons et programmons notre machine pour la compétition CRC Aqua 2027.',
        en: 'Forty minds, one robot. We design, build and program our machine for the CRC Aqua 2027 competition.',
      })}</p>
      <div class="hero__ctas" data-reveal style="--i:3">
        ${btn(href('robot'), t({ fr: 'Découvrir le robot', en: 'Discover the robot' }))}
        ${btn(href('team'), t({ fr: 'Rencontrer l’équipe', en: 'Meet the team' }), { variant: 'ghost' })}
      </div>
    </div>
    <div class="hero__visual" data-hero-visual>
      ${blueprintGear({ teeth: 40, cls: 'hero__gear hero__gear--big' })}
      ${blueprintGear({ teeth: 18, cls: 'hero__gear hero__gear--small', spokes: 4 })}
      <img class="hero__logo" src="${asset('assets/img/logo-512.png')}" width="512" height="512" alt="${esc(t({ fr: 'Logo de Brébotique : un engrenage entourant la lettre B', en: 'Brébotique logo: a gear surrounding the letter B' }))}" fetchpriority="high">
      <span class="dim dim--a" aria-hidden="true">Ø 512 — FIG. 01</span>
      <span class="dim dim--b" aria-hidden="true">Z = 40</span>
    </div>
  </div>
  <div class="wrap hero__bar">
    <dl class="hero__facts">
      <div><dt>${t({ fr: 'Saison', en: 'Season' })}</dt><dd>Aqua 2027</dd></div>
      <div><dt>${t({ fr: 'Compétition', en: 'Competition' })}</dt><dd>${t({ fr: '17–20 févr. 2027', en: 'Feb. 17–20, 2027' })}</dd></div>
      <div><dt>${t({ fr: 'Compte à rebours', en: 'Countdown' })}</dt><dd><span data-countdown="${site.competitionStart}" data-label-days="${esc(t({ fr: 'jours', en: 'days' }))}" data-label-done="${esc(t({ fr: 'C’est parti!', en: 'It’s on!' }))}">${t({ fr: 'Février 2027', en: 'February 2027' })}</span></dd></div>
    </dl>
    <a class="scroll-cue" href="#manifesto"><span>${t({ fr: 'Défiler', en: 'Scroll' })}</span><span class="scroll-cue__line" aria-hidden="true"></span></a>
  </div>
</section>

<section class="sec manifesto" id="manifesto" aria-labelledby="manifesto-title">
  <div class="wrap">
    <p class="kicker" data-reveal><span class="kicker__num">01</span>${t({ fr: 'Qui sommes-nous', en: 'Who we are' })}</p>
    <h2 class="sr-only" id="manifesto-title">${t({ fr: 'Qui sommes-nous', en: 'Who we are' })}</h2>
    <p class="manifesto__text" data-words>${words(t({
      fr: 'Nous sommes quarante élèves, enseignants et mentors du Collège Jean-de-Brébeuf. Mécanos, codeurs, artistes et vidéastes : ensemble, nous transformons des croquis en machines et des idées en points sur le terrain.',
      en: 'We are forty students, teachers and mentors from Collège Jean-de-Brébeuf. Builders, coders, artists and filmmakers: together, we turn sketches into machines and ideas into points on the field.',
    }))}</p>
    <dl class="stats">
      <div class="stat" data-reveal><dt>${t({ fr: 'membres', en: 'members' })}</dt><dd><span data-count="40">40</span></dd></div>
      <div class="stat" data-reveal style="--i:1"><dt>${t({ fr: 'sous-équipes', en: 'sub-teams' })}</dt><dd><span data-count="8">8</span></dd></div>
      <div class="stat" data-reveal style="--i:2"><dt>${t({ fr: 'volets évalués', en: 'evaluated components' })}</dt><dd><span data-count="9">9</span></dd></div>
      <div class="stat" data-reveal style="--i:3"><dt>${t({ fr: 'minutes par manche', en: 'minutes per heat' })}</dt><dd>5:00</dd></div>
    </dl>
  </div>
</section>

<section class="sec sec--paper process" aria-labelledby="process-title">
  <div class="wrap">
    ${sectionHead(t, { num: '02', kicker: { fr: 'Notre méthode', en: 'Our method' }, title: [{ fr: 'Du croquis', en: 'From sketch' }, { fr: 'au terrain.', en: 'to field.' }], id: 'process-title' })}
    <div class="sticky-steps" data-steps>
      <div class="sticky-steps__visual" aria-hidden="true">
        <div class="sticky-steps__frame">
          ${steps.map((s, i) => `<div class="sticky-steps__panel" data-panel="${i}"><span class="sticky-steps__big">0${i + 1}</span><span class="sticky-steps__cap">${t(s.title)}</span></div>`).join('')}
          ${blueprintGear({ teeth: 24, cls: 'sticky-steps__gear', spokes: 5 })}
          <div class="sticky-steps__meter"><span></span></div>
        </div>
      </div>
      <ol class="sticky-steps__list">
        ${steps.map((s, i) => html`<li class="step" data-step="${i}">
          <span class="step__num" aria-hidden="true">0${i + 1} / 04</span>
          <h3 class="h3">${t(s.title)}</h3>
          <p>${t(s.text)}</p>
          ${ph(t, { label: s.title, ratio: '16/10', tone: 'light', cls: 'step__ph' })}
        </li>`)}
      </ol>
    </div>
    <p class="process__more" data-reveal>${btn(href('robot'), t({ fr: 'Voir la conception du robot', en: 'See the robot’s design' }), { variant: 'dark' })}</p>
  </div>
</section>

<section class="sec progress-teaser" aria-labelledby="progress-title">
  <div class="wrap">
    ${sectionHead(t, { num: '03', kicker: { fr: 'Où nous en sommes', en: 'Where we are' }, title: [{ fr: 'Neuf volets,', en: 'Nine components,' }, { fr: 'une saison.', en: 'one season.' }], id: 'progress-title',
      intro: { fr: 'La CRC ne juge pas seulement le robot : le kiosque, la programmation, les vidéos et ce site comptent aussi.', en: 'CRC judges more than the robot: the kiosk, programming, videos and this website count too.' } })}
    <p>${phTag(t, { fr: 'Pourcentages provisoires', en: 'Placeholder percentages' })}</p>
    <ul class="meters">
      ${components.map((c, i) => html`<li class="meter" data-reveal style="--i:${i % 3}">
        <span class="meter__name">${t(c.name)}</span>
        <span class="meter__val">${c.pct} %</span>
        <span class="meter__track" role="img" aria-label="${esc(t({ fr: `${c.pct} % terminé`, en: `${c.pct}% complete` }))}"><span class="meter__fill" style="--p:${c.pct}"></span></span>
      </li>`)}
    </ul>
    <p class="progress-teaser__more" data-reveal>${btn(href('progress'), t({ fr: 'Suivre notre progression', en: 'Follow our progress' }), { variant: 'ghost' })}</p>
  </div>
</section>

<section class="sec sec--deep team-teaser" aria-labelledby="team-title">
  <div class="wrap">
    ${sectionHead(t, { num: '04', kicker: { fr: 'L’équipe', en: 'The team' }, title: [{ fr: 'Quarante paires', en: 'Forty pairs' }, { fr: 'de mains.', en: 'of hands.' }], id: 'team-title',
      intro: { fr: 'Élèves du secondaire et du collégial, enseignants et mentors : chacun a un rôle, de l’atelier à la caméra.', en: 'High school and college students, teachers and mentors: everyone has a role, from the workshop to the camera.' } })}
  </div>
  <div class="marquee" aria-hidden="true">
    <ul class="marquee__track">${strip}${strip}</ul>
  </div>
  <div class="wrap">
    <p class="team-teaser__more" data-reveal>${btn(href('team'), t({ fr: 'Parcourir les 40 membres', en: 'Browse all 40 members' }))}</p>
  </div>
</section>

<section class="sec sec--paper season" aria-labelledby="season-title">
  <div class="wrap">
    ${sectionHead(t, { num: '05', kicker: { fr: 'La saison', en: 'The season' }, title: [{ fr: 'Cap sur', en: 'Heading for' }, { fr: 'février.', en: 'February.' }], id: 'season-title' })}
    <ol class="timeline" data-timeline>
      <li class="timeline__line" aria-hidden="true"><span></span></li>
      ${dates.map((d, i) => html`<li class="timeline__item${d.done ? ' is-done' : ''}" data-reveal style="--i:${i}">
        <p class="timeline__date">${t(d.date)}</p>
        <h3 class="h3">${t(d.title)}</h3>
        <p>${t(d.text)}</p>
        ${d.done ? `<p class="timeline__status">${icon('check')}${t({ fr: 'Terminé', en: 'Done' })}</p>` : ''}
      </li>`)}
    </ol>
  </div>
</section>

<section class="sec explore" aria-labelledby="explore-title">
  <div class="wrap">
    ${sectionHead(t, { num: '06', kicker: { fr: 'Pour aller plus loin', en: 'Go further' }, title: { fr: 'Explorer', en: 'Explore' }, id: 'explore-title' })}
    <ul class="cards">
      ${[
        { id: 'game', k: { fr: 'Règles', en: 'Rules' }, d: { fr: 'Le jeu Aqua 2027 expliqué simplement, même si vous n’avez jamais vu un match.', en: 'The Aqua 2027 game explained simply, even if you have never seen a match.' } },
        { id: 'crc', k: { fr: 'Compétition', en: 'Competition' }, d: { fr: 'Ce qu’est la CRC, ses neuf volets et les dates clés de la saison.', en: 'What CRC is, its nine components and the season’s key dates.' } },
        { id: 'media', k: { fr: 'Médias', en: 'Media' }, d: { fr: 'Notre vidéo de présentation du jeu et notre tutoriel.', en: 'Our game video and our tutorial.' } },
        { id: 'ai', k: { fr: 'Transparence', en: 'Transparency' }, d: { fr: 'Comment l’intelligence artificielle a été utilisée pour ce site.', en: 'How artificial intelligence was used for this website.' } },
      ].map((c, i) => html`<li class="card" data-reveal style="--i:${i}">
        <p class="card__kicker">${t(c.k)}</p>
        <h3 class="h3"><a class="card__link" href="${href(c.id)}">${t(ctx.pageById(c.id).nav)}</a></h3>
        <p>${t(c.d)}</p>
        <span class="card__arrow" aria-hidden="true">${icon('arrow')}</span>
      </li>`)}
    </ul>
  </div>
</section>`;
}
