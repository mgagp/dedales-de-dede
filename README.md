# Déterminant (nom provisoire)

Un parcours web interactif et coloré pour **sentir** ce qu'est le déterminant d'une matrice, avant toute formule.

État : prototype local. La spécification est dans [SPEC.md](SPEC.md), et la référence visuelle dans [design/maquette-v1.html](design/maquette-v1.html).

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

`?etape=1` à `?etape=5` ouvre directement une étape.
