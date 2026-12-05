# Brébotique — site Web CRC Aqua 2027

Site bilingue (français à la racine, anglais dans `en/`) de l’équipe de robotique du Collège Jean-de-Brébeuf.
Aucune dépendance : il faut seulement Node.js 18 ou plus récent.

## Commandes

```bash
npm run build      # génère le site dans dist/
npm run dev        # génère puis sert le site sur http://localhost:4173
npm run validate   # validation W3C HTML (vnu.jar, voir scripts/validate.mjs) et CSS
```

Pour la remise, téléversez **le contenu** de `dist/` sur le serveur fourni par CRC Robotique.
Tous les liens sont relatifs : le site fonctionne dans n’importe quel dossier.

## Modifier le contenu

| Quoi | Où |
| --- | --- |
| Nom des pages, titres, descriptions | `src/content/site.mjs` |
| Membres de l’équipe (noms, rôles, photos) | `src/content/team.mjs` |
| Texte de chaque page | `src/pages/*.mjs` |
| Styles | `src/assets/css/main.css` |
| Animations et interactions | `src/assets/js/main.js` |

Chaque texte s’écrit en paire `{ fr: '…', en: '…' }`. La génération échoue si une langue manque,
ce qui garantit qu’aucune page ne mélange les deux langues (règle 7.3.1).

## Avant la remise

- Remplacer tout ce qui porte l’étiquette « Contenu provisoire » (la génération affiche le nombre restant),
  puis mettre `showPlaceholderBadges: false` dans `src/content/site.mjs`.
- Ajouter les photos dans `src/assets/img/` (et `photo:` pour chaque membre dans `team.mjs`).
- Ajouter l’URL des vidéos (`embed`) dans `src/pages/media.mjs`.
- Mettre à jour la page « Utilisation de l’IA » (`src/pages/ai.mjs`) : toute utilisation non documentée
  disqualifie le site, et la limite est de 20 % par aspect (règle 7.1).
- Indiquer l’URL finale dans `site.url` pour les balises canoniques et Open Graph.
