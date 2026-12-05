import { html, ph, phTag, lines, sectionHead, btn } from '../templates/ui.mjs';

// When a video is ready, set `embed` to its embed URL (e.g. 'https://www.youtube-nocookie.com/embed/ID').
const videos = [
  {
    id: 'game-video',
    num: 'A',
    kicker: { fr: 'Vidéo de présentation', en: 'Game video' },
    title: { fr: 'Plongez dans Aqua 2027', en: 'Dive into Aqua 2027' },
    intro: { fr: 'Notre vidéo bilingue présente le jeu de cette année à ceux et celles qui aimeraient participer à la CRC. Durée maximale : 5 minutes.', en: 'Our bilingual video introduces this year’s game to anyone who might want to join CRC. Maximum length: 5 minutes.' },
    embed: '',
    chapters: [
      { time: '0:00', label: { fr: 'Introduction', en: 'Introduction' } },
      { time: '0:45', label: { fr: 'Le terrain et les éléments de jeu', en: 'The field and game elements' } },
      { time: '2:00', label: { fr: 'Comment marquer des points', en: 'How to score points' } },
      { time: '3:30', label: { fr: 'Pourquoi participer', en: 'Why take part' } },
    ],
  },
  {
    id: 'tutorial',
    num: 'B',
    kicker: { fr: 'Tutoriel', en: 'Tutorial' },
    title: { fr: 'Réussir son premier faisceau de fils', en: 'Building your first wire harness' },
    intro: { fr: 'Un tutoriel de 3 minutes pour enseigner une compétence robotique aux équipes de première année : câbler un robot proprement et de façon sécuritaire.', en: 'A 3-minute tutorial teaching first-year teams a robotics skill: wiring a robot cleanly and safely.' },
    embed: '',
    chapters: [
      { time: '0:00', label: { fr: 'Le matériel nécessaire', en: 'Materials needed' } },
      { time: '0:40', label: { fr: 'Couper et dénuder', en: 'Cutting and stripping' } },
      { time: '1:30', label: { fr: 'Sertir et isoler', en: 'Crimping and insulating' } },
      { time: '2:20', label: { fr: 'Attacher et vérifier', en: 'Tying and checking' } },
    ],
  },
];

export function renderMedia(ctx) {
  const { t, href } = ctx;
  return html`
${ctx.pageHero({
  num: '06',
  kicker: { fr: 'Vidéos', en: 'Videos' },
  title: [{ fr: 'Lumière,', en: 'Lights,' }, { fr: 'caméra, robot.', en: 'camera, robot.' }],
  intro: { fr: 'La vidéo de présentation du jeu et le tutoriel réalisés par notre sous-équipe vidéo. Chaque vidéo est sous-titrée et accompagnée d’une transcription.', en: 'The game video and tutorial made by our video sub-team. Each video is captioned and comes with a transcript.' },
})}

${videos.map((v, i) => html`<section class="sec${i % 2 ? ' sec--paper' : ''}" id="${v.id}" aria-labelledby="${v.id}-title">
  <div class="wrap video-block">
    <div class="video-block__head">
      ${sectionHead(t, { num: v.num, kicker: v.kicker, title: v.title, intro: v.intro, id: `${v.id}-title` })}
      <p>${phTag(t, { fr: 'Vidéo à venir', en: 'Video coming soon' })}</p>
    </div>
    <div class="video-block__player" data-reveal="clip">
      ${v.embed
        ? `<div class="video-frame"><iframe src="${v.embed}" title="${t(v.title)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"></iframe></div>`
        : ph(t, { label: v.title, ratio: '16/9', icon: 'video', tone: i % 2 ? 'light' : 'dark' })}
    </div>
    <div class="video-block__side">
      <h3 class="h3">${t({ fr: 'Chapitres', en: 'Chapters' })}</h3>
      <ol class="chapters">
        ${v.chapters.map((c) => `<li><span class="chapters__time">${c.time}</span>${t(c.label)}</li>`).join('')}
      </ol>
      <details class="transcript">
        <summary>${t({ fr: 'Lire la transcription', en: 'Read the transcript' })}</summary>
        <p>${t({ fr: 'La transcription complète sera publiée en même temps que la vidéo.', en: 'The full transcript will be published along with the video.' })}</p>
      </details>
    </div>
  </div>
</section>`)}

<section class="sec next-links" aria-labelledby="next-title">
  <div class="wrap next-links__in">
    <h2 class="h2" id="next-title">${lines([t({ fr: 'Les visages', en: 'The faces' }), t({ fr: 'derrière la caméra.', en: 'behind the camera.' })])}</h2>
    <p data-reveal>${btn(href('team'), t({ fr: 'Voir l’équipe', en: 'See the team' }))}</p>
  </div>
</section>`;
}
