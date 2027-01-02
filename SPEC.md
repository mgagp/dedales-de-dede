# Dédé et le nombre caché : spécification

> Premier parcours du projet. L'intention générale et les évolutions possibles sont dans la [vision](docs/vision.md).

> **Version** 0.9 · **Date** 2026-12-30 · **Auteur** Marc
> En cas de doute sur l'intention, le texte d'origine fait foi (`verbatim/`, local seulement).

## 1. Vision

Faire vivre la magie du déterminant à un **adulte curieux qui a un peu oublié ses maths**. Il touche, il devine, il réussit un petit défi, et il sait à chaque scène ce qu'il fait et pourquoi. Le mot « déterminant » est annoncé dès l'accueil, la formule attend.

Les principes communs à tous les parcours sont dans la [vision](docs/vision.md#principes).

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
| D-9 | Nombres entiers seulement. Marc : un calcul avec des fractions est « à proscrire », les chiffres doivent s'enlever du chemin. | 2026-12-30 |
| D-10 | Grandir et s'orienter, en deux étapes. Marc : pour être en confiance dès le départ, il faut pouvoir compter les carrés au premier objectif. | 2026-12-30 |
| D-11 | Dédé est adopté. C'est un explorateur mathématique, qui n'est pas limité au déterminant. Le projet reste évolutif, mais on termine d'abord ce premier parcours. | 2026-12-30 |
| D-12 | Le projet s'appelle simplement « Dédé ». Dépôt public `mgagp/dede`, licence MIT. Le premier nom, « Les Dédales de Dédé », était trop compliqué. | 2027-01-02 |
| D-13 | Mise en ligne sur GitHub Pages, avec la recette de Whack-a-Mute. Marc garde la décision de chaque fusion. | 2026-12-30 |

## 3. Parcours

| Scène | Geste | Ce qu'on comprend | Prototype |
|---|---|---|---|
| 1. Une flèche | Attraper sa pointe | Deux nombres décrivent une flèche | Non |
| 2. La machine | Allonger deux flèches jusqu'à leurs étoiles et compter 6 carreaux, puis tourner d'un quart de tour | Une matrice, c'est où arrivent deux flèches. Grandir et s'orienter sont deux choses distinctes. | Oui |
| 3. L'aire | Trouver un autre rectangle de 6, puis 6 sans angle droit | L'aire est multipliée par un seul nombre, peu importe la forme | Oui |
| 4. Zéro | Écraser Dédé | Des points se confondent : pas de retour en arrière | Oui |
| 5. L'envers | Obtenir −2 | Le signe dit si le plan est retourné | Oui |
| 6. `ad − bc` | Pencher un rectangle de 6, ranger deux triangles, puis choisir ses chiffres | a × d ne suffit plus : il manque un coin, et ce coin vaut b × c | Oui |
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
- **R-15 [M]** La scène « La machine » présente Dédé (un carré de 1 sur 1, dont les flèches sont les côtés), puis le compare avant et après, aires à l'appui. Assez de repères pour que quelqu'un qui se souvient un peu de ses maths fasse lui-même le lien.
- **R-17 [M]** Un même nombre, 6, relie La machine, L'aire, Zéro et le début de La formule, où le joueur le fait lui-même tomber à 5 en penchant les deux flèches. Une surprise gardée pour une scène ne peut pas être découverte avant : dans La machine et L'aire, Dédé reste un rectangle, à l'endroit.
- **R-18 [M]** Une pièce à déplacer est désignée par une flèche courbée qui va jusqu'à sa case, une pièce à la fois.
- **R-19 [M]** Le parcours ne montre que des nombres entiers : les flèches avancent d'un carreau à la fois. L'arithmétique s'efface pour laisser la place au raisonnement. Pendant un mouvement, l'aire est arrondie et précédée de « ≈ ».
- **R-20 [M]** Le premier défi donne un rectangle dont les carreaux se comptent à l'œil. La mise à l'échelle vient d'abord, seule. La rotation vient ensuite, d'un bloc : l'aire et les carreaux restent visibles et inchangés pendant tout le mouvement.
- **R-16 [M]** La formule se démontre par découpage : des morceaux qui glissent sans changer de taille. Les nombres y restent entiers et positifs, avec b ≤ a et c ≤ d, pour que le dessin soit toujours exact. Le complément dit que la formule vaut aussi ailleurs.
- **R-14 [M]** Les boutons du tableau montrent le sens du mouvement (← → ↓ ↑), et des chevrons le rappellent autour de la flèche visée.

## 5. Cryptographie, en douceur

- Scène 4 : une clé dont le déterminant est nul permettrait de brouiller un message, jamais de le retrouver.
- Scène 7 : le chiffre de Hill. La clé est une matrice, et son déterminant doit être inversible modulo 26 (alphabet de 26 lettres).
- Pour aller plus loin : les réseaux de points de la cryptographie post-quantique.

## 6. Stack et structure

TypeScript, Vite, React, Motion, Vitest, Playwright, ESLint et pnpm, comme Whack-a-Mute. Graphique en SVG, sans bibliothèque. Écarts : pas de Howler tant qu'il n'y a pas de son, pas de Zod parce que les textes sont typés. Chaque fusion sur `main` met le site en ligne sur GitHub Pages, si la vérification complète passe.

- `src/engine/` : pur, sans React ni navigateur. `matrix.ts` (calcul), `pieces.ts` (preuve par découpage), `steps.ts` (défis et indices), `state.ts` (déroulement), `config.ts` (réglages).
- `src/content/fr.ts` : tous les textes.
- `src/ui/` : interface. `theme.css` règle toute l'ambiance.

## 7. Questions ouvertes

- **Q-3** Publication du verbatim.
- **Q-4** Son : lequel ? Le prototype est muet.
