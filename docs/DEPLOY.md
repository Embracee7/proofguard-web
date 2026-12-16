# Déploiement sur Vercel

Configuration : `apps/web/vercel.json`.
- Région des fonctions : `cdg1` (Paris).
- Installation avec la version de pnpm déclarée dans `packageManager`, via corepack.
- Le build régénère les règles avant `next build`.

## Réglages du projet Vercel (une seule fois)

1. **Root Directory :** `apps/web`. Vercel installe quand même tout le monorepo.
2. **Node.js :** 24.x.
3. **Variables d'environnement :** aucune n'est requise pour l'instant. `NEXT_PUBLIC_SITE_URL` sera à renseigner quand le domaine sera choisi (Q6). En attendant, l'adresse `*.vercel.app` de production est utilisée.
4. **Désactiver ce qui ajoute des scripts ou de la mesure :**
   - Web Analytics : désactivé ;
   - Speed Insights : désactivé ;
   - Vercel Toolbar : désactivée sur les prévisualisations, pour rester cohérent avec la CSP.

## Points à garder en tête

- **Plan Hobby :** réservé à un usage personnel ou non commercial (conditions de Vercel). ProofGuard est gratuit et sans pub, mais un éventuel bouton de dons est à vérifier avec les règles d'usage de Vercel.
- **Localisation :** Vercel Inc. est une société américaine. Les fonctions tournent à Paris, mais les fichiers statiques passent par son réseau mondial. Les pages légales le disent. Le contrat de traitement des données (DPA) de Vercel est à signaler dans la politique de confidentialité.
