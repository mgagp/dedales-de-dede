# Les Dédales de Dédé

[![Explorer](https://img.shields.io/badge/explorer-en%20ligne-7B4DFF)](https://mgagp.github.io/dedales-de-dede/)
[![Mise en ligne](https://github.com/mgagp/dedales-de-dede/actions/workflows/pages.yml/badge.svg)](https://github.com/mgagp/dedales-de-dede/actions/workflows/pages.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

Dédé est un petit carré curieux. Il explore les mathématiques, et on le suit **avec les mains** : on attrape, on déforme, on devine, on réussit un petit défi. La formule vient après, quand on sait déjà ce qu'elle raconte.

Ce n'est ni un cours ni un jeu d'exercices. C'est un outil pour bâtir une **intuition**, pour les adultes curieux qui ont un peu oublié leurs maths.

**Explorer :** https://mgagp.github.io/dedales-de-dede/

## Le premier dédale : Dédé et le nombre caché

Une matrice, c'est quatre nombres. Un seul autre nombre résume ce qu'elle fait au plan : son **déterminant**. En cinq scènes, on le voit grandir, tenir bon quand Dédé tourne, tomber à zéro et changer de signe, puis on démontre sa formule en rangeant deux triangles.

## État d'avancement

| | |
|---|---|
| **Jouable** | Les cinq scènes, en français, sur ordinateur et en format téléphone |
| **En cours** | Ajustements après chaque partie jouée |
| **À vérifier** | Essai sur un vrai téléphone |
| **Ensuite** | Un bac à sable sans consigne |

Pas de compte, pas de score, pas de chronomètre, aucune donnée recueillie.

## Pour en savoir plus

- [Vision](docs/vision.md) : l'intention, les principes et les évolutions possibles.
- [Spécification](SPEC.md) : le premier dédale en détail, ses exigences et ses décisions.
- [Maquette](design/maquette-v1.html) : la référence visuelle.

## Développement

```bash
pnpm install
pnpm dev        # serveur local
pnpm test       # calcul et défis (Vitest)
pnpm e2e        # parcours complet, téléphone et ordinateur (Playwright)
pnpm typecheck
pnpm lint
pnpm build      # version de production dans dist/
pnpm size       # poids de la page (limite de 300 Ko compressés)
```

`?etape=1` à `?etape=9` ouvre directement une étape. Les textes sont dans `src/content/fr.ts`, les réglages dans `src/engine/config.ts`.

## Mise en ligne

Chaque PR passe par la vérification complète. Chaque fusion sur `main` met le site à jour sur GitHub Pages, seulement si cette vérification réussit.

## Licence

[MIT](LICENSE)
