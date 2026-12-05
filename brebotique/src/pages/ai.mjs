import { site } from '../content/site.mjs';
import { html, phTag, sectionHead } from '../templates/ui.mjs';

// Keep this log honest and complete: undocumented AI use disqualifies the website (rule 7.1.2).
const usage = [
  {
    area: { fr: 'Programmation du site', en: 'Website programming' },
    tool: 'Grok Build (agent de programmation IA)',
    toolEn: 'Grok Build (AI coding agent)',
    what: {
      fr: 'Génération de la première version du code : gabarits HTML, feuille de style CSS, script JavaScript des animations et du filtre de l’équipe, et script de génération des pages.',
      en: 'Generated the first version of the code: HTML templates, CSS stylesheet, JavaScript for the animations and team filter, and the page generation script.',
    },
    human: {
      fr: 'À compléter : décrire ce que l’équipe a réécrit, modifié ou ajouté à la main.',
      en: 'To complete: describe what the team rewrote, changed or added by hand.',
    },
  },
  {
    area: { fr: 'Textes provisoires', en: 'Placeholder text' },
    tool: 'Grok Build (agent de programmation IA)',
    toolEn: 'Grok Build (AI coding agent)',
    what: {
      fr: 'Rédaction de textes d’exemple (obstacles, fiche technique, biographies) marqués « Contenu provisoire », destinés à être remplacés.',
      en: 'Wrote sample text (roadblocks, specifications, bios) marked “Placeholder content”, meant to be replaced.',
    },
    human: {
      fr: 'À compléter : ces textes doivent être remplacés par les textes de l’équipe.',
      en: 'To complete: these texts must be replaced with the team’s own writing.',
    },
  },
];

const shares = [
  { area: { fr: 'Texte', en: 'Text' } },
  { area: { fr: 'Programmation', en: 'Programming' } },
  { area: { fr: 'Contenu visuel', en: 'Visual content' } },
];

export function renderAi(ctx) {
  const { t, lang } = ctx;
  return html`
${ctx.pageHero({
  num: '07',
  kicker: { fr: 'Transparence', en: 'Transparency' },
  title: [{ fr: 'Utilisation de l’IA', en: 'AI usage' }, { fr: 'et crédits.', en: 'and credits.' }],
  intro: { fr: 'Le règlement de la CRC limite l’usage de l’intelligence artificielle à 20 % dans chaque aspect du site et exige qu’il soit documenté. Voici exactement où et comment nous l’avons utilisée.', en: 'The CRC rules limit artificial intelligence to 20% in every aspect of the website and require it to be documented. Here is exactly where and how we used it.' },
})}

<section class="sec" aria-labelledby="log-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'A', kicker: { fr: 'Journal d’utilisation', en: 'Usage log' }, title: { fr: 'Où l’IA a servi', en: 'Where AI was used' }, id: 'log-title' })}
    <div class="table-wrap" data-reveal tabindex="0" role="region" aria-labelledby="ai-caption">
      <table class="ai-table">
        <caption class="sr-only" id="ai-caption">${t({ fr: 'Utilisation de l’IA par aspect du site', en: 'AI usage by aspect of the website' })}</caption>
        <thead><tr>
          <th scope="col">${t({ fr: 'Aspect', en: 'Aspect' })}</th>
          <th scope="col">${t({ fr: 'Outil', en: 'Tool' })}</th>
          <th scope="col">${t({ fr: 'Ce que l’IA a fait', en: 'What AI did' })}</th>
          <th scope="col">${t({ fr: 'Ce que l’équipe a fait', en: 'What the team did' })}</th>
        </tr></thead>
        <tbody>
          ${usage.map((u) => `<tr><th scope="row">${t(u.area)}</th><td>${lang === 'fr' ? u.tool : u.toolEn}</td><td>${t(u.what)}</td><td>${t(u.human)} ${phTag(t, { fr: 'À compléter', en: 'To complete' })}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="share-title">
  <div class="wrap two-col">
    <div>
      ${sectionHead(t, { num: 'B', kicker: { fr: 'Proportions', en: 'Proportions' }, title: { fr: 'Part de l’IA par aspect', en: 'AI share by aspect' }, id: 'share-title',
        intro: { fr: 'Estimation de la part du travail final produite par l’IA. La limite permise est de 20 % pour chaque aspect.', en: 'Estimated share of the final work produced by AI. The allowed limit is 20% for each aspect.' } })}
    </div>
    <ul class="shares">
      ${shares.map((s, i) => `<li class="share" data-reveal style="--i:${i}"><span class="share__area">${t(s.area)}</span><span class="share__val">${t({ fr: 'À évaluer', en: 'To assess' })}</span><span class="share__limit">${t({ fr: 'Limite : 20 %', en: 'Limit: 20%' })}</span></li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec" aria-labelledby="credits-title">
  <div class="wrap">
    ${sectionHead(t, { num: 'C', kicker: { fr: 'Crédits', en: 'Credits' }, title: { fr: 'Ressources utilisées', en: 'Resources used' }, id: 'credits-title' })}
    <ul class="credits">
      <li class="credit" data-reveal><h3 class="h3">${t({ fr: 'Polices de caractères', en: 'Typefaces' })}</h3><p>${t({ fr: 'Saira (Omnibus-Type), Atkinson Hyperlegible (Braille Institute) et JetBrains Mono (JetBrains), sous licence SIL Open Font License.', en: 'Saira (Omnibus-Type), Atkinson Hyperlegible (Braille Institute) and JetBrains Mono (JetBrains), under the SIL Open Font License.' })}</p></li>
      <li class="credit" data-reveal style="--i:1"><h3 class="h3">${t({ fr: 'Logo', en: 'Logo' })}</h3><p>${t({ fr: 'Le logo de Brébotique appartient au club de robotique du Collège Jean-de-Brébeuf.', en: 'The Brébotique logo belongs to the Collège Jean-de-Brébeuf robotics club.' })}</p></li>
      <li class="credit" data-reveal style="--i:2"><h3 class="h3">${t({ fr: 'Compétition', en: 'Competition' })}</h3><p>${t({ fr: 'CRC Robotique et Aqua 2027 sont des noms de CRC Robotique. Les informations sur la compétition proviennent de son site officiel.', en: 'CRC Robotics and Aqua 2027 are names belonging to CRC Robotics. Competition information comes from its official website.' })} <a href="${t(site.crcUrl)}" rel="noopener" target="_blank">robo-crc.ca<span class="sr-only"> ${t({ fr: '(nouvel onglet)', en: '(new tab)' })}</span></a></p></li>
      <li class="credit" data-reveal style="--i:3"><h3 class="h3">${t({ fr: 'Thème', en: 'Theme' })}</h3><p>${t({ fr: 'Ce site n’est inspiré d’aucune œuvre existante. Son style « plan technique » s’inspire de l’engrenage de notre logo.', en: 'This website is not based on any existing work. Its “technical blueprint” style is inspired by the gear in our logo.' })}</p></li>
    </ul>
  </div>
</section>`;
}
