import { site } from '../content/site.mjs';
import { html, lines, sectionHead, btn } from '../templates/ui.mjs';

const comps = [
  { name: { fr: 'Jeu robotique', en: 'Robot game' }, text: { fr: 'Construire et piloter un robot pour relever le jeu de l’année sur le terrain.', en: 'Build and drive a robot to take on the year’s game on the field.' } },
  { name: { fr: 'Conception du robot', en: 'Robot design' }, text: { fr: 'Documenter le processus de conception, les innovations et les décisions d’ingénierie.', en: 'Document the design process, innovations and engineering decisions.' } },
  { name: { fr: 'Construction du robot', en: 'Robot construction' }, text: { fr: 'Les juges évaluent la qualité mécanique, la sécurité et la maîtrise technique.', en: 'Judges evaluate mechanical quality, safety and craftsmanship.' } },
  { name: { fr: 'Kiosque', en: 'Kiosk' }, text: { fr: 'Présenter l’équipe et le robot à un kiosque thématique bilingue.', en: 'Present the team and robot at a themed bilingual booth.' } },
  { name: { fr: 'Programmation', en: 'Programming' }, text: { fr: 'Qualité du code, logique du robot et défi de programmation en Python.', en: 'Code quality, robot logic and a Python programming challenge.' } },
  { name: { fr: 'Vidéo de présentation', en: 'Game video' }, text: { fr: 'Une vidéo bilingue qui fait la promotion du jeu auprès de nouveaux participants.', en: 'A bilingual video promoting the game to potential new participants.' } },
  { name: { fr: 'Vidéo tutoriel', en: 'Tutorial video' }, text: { fr: 'Une vidéo qui enseigne une compétence robotique aux équipes de première année.', en: 'A video teaching a robotics skill to first-year teams.' } },
  { name: { fr: 'Conception du site Web', en: 'Website design' }, text: { fr: 'Un site bilingue qui respecte des critères d’accessibilité et de contenu : celui-ci!', en: 'A bilingual website meeting accessibility and content criteria: this one!' } },
  { name: { fr: 'Journalisme Web', en: 'Website journalism' }, text: { fr: 'Des articles bilingues qui racontent le parcours de l’équipe.', en: 'Bilingual articles telling the team’s journey.' } },
];

const keyDates = [
  { d: { fr: '26 octobre 2026', en: 'October 26, 2026' }, e: { fr: 'Lancement et publication du règlement', en: 'Kickoff and rulebook release' } },
  { d: { fr: '1er février 2027', en: 'February 1, 2027' }, e: { fr: 'Remises préliminaires', en: 'Preliminary submissions' } },
  { d: { fr: '17 au 20 février 2027', en: 'February 17 to 20, 2027' }, e: { fr: 'Compétition Aqua 2027', en: 'Aqua 2027 competition' } },
];

export function renderCrc(ctx) {
  const { t, href } = ctx;
  return html`
${ctx.pageHero({
  num: '04',
  kicker: { fr: 'La compétition', en: 'The competition' },
  title: [{ fr: 'Plus qu’un', en: 'More than a' }, { fr: 'match de robots.', en: 'robot match.' }],
  intro: { fr: 'La compétition CRC Robotique réunit chaque année des équipes du secondaire et du collégial autour d’un défi qui mêle ingénierie, arts et communication.', en: 'Every year, the CRC Robotics Competition brings high school and college teams together around a challenge that blends engineering, arts and communication.' },
})}

<section class="sec" aria-labelledby="about-title">
  <div class="wrap two-col two-col--wide">
    <div>
      ${sectionHead(t, { num: 'A', kicker: { fr: 'L’organisme', en: 'The organisation' }, title: { fr: 'Depuis 2001', en: 'Since 2001' }, id: 'about-title' })}
    </div>
    <div class="prose" data-reveal>
      <p>${t({
        fr: 'CRC Robotique a été fondée en 2001 par des enseignants et des professionnels qui voulaient une compétition différente : une compétition qui reflète l’identité bilingue du Canada et le besoin réel de collaboration entre disciplines.',
        en: 'CRC Robotics was founded in 2001 by educators and professionals who wanted a different kind of competition: one that reflects Canada’s bilingual identity and the real-world need for collaboration across disciplines.',
      })}</p>
      <p>${t({
        fr: 'D’abord régionale, elle accueille aujourd’hui des équipes de partout au pays. Elle est administrée par l’Educational Alliance for Science and Technology (EAST). Depuis 2021-2022, un programme junior s’adresse aussi aux élèves du primaire.',
        en: 'What began as a regional event now welcomes teams from across the country. It operates under the Educational Alliance for Science and Technology (EAST). Since 2021-2022, a Junior Program also welcomes elementary school students.',
      })}</p>
      <p>${t({
        fr: 'Particularité de la CRC : tout le contenu produit par les élèves doit être présenté en français et en anglais.',
        en: 'A CRC hallmark: all student-created content must be presented in both French and English.',
      })}</p>
      <blockquote class="quote">
        <p>${t({ fr: 'L’excellence est plus importante que la victoire, et elle s’atteint toujours ensemble.', en: 'Excellence is more important than winning, and it’s always achieved together.' })}</p>
        <footer>${t({ fr: '— Devise de CRC Robotique (traduction libre)', en: '— CRC Robotics motto' })}</footer>
      </blockquote>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="comps-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'B', kicker: { fr: 'Programme sénior', en: 'Senior Program' }, title: [{ fr: 'Neuf volets,', en: 'Nine components,' }, { fr: 'un classement.', en: 'one ranking.' }], id: 'comps-title',
      intro: { fr: 'Le robot n’est qu’une partie de l’histoire. Chaque équipe est évaluée dans neuf volets qui touchent l’ingénierie, les arts et la communication.', en: 'The robot is only part of the story. Every team is evaluated in nine components spanning engineering, arts and communication.' } })}
    <ol class="comp-list">
      ${comps.map((c, i) => html`<li class="comp-list__item" data-reveal style="--i:${i % 3}">
        <span class="comp-list__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="h3">${t(c.name)}</h3>
        <p>${t(c.text)}</p>
      </li>`)}
    </ol>
  </div>
</section>

<section class="sec" aria-labelledby="dates-title">
  <div class="wrap two-col">
    <div>
      ${sectionHead(t, { num: 'C', kicker: { fr: 'Saison Aqua 2027', en: 'Aqua 2027 season' }, title: { fr: 'Les dates clés', en: 'Key dates' }, id: 'dates-title',
        intro: { fr: 'La compétition aura lieu au St. Pius X Career Centre, 9955, avenue Papineau, à Montréal.', en: 'The competition takes place at St. Pius X Career Centre, 9955 Papineau Avenue, in Montréal.' } })}
      <p data-reveal>${btn(t(site.crcUrl), t({ fr: 'Site officiel de CRC Robotique', en: 'Official CRC Robotics website' }), { external: true, t })}</p>
    </div>
    <ol class="key-dates">
      ${keyDates.map((k, i) => `<li class="key-date" data-reveal style="--i:${i}"><p class="key-date__d">${t(k.d)}</p><p class="key-date__e">${t(k.e)}</p></li>`).join('')}
    </ol>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="why-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'D', kicker: { fr: 'Pourquoi nous participons', en: 'Why we take part' }, title: { fr: 'Ce que la CRC nous apporte', en: 'What CRC gives us' }, id: 'why-title' })}
    <ul class="values">
      <li class="value" data-reveal><h3 class="h3">${t({ fr: 'Apprendre en faisant', en: 'Learning by doing' })}</h3><p>${t({ fr: 'Souder, coder, filmer, présenter : des compétences qu’on n’apprend pas toujours en classe.', en: 'Soldering, coding, filming, presenting: skills we do not always learn in class.' })}</p></li>
      <li class="value" data-reveal style="--i:1"><h3 class="h3">${t({ fr: 'Travailler ensemble', en: 'Working together' })}</h3><p>${t({ fr: 'Quarante personnes, huit sous-équipes et un seul objectif commun.', en: 'Forty people, eight sub-teams and one shared goal.' })}</p></li>
      <li class="value" data-reveal style="--i:2"><h3 class="h3">${t({ fr: 'Vivre dans les deux langues', en: 'Living in both languages' })}</h3><p>${t({ fr: 'Tout ce que nous créons existe en français et en anglais, comme ce site.', en: 'Everything we create exists in French and English, just like this website.' })}</p></li>
    </ul>
  </div>
</section>

<section class="sec next-links" aria-labelledby="next-title">
  <div class="wrap next-links__in">
    <h2 class="h2" id="next-title">${lines([t({ fr: 'Comprendre', en: 'Understand' }), t({ fr: 'le jeu de l’année.', en: 'this year’s game.' })])}</h2>
    <p data-reveal>${btn(href('game'), t({ fr: 'Le jeu Aqua 2027', en: 'The Aqua 2027 game' }))}</p>
  </div>
</section>`;
}
