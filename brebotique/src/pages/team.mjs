import { members, groups, groupsPlural, subteams, levels, ROSTER_IS_PLACEHOLDER } from '../content/team.mjs';
import { html, esc, phTag, icon } from '../templates/ui.mjs';

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const initials = (n) => n.split(/[\s-]+/).map((p) => p[0]).slice(0, 2).join('');

export function renderTeam(ctx) {
  const { t, asset } = ctx;
  const counts = { all: members.length };
  for (const m of members) counts[m.group] = (counts[m.group] || 0) + 1;

  const card = (m, i) => {
    const id = `m-${slug(m.name)}`;
    const teamNames = m.teams.map((k) => t(subteams[k])).join(' · ');
    const searchText = [m.name, t(m.role), teamNames, t(m.contribution)].join(' ');
    const avatar = m.photo
      ? `<img class="member__photo" src="${asset(m.photo)}" alt="" width="320" height="400" loading="lazy">`
      : `<span class="member__avatar" aria-hidden="true"><span>${initials(m.name)}</span></span>`;
    return html`<li class="member" data-member data-group="${m.group}" data-teams="${m.teams.join(' ')}" data-search="${esc(searchText.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))}" style="--i:${i % 4}">
      <article class="member__card" aria-labelledby="${id}">
        <div class="member__media">${avatar}<span class="member__group">${t(groups[m.group])}</span></div>
        <div class="member__body">
          <h3 class="member__name" id="${id}"><button class="member__open" type="button" aria-haspopup="dialog" data-member-open>${esc(m.name)}</button></h3>
          <p class="member__role">${t(m.role)}</p>
          <p class="member__contrib"><span class="sr-only">${t({ fr: 'Contribution : ', en: 'Contribution: ' })}</span>${t(m.contribution)}</p>
          <div class="member__more" data-member-more>
            <dl class="member__facts">
              <div><dt>${t({ fr: 'Sous-équipes', en: 'Sub-teams' })}</dt><dd>${teamNames}</dd></div>
              ${m.level ? `<div><dt>${t({ fr: 'Niveau', en: 'Level' })}</dt><dd>${t(levels[m.level])}</dd></div>` : ''}
            </dl>
            <p class="member__bio">${t(m.bio)}</p>
          </div>
        </div>
        <span class="member__plus" aria-hidden="true">${icon('plus')}</span>
      </article>
    </li>`;
  };

  const chip = (name, value, label, count, checked) =>
    `<label class="chip"><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${label}${count !== undefined ? ` <span class="chip__count">${count}</span>` : ''}</span></label>`;

  return html`
${ctx.pageHero({
  num: '05',
  kicker: { fr: 'L’équipe', en: 'The team' },
  title: [{ fr: 'Quarante esprits,', en: 'Forty minds,' }, { fr: 'un seul robot.', en: 'one robot.' }],
  intro: { fr: 'Voici chaque élève, enseignant et mentor de Brébotique, et ce que chacun apporte à l’équipe. Filtrez par rôle ou par sous-équipe, ou cherchez un nom.', en: 'Here is every student, teacher and mentor of Brébotique, and what each of them brings to the team. Filter by role or sub-team, or search for a name.' },
})}

<section class="sec roster" aria-labelledby="roster-title">
  <div class="wrap">
    <h2 class="sr-only" id="roster-title">${t({ fr: 'Liste des membres', en: 'Member list' })}</h2>
    ${ROSTER_IS_PLACEHOLDER ? `<p>${phTag(t, { fr: 'Noms et photos provisoires', en: 'Placeholder names and photos' })}</p>` : ''}
    <form class="roster__controls" data-roster-form role="search" aria-label="${esc(t({ fr: 'Filtrer les membres', en: 'Filter members' }))}">
      <div class="search">
        <label class="search__label" for="roster-search">${t({ fr: 'Rechercher un membre', en: 'Search for a member' })}</label>
        <div class="search__field">${icon('search')}<input id="roster-search" type="search" name="q" autocomplete="off" placeholder="${esc(t({ fr: 'Nom, rôle, sous-équipe…', en: 'Name, role, sub-team…' }))}"></div>
      </div>
      <fieldset class="chips">
        <legend>${t({ fr: 'Rôle', en: 'Role' })}</legend>
        <div class="chips__row">
          ${['all', 'student', 'teacher', 'mentor'].map((g) => chip('group', g, t(groupsPlural[g]), counts[g], g === 'all'))}
        </div>
      </fieldset>
      <fieldset class="chips">
        <legend>${t({ fr: 'Sous-équipe', en: 'Sub-team' })}</legend>
        <div class="chips__row chips__row--scroll">
          ${chip('team', 'all', t({ fr: 'Toutes', en: 'All' }), undefined, true)}
          ${Object.entries(subteams).map(([k, v]) => chip('team', k, t(v)))}
        </div>
      </fieldset>
    </form>
    <p class="roster__status" data-roster-status aria-live="polite" data-template-many="${esc(t({ fr: '{n} membres affichés', en: '{n} members shown' }))}" data-template-one="${esc(t({ fr: '1 membre affiché', en: '1 member shown' }))}">${t({ fr: `${members.length} membres affichés`, en: `${members.length} members shown` })}</p>
    <ul class="members" data-roster>
      ${members.map(card)}
    </ul>
    <div class="roster__empty" data-roster-empty hidden>
      <p class="h3">${t({ fr: 'Aucun membre ne correspond à votre recherche.', en: 'No member matches your search.' })}</p>
      <button class="btn btn--ghost" type="button" data-roster-reset><span>${t({ fr: 'Réinitialiser les filtres', en: 'Reset filters' })}</span>${icon('close')}</button>
    </div>
  </div>
  <dialog class="member-dialog" data-member-dialog aria-labelledby="member-dialog-name">
    <div class="member-dialog__in">
      <button class="icon-btn member-dialog__close" type="button" data-member-close aria-label="${esc(t({ fr: 'Fermer', en: 'Close' }))}">${icon('close')}</button>
      <div class="member-dialog__media" data-md-media></div>
      <div class="member-dialog__body">
        <p class="member-dialog__group" data-md-group></p>
        <h2 class="member-dialog__name" id="member-dialog-name" data-md-name>${t({ fr: 'Membre', en: 'Member' })}</h2>
        <p class="member-dialog__role" data-md-role></p>
        <h3 class="member-dialog__label">${t({ fr: 'Contribution', en: 'Contribution' })}</h3>
        <p data-md-contrib></p>
        <div data-md-more></div>
      </div>
    </div>
  </dialog>
</section>`;
}
