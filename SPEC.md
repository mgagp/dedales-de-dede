# Déterminant (nom provisoire) : spécification

> **Version** 0.5 · **Date** 2026-12-28 · **Auteur** Marc
> En cas de doute sur l'intention, le texte d'origine fait foi (`verbatim/`, local seulement).

## 1. Vision

Faire vivre la magie du déterminant à un **adulte curieux qui a un peu oublié ses maths**. Il touche, il devine, il réussit un petit défi, et il sait à chaque scène ce qu'il fait et pourquoi. Le mot « déterminant » est annoncé dès l'accueil, la formule attend.

**Piliers**
1. **La main avant la formule.** Chaque idée est d'abord un geste.
2. **Une idée par scène.**
3. **Éclatant et mystérieux.** Le visuel est une exigence, pas une finition.
4. **Exact.** On simplifie, on ne dit jamais rien de faux.

## 2. Décisions

| # | Décision | Date |
|---|---|---|
| D-1 | Public : adulte curieux, maths oubliées. Marc est le premier utilisateur. | 2026-12-28 |
| D-2 | Parcours guidé avec petits défis validés, sans score ni chronomètre. | 2026-12-28 |
| D-3 | Français d'abord. Textes séparés du code, pour ajouter l'anglais. | 2026-12-28 |
| D-4 | Téléphone et ordinateur dès le départ. | 2026-12-28 |
| D-5 | Le lien avec la cryptographie est présent, mais léger et proportionné. | 2026-12-28 |
| D-6 | Verbatim local, exclu de Git. Marc décidera plus tard de sa publication. | 2026-12-28 |
| D-7 | Go pour le prototype : style de la maquette v1, scènes 2 à 5, en local, sans GitHub. | 2026-12-28 |
| D-8 | Premiers retours de Marc : le visuel est bon, il manquait le **sens**. Chaque scène dit où on est, pourquoi, et ce qu'on vient d'accomplir. Le déterminant est nommé dès l'accueil. | 2026-12-28 |

## 3. Parcours

| Scène | Geste | Ce qu'on comprend | Prototype |
|---|---|---|---|
| 1. Une flèche | Attraper sa pointe | Deux nombres décrivent une flèche | Non |
| 2. La machine | Placer deux flèches sur deux étoiles | Une matrice, c'est où arrivent deux flèches. Tout le reste suit. | Oui |
| 3. L'aire | Obtenir 6, puis 6 sans angle droit | L'aire est multipliée par un seul nombre, peu importe la forme | Oui |
| 4. Zéro | Écraser Dédé | Des points se confondent : pas de retour en arrière | Oui |
| 5. L'envers | Obtenir −2 | Le signe dit si le plan est retourné | Oui |
| 6. `ad − bc` | Ranger deux triangles, puis choisir ses chiffres | La place de Dédé devient un rectangle a × d moins un coin b × c | Oui |
| 7. Et après | Bac à sable, 3D, clé secrète, liens formels | L'idée tient en 3D et en n dimensions | Annoncé |

## 4. Exigences

- **R-01 [M]** Les flèches se déplacent à la souris, au doigt et au clavier.
- **R-02 [M]** Le tableau de nombres et le dessin sont liés dans les deux sens.
- **R-03 [M]** Un curseur « Avant → Après » rejoue la transformation.
- **R-04 [M]** Chaque défi réagit en direct et dit ce qu'il manque. Une réussite explique pourquoi.
- **R-05 [M]** Un défi se valide au relâchement, jamais en passant par hasard sur la cible.
- **R-06 [M]** Aucun texte à lire ne disparaît seul : le joueur avance quand il veut. « Passer » est toujours offert.
- **R-07 [M]** Une couleur garde un seul sens : corail et turquoise pour les flèches, jaune pour l'endroit, lavande pour l'envers. Le sens ne repose jamais sur la couleur seule.
- **R-08 [M]** Les mouvements d'ambiance s'arrêtent d'eux-mêmes en 5 secondes au plus. L'animation suit le réglage « réduire les mouvements » du système, et un bouton toujours accessible permet de la remettre ou de l'enlever.
- **R-09 [M]** Le calcul vit dans un module pur et testé.
- **R-10 [M]** La page pèse moins de 300 Ko compressés.
- **R-11 [M]** Un défi en plusieurs parties montre une case par partie, cochée en direct.
- **R-12 [M]** On revient à l'accueil à tout moment, par le bouton « Accueil » ou par celui du navigateur.
- **R-13 [M]** Chaque scène a une courte mise en contexte et un complément dépliable. La réussite dit d'abord ce qu'on vient d'accomplir.
- **R-15 [M]** La scène « La machine » présente Dédé (un carré de 1 sur 1, dont les flèches sont les côtés), puis le compare avant et après, chiffres à l'appui. Assez de repères pour que quelqu'un qui se souvient un peu de ses maths fasse lui-même le lien.
- **R-16 [M]** La formule se démontre par découpage : des morceaux qui glissent sans changer de taille. Les nombres y restent entiers et positifs, avec b ≤ a et c ≤ d, pour que le dessin soit toujours exact. Le complément dit que la formule vaut aussi ailleurs.
- **R-14 [M]** Les boutons du tableau montrent le sens du mouvement (← → ↓ ↑), et des chevrons le rappellent autour de la flèche visée.

## 5. Cryptographie, en douceur

- Scène 4 : une clé dont le déterminant est nul permettrait de brouiller un message, jamais de le retrouver.
- Scène 7 : le chiffre de Hill. La clé est une matrice, et son déterminant doit être inversible modulo 26 (alphabet de 26 lettres).
- Pour aller plus loin : les réseaux de points de la cryptographie post-quantique.

## 6. Stack et structure

TypeScript, Vite, React, Motion, Vitest, Playwright, ESLint et pnpm, comme Whack-a-Mute. Graphique en SVG, sans bibliothèque. Écarts : pas de Howler tant qu'il n'y a pas de son, pas de Zod parce que les textes sont typés. GitHub Pages viendra plus tard.

- `src/engine/` : pur, sans React ni navigateur. `matrix.ts` (calcul), `pieces.ts` (preuve par découpage), `steps.ts` (défis et indices), `state.ts` (déroulement), `config.ts` (réglages).
- `src/content/fr.ts` : tous les textes.
- `src/ui/` : interface. `theme.css` règle toute l'ambiance.

## 7. Questions ouvertes

- **Q-1** Nom du projet.
- **Q-2** La mascotte Dédé convient-elle ?
- **Q-3** Publication du verbatim.
- **Q-4** Son : lequel ? Le prototype est muet.
