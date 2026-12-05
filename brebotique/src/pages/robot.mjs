import { html, esc, ph, phTag, icon, lines, sectionHead, btn } from '../templates/ui.mjs';

const DRAWINGS = {
  sketch: `<path d="M40 150 C 60 90, 120 70, 170 95 S 250 160, 280 110"/><rect x="70" y="110" width="150" height="50" rx="6"/><circle cx="95" cy="168" r="14"/><circle cx="195" cy="168" r="14"/><path d="M150 110 L 190 60 L 240 70" /><path d="M240 70 l12 -8 M240 70 l12 8"/>`,
  chassis: `<rect x="60" y="40" width="200" height="140"/><rect x="40" y="55" width="20" height="40"/><rect x="40" y="125" width="20" height="40"/><rect x="260" y="55" width="20" height="40"/><rect x="260" y="125" width="20" height="40"/><path d="M60 110 H260 M160 40 V180" class="thin"/><path d="M60 200 H260 M60 194 V206 M260 194 V206" class="thin"/><text x="160" y="218">450 mm</text>`,
  gripper: `<path d="M160 30 V90"/><path d="M160 90 L110 130 L120 190 M160 90 L210 130 L200 190"/><circle cx="160" cy="90" r="10"/><circle cx="110" cy="130" r="6"/><circle cx="210" cy="130" r="6"/><path d="M90 205 A 80 80 0 0 1 230 205" class="thin"/><text x="160" y="222">±35°</text>`,
  schematic: `<rect x="40" y="70" width="70" height="80"/><rect x="210" y="40" width="70" height="50"/><rect x="210" y="130" width="70" height="50"/><path d="M110 90 H160 V65 H210 M110 130 H160 V155 H210"/><circle cx="160" cy="65" r="3"/><circle cx="160" cy="155" r="3"/><path d="M60 170 V200 M50 200 H70 M54 206 H66" /><text x="75" y="60">MCU</text><text x="245" y="34">M1</text><text x="245" y="200">M2</text>`,
  assembly: `<path d="M80 170 L160 210 L250 160 L170 120 Z"/><path d="M80 170 V120 L170 70 L250 110 V160 M170 70 V120"/><path d="M160 210 V160 L80 120 M160 160 L250 110" class="thin"/><path d="M200 90 L230 40 L260 50" /><circle cx="230" cy="40" r="6"/>`,
  flow: `<rect x="120" y="20" width="80" height="30" rx="15"/><rect x="110" y="75" width="100" height="34"/><path d="M160 130 L205 155 L160 180 L115 155 Z"/><rect x="230" y="138" width="70" height="34"/><rect x="110" y="200" width="100" height="0.1"/><path d="M160 50 V75 M160 109 V130 M205 155 H230 M160 180 V205"/><text x="160" y="40">START</text><text x="160" y="97">SCAN</text><text x="160" y="159">?</text>`,
};

function blueprint(t, { kind, title, ref }) {
  return `<svg class="blueprint" viewBox="0 0 320 240" role="img" aria-label="${esc(t({ fr: 'Dessin provisoire : ', en: 'Placeholder drawing: ' }) + t(title))}">
    <defs><pattern id="bp-grid-${kind}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" class="bp-gridline"/></pattern></defs>
    <rect width="320" height="240" fill="url(#bp-grid-${kind})"/>
    <g class="bp-draw">${DRAWINGS[kind]}</g>
    <g class="bp-stamp"><rect x="226" y="208" width="86" height="24"/><text x="269" y="224">${ref}</text></g>
  </svg>`;
}

const drawings = [
  { kind: 'sketch', ref: 'DWG-001', title: { fr: 'Esquisse initiale du concept', en: 'Initial concept sketch' }, text: { fr: 'Le premier croquis fait au lendemain du lancement.', en: 'The first sketch, drawn the day after kickoff.' } },
  { kind: 'chassis', ref: 'DWG-014', title: { fr: 'Plan du châssis, vue de dessus', en: 'Chassis plan, top view' }, text: { fr: 'Dimensions et position des quatre roues motrices.', en: 'Dimensions and position of the four drive wheels.' } },
  { kind: 'gripper', ref: 'DWG-027', title: { fr: 'Mécanisme de préhension', en: 'Gripping mechanism' }, text: { fr: 'Amplitude de la pince et points de pivot.', en: 'Gripper range of motion and pivot points.' } },
  { kind: 'schematic', ref: 'ELC-003', title: { fr: 'Schéma électrique', en: 'Wiring diagram' }, text: { fr: 'Distribution de l’alimentation vers les moteurs.', en: 'Power distribution to the motors.' } },
  { kind: 'assembly', ref: 'CAD-V3', title: { fr: 'Assemblage CAO, version 3', en: 'CAD assembly, version 3' }, text: { fr: 'Vue isométrique du robot complet.', en: 'Isometric view of the complete robot.' } },
  { kind: 'flow', ref: 'PRG-002', title: { fr: 'Logique de la période autonome', en: 'Autonomous period logic' }, text: { fr: 'Organigramme de la routine automatique.', en: 'Flowchart of the automatic routine.' } },
];

const specs = [
  { k: { fr: 'Nom', en: 'Name' }, v: { fr: 'B-03 « Narval »', en: 'B-03 “Narwhal”' } },
  { k: { fr: 'Dimensions', en: 'Dimensions' }, v: { fr: '45 × 45 × 60 cm', en: '45 × 45 × 60 cm' } },
  { k: { fr: 'Masse', en: 'Mass' }, v: { fr: '11,8 kg', en: '11.8 kg' } },
  { k: { fr: 'Propulsion', en: 'Drive' }, v: { fr: '4 roues, entraînement différentiel', en: '4 wheels, differential drive' } },
  { k: { fr: 'Moteurs', en: 'Motors' }, v: { fr: '6 moteurs CC, 2 servomoteurs', en: '6 DC motors, 2 servos' } },
  { k: { fr: 'Capteurs', en: 'Sensors' }, v: { fr: 'Encodeurs, capteur de distance', en: 'Encoders, distance sensor' } },
  { k: { fr: 'Matériaux', en: 'Materials' }, v: { fr: 'Aluminium, PLA imprimé, polycarbonate', en: 'Aluminum, printed PLA, polycarbonate' } },
];

const decisions = [
  {
    name: { fr: 'Propulsion', en: 'Drive' },
    options: { fr: 'Roues mecanum, chenilles, 4 roues', en: 'Mecanum wheels, tracks, 4 wheels' },
    choice: { fr: '4 roues en entraînement différentiel', en: '4-wheel differential drive' },
    why: { fr: 'Simple à construire et à réparer, avec assez de traction pour pousser.', en: 'Simple to build and repair, with enough traction to push.' },
  },
  {
    name: { fr: 'Préhension', en: 'Gripping' },
    options: { fr: 'Ventouse, rouleaux, pince', en: 'Suction, rollers, claw' },
    choice: { fr: 'Pince à deux doigts', en: 'Two-finger claw' },
    why: { fr: 'La plus fiable lors de nos tests avec les éléments de jeu.', en: 'The most reliable in our tests with the game elements.' },
  },
  {
    name: { fr: 'Structure', en: 'Structure' },
    options: { fr: 'Bois, impression 3D, aluminium', en: 'Wood, 3D printing, aluminum' },
    choice: { fr: 'Châssis en aluminium, pièces imprimées', en: 'Aluminum chassis, printed parts' },
    why: { fr: 'Rigide et léger, avec des pièces imprimées faciles à remplacer.', en: 'Stiff and light, with printed parts that are easy to replace.' },
  },
  {
    name: { fr: 'Commande', en: 'Control' },
    options: { fr: 'Contrôle 100 % manuel ou assisté', en: 'Fully manual or assisted control' },
    choice: { fr: 'Manuel avec routines assistées', en: 'Manual with assisted routines' },
    why: { fr: 'Les gestes répétitifs sont automatisés pour réduire les erreurs du pilote.', en: 'Repetitive moves are automated to reduce driver error.' },
  },
];

const build = [
  { date: { fr: 'Semaine 1', en: 'Week 1' }, title: { fr: 'Lancement et remue-méninges', en: 'Kickoff and brainstorming' } },
  { date: { fr: 'Semaine 2', en: 'Week 2' }, title: { fr: 'Prototypes en carton', en: 'Cardboard prototypes' } },
  { date: { fr: 'Semaine 4', en: 'Week 4' }, title: { fr: 'Premier châssis roulant', en: 'First rolling chassis' } },
  { date: { fr: 'Semaine 6', en: 'Week 6' }, title: { fr: 'Prototype de la pince', en: 'Claw prototype' } },
  { date: { fr: 'Semaine 8', en: 'Week 8' }, title: { fr: 'Câblage et électronique', en: 'Wiring and electronics' } },
  { date: { fr: 'Semaine 10', en: 'Week 10' }, title: { fr: 'Version 2 complète', en: 'Complete version 2' } },
  { date: { fr: 'Semaine 12', en: 'Week 12' }, title: { fr: 'Essais sur le terrain', en: 'Field testing' } },
  { date: { fr: 'Semaine 14', en: 'Week 14' }, title: { fr: 'Version 3 de compétition', en: 'Competition version 3' } },
];

const versions = [
  { v: 'V1', title: { fr: 'La preuve de concept', en: 'The proof of concept' }, text: { fr: 'Un châssis en bois et une pince manuelle pour valider la stratégie.', en: 'A wooden chassis and a manual claw to validate the strategy.' } },
  { v: 'V2', title: { fr: 'Le premier vrai robot', en: 'The first real robot' }, text: { fr: 'Châssis en aluminium, pince motorisée et premier code de pilotage.', en: 'Aluminum chassis, motorised claw and first driving code.' } },
  { v: 'V3', title: { fr: 'La version de compétition', en: 'The competition version' }, text: { fr: 'Plus léger, bras renforcé, câblage refait et routine autonome.', en: 'Lighter, reinforced arm, rewired and autonomous routine.' } },
];

export function renderRobot(ctx) {
  const { t, href } = ctx;
  return html`
${ctx.pageHero({
  num: '01',
  kicker: { fr: 'Le robot', en: 'The robot' },
  title: [{ fr: 'Pensé, dessiné,', en: 'Thought out, drawn,' }, { fr: 'construit ici.', en: 'built here.' }],
  intro: { fr: 'De la première esquisse à la version de compétition : la conception, les plans et la construction de notre robot pour Aqua 2027.', en: 'From the first sketch to the competition version: the design, plans and construction of our robot for Aqua 2027.' },
  links: [
    { href: '#latest', label: { fr: 'Version actuelle', en: 'Latest version' } },
    { href: '#design', label: { fr: 'Conception', en: 'Design' } },
    { href: '#plans', label: { fr: 'Plans et dessins', en: 'Plans and drawings' } },
    { href: '#build', label: { fr: 'Construction', en: 'Construction' } },
  ],
})}

<section class="sec" id="latest" aria-labelledby="latest-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'A', kicker: { fr: 'Version actuelle', en: 'Latest version' }, title: { fr: 'Rencontrez B-03.', en: 'Meet B-03.' }, id: 'latest-title',
      intro: { fr: 'La troisième version de notre robot, celle que nous amènerons sur le terrain d’Aqua 2027.', en: 'The third version of our robot, the one we will bring to the Aqua 2027 field.' } })}
    <div class="latest">
      <div class="latest__media" data-reveal="clip">
        ${ph(t, { label: { fr: 'Photo du robot B-03, vue de trois quarts', en: 'Photo of robot B-03, three-quarter view' }, ratio: '4/3', icon: 'robot' })}
        <ul class="hotspots" aria-hidden="true">
          <li style="--x:28%;--y:62%"><span>01</span></li>
          <li style="--x:58%;--y:30%"><span>02</span></li>
          <li style="--x:74%;--y:70%"><span>03</span></li>
        </ul>
      </div>
      <div class="latest__specs">
        <p>${phTag(t, { fr: 'Fiche technique provisoire', en: 'Placeholder specifications' })}</p>
        <dl class="specs">
          ${specs.map((s, i) => `<div class="specs__row" data-reveal style="--i:${i}"><dt>${t(s.k)}</dt><dd>${t(s.v)}</dd></div>`).join('')}
        </dl>
        <ol class="callouts">
          <li><span aria-hidden="true">01</span>${t({ fr: 'Propulsion à quatre roues', en: 'Four-wheel drive' })}</li>
          <li><span aria-hidden="true">02</span>${t({ fr: 'Bras et pince renforcés', en: 'Reinforced arm and claw' })}</li>
          <li><span aria-hidden="true">03</span>${t({ fr: 'Électronique protégée', en: 'Protected electronics' })}</li>
        </ol>
      </div>
    </div>
  </div>
</section>

<section class="sec sec--paper" id="design" aria-labelledby="design-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'B', kicker: { fr: 'Conception', en: 'Design' }, title: [{ fr: 'Chaque choix', en: 'Every choice' }, { fr: 'a une raison.', en: 'has a reason.' }], id: 'design-title',
      intro: { fr: 'Pour chaque sous-système, nous avons comparé plusieurs options avant de choisir. Voici nos décisions et pourquoi.', en: 'For each subsystem, we compared several options before choosing. Here are our decisions and why.' } })}
    <p>${phTag(t)}</p>
    <ul class="decisions">
      ${decisions.map((d, i) => html`<li class="decision" data-reveal style="--i:${i % 2}">
        <h3 class="h3">${t(d.name)}</h3>
        <dl>
          <dt>${t({ fr: 'Options étudiées', en: 'Options considered' })}</dt><dd>${t(d.options)}</dd>
          <dt>${t({ fr: 'Notre choix', en: 'Our choice' })}</dt><dd class="decision__choice">${t(d.choice)}</dd>
          <dt>${t({ fr: 'Pourquoi', en: 'Why' })}</dt><dd>${t(d.why)}</dd>
        </dl>
      </li>`)}
    </ul>
    <ol class="versions">
      ${versions.map((v, i) => html`<li class="version" data-reveal style="--i:${i}">
        <span class="version__tag">${v.v}</span>
        <h3 class="h3">${t(v.title)}</h3>
        <p>${t(v.text)}</p>
      </li>`)}
    </ol>
  </div>
</section>

<section class="sec sec--blueprint" id="plans" aria-labelledby="plans-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'C', kicker: { fr: 'Plans et dessins', en: 'Plans and drawings' }, title: [{ fr: 'Sur papier', en: 'On paper' }, { fr: 'avant l’atelier.', en: 'before the workshop.' }], id: 'plans-title',
      intro: { fr: 'Croquis, plans techniques et schémas de nos prototypes. Sélectionnez un dessin pour l’agrandir.', en: 'Sketches, technical plans and diagrams of our prototypes. Select a drawing to enlarge it.' } })}
    <p>${phTag(t, { fr: 'Dessins provisoires', en: 'Placeholder drawings' })}</p>
    <ul class="drawings" data-gallery>
      ${drawings.map((d, i) => html`<li class="drawing" data-reveal style="--i:${i % 3}">
        <button class="drawing__btn" type="button" data-gallery-item="${i}" aria-haspopup="dialog">
          ${blueprint(t, d)}
          <span class="drawing__meta"><span class="drawing__ref">${d.ref}</span><span class="drawing__title">${t(d.title)}</span></span>
          <span class="drawing__zoom" aria-hidden="true">${icon('plus')}</span>
        </button>
        <p class="drawing__text">${t(d.text)}</p>
      </li>`)}
    </ul>
  </div>
  <dialog class="lightbox" data-lightbox aria-labelledby="lightbox-title">
    <div class="lightbox__in">
      <div class="lightbox__media" data-lightbox-media></div>
      <div class="lightbox__bar">
        <p class="lightbox__title" id="lightbox-title" data-lightbox-title></p>
        <p class="lightbox__count" data-lightbox-count aria-live="polite"></p>
        <button class="icon-btn" type="button" data-lightbox-prev aria-label="${esc(t({ fr: 'Dessin précédent', en: 'Previous drawing' }))}">${icon('left')}</button>
        <button class="icon-btn" type="button" data-lightbox-next aria-label="${esc(t({ fr: 'Dessin suivant', en: 'Next drawing' }))}">${icon('right')}</button>
        <button class="icon-btn" type="button" data-lightbox-close aria-label="${esc(t({ fr: 'Fermer', en: 'Close' }))}">${icon('close')}</button>
      </div>
    </div>
  </dialog>
</section>

<section class="sec hscroll" id="build" aria-labelledby="build-title" data-hscroll>
  <div class="hscroll__sticky">
    <div class="wrap">
      ${sectionHead(t, { num: 'D', kicker: { fr: 'Construction', en: 'Construction' }, title: { fr: 'Le robot, semaine après semaine.', en: 'The robot, week after week.' }, id: 'build-title' })}
    </div>
    <div class="hscroll__viewport" tabindex="0" role="region" aria-label="${esc(t({ fr: 'Photos de construction, défilement horizontal', en: 'Construction photos, horizontal scrolling' }))}">
      <ol class="hscroll__track" data-hscroll-track>
        ${build.map((b, i) => html`<li class="build-card">
          ${ph(t, { label: { fr: `Photo : ${b.title.fr.toLowerCase()}`, en: `Photo: ${b.title.en.toLowerCase()}` }, ratio: '4/5' })}
          <p class="build-card__date"><span aria-hidden="true">${String(i + 1).padStart(2, '0')} · </span>${t(b.date)}</p>
          <h3 class="h3">${t(b.title)}</h3>
        </li>`)}
      </ol>
    </div>
    <div class="wrap hscroll__hint" aria-hidden="true"><span class="hscroll__bar"><span data-hscroll-bar></span></span></div>
  </div>
</section>

<section class="sec next-links" aria-labelledby="next-title">
  <div class="wrap next-links__in">
    <h2 class="h2" id="next-title">${lines([t({ fr: 'Ce qui a cassé', en: 'What broke' }), t({ fr: 'en chemin.', en: 'along the way.' })])}</h2>
    <p data-reveal>${btn(href('progress'), t({ fr: 'Progression et obstacles', en: 'Progress and roadblocks' }))}</p>
  </div>
</section>`;
}

