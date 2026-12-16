# ProofGuard

Site gratuit, sans publicité et d'intérêt général qui aide à repérer une arnaque : SMS, mail, WhatsApp, lien ou numéro.
**L'analyse se fait entièrement sur l'appareil** : le message n'est jamais envoyé sur Internet. Le site fonctionne aussi hors connexion.

## Organisation

| Dossier | Contenu |
|---|---|
| `packages/detector` | Moteur de détection en TypeScript pur, plus le corpus d'évaluation (messages fictifs) |
| `packages/rules` | Règles de détection en JSON (familles, motifs, marques, types d'arnaque) |
| `packages/shared` | Types et jetons de design (couleurs dont le contraste est testé) |
| `apps/web` | Site Next.js : FR/EN, PWA hors connexion, analyse dans un Web Worker |

## Démarrer

```bash
pnpm install
pnpm rules:build
pnpm dev              # http://localhost:3000
pnpm test             # tests unitaires
pnpm detector:eval    # qualité du moteur sur le corpus
```

## Qualité mesurée

Le moteur est évalué sur deux jeux de messages fictifs :
- un ensemble de développement ;
- un jeu de contrôle séparé, jamais utilisé pour régler les règles.

Les chiffres honnêtes sont ceux du jeu de contrôle (`pnpm detector:eval --set holdout`).

## Licences

- **Code :** Apache-2.0 (`LICENSE`).
- **Règles de détection (`packages/rules/data`) :** CC BY-SA 4.0.

ProofGuard donne une indication, jamais une certitude.
