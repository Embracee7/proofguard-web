# ProofGuard — Phase 0 : plan

Statut : **en attente de validation**. Aucun code écrit.
Date : 2026-12-16.

---

## 1. Architecture

```
proofguard/
├─ apps/
│  └─ web/                 Next.js (App Router), Tailwind, next-intl, Serwist (service worker)
│     ├─ app/[locale]/…    pages publiques FR (racine) + /en
│     ├─ app/admin/…       back-office (phase 5)
│     ├─ app/api/…         k-anonymat, RDAP, déroulé, signalements, IA (phases 4-8)
│     ├─ workers/          detector.worker.ts, ocr.worker.ts (lazy)
│     └─ lib/local-db/     IndexedDB (règles, filtre, carnet local, jeu, dossier de preuves)
├─ packages/
│  ├─ detector/            moteur pur TS, sans DOM ni réseau (licence open source)
│  │  ├─ src/normalize     NFKC, caractères invisibles, leetspeak, confusables
│  │  ├─ src/extract       URL, domaines (tldts), numéros (libphonenumber-js),
│  │  │                    mails, IBAN (mod 97), montants, marques
│  │  ├─ src/signals       text / url / phone / email (familles de 5.4)
│  │  ├─ src/score         pondération, plafonds par famille, combinaisons, niveaux
│  │  ├─ src/explain       phrase d'explication en tête, réflexes, fiche liée
│  │  ├─ corpus/           scam/*.jsonl, legit/*.jsonl, holdout/*.jsonl
│  │  └─ eval/             CLI `pnpm detector:eval` (rapport JSON + Markdown)
│  ├─ rules/               DONNÉES versionnées : rules/v{n}.json, brands.json,
│  │                       tld-risk.json, shorteners.json, confusables.json,
│  │                       number-ranges.json + manifest signé (sha256)
│  ├─ shared/              schémas Zod, types, constantes (niveaux, catégories)
│  └─ db/                  schéma Drizzle + migrations (phase 4+)
├─ design/                 maquettes Main.dc.html, Outil.dc.html (ATTENDUES)
└─ docs/                   PLAN.md, décisions (ADR), sources vérifiées
```

Outils : pnpm workspaces + Turborepo, TypeScript strict, ESLint, Vitest, Playwright, axe-core, Lighthouse CI, GitHub Actions.

### Flux d'une analyse (zéro réseau)

```
saisie ─debounce 150 ms─▶ detector.worker (préchargé à l'ouverture de la page)
                           ├─ règles + marques lues depuis IndexedDB / cache SW
                           ├─ analyse locale ─▶ { score, niveau, signaux, surlignages, entités, conseils }
                           └─ (phase 4) filtre local de hachés ─▶ correspondance éventuelle
résultat ─▶ UI (jauge, surlignages, phrase, réflexes)
```

### Ce qui sort de l'appareil, et quand

| Action | Ce qui part | Vers | Par défaut ? |
|---|---|---|---|
| Analyse texte / image / QR / .eml | rien | — | — |
| Fraîcheur liste noire (k-anonymat) | 5 caractères hex du SHA-256 du domaine | notre serveur | oui (phase 4) |
| Âge du domaine (RDAP) | le domaine seul | notre serveur → registre | à décider (Q9) |
| Déroulé d'un lien raccourci | l'URL raccourcie | notre serveur → site | sur clic |
| Signalement d'un site | URL + catégorie + capture masquée | notre serveur | sur clic |
| Analyse IA | texte masqué | notre serveur → Anthropic | sur clic + écran d'avertissement |

### Moteur : choix structurants

- **Règles = données** : chaque règle a `id`, `langs`, `family`, `patterns` (regex limitées à un sous-ensemble sûr, vérifiées anti-ReDoS au build), `weight`, `combine`, textes FR/EN, `examples.pos/neg`. Les exemples de chaque règle sont des tests unitaires automatiques.
- **Score** : somme pondérée, chaque famille plafonnée (comptée une fois), bonus de combinaison, plafond 100. Niveaux 0-14 / 15-34 / 35-59 / 60-100.
- **Manifest** : `rules/manifest.json` = version + sha256 de chaque fichier ; le worker refuse un fichier dont le hash ne correspond pas. Servi depuis notre propre origine.
- **Performance < 100 ms** : regex compilées une fois au démarrage du worker, worker démarré au chargement de la page (pas au premier collage), budget mesuré par un test de perf en CI.
- **Domaines** : analyse sur l'hôte complet **et** le domaine enregistrable (tldts, suffixes privés inclus pour `*.github.io`, `*.pages.dev`…).

---

## 2. Modèle de données (Postgres + Drizzle, phase 4+)

Phase 1 n'utilise **aucune base** : tout est statique ou local.

| Table | Colonnes principales |
|---|---|
| `domains` | id, host, registrable, kind (`host` \| `url_prefix`), sha256, prefix5, status (`reported`/`suspect`/`confirmed`/`disputed`/`removed`), category, sources[], report_count, first_seen, last_seen, removed_at |
| `domain_reports` | id, domain_id, category, channel, masked_capture_ref (nullable), reporter_fp (hash du jour), created_at |
| `daily_salts` | day, salt (supprimé après J+2) |
| `feeds` / `feed_items` | flux publics : url, licence vérifiée, fréquence / item brut, domaine, vu le |
| `official_domains` | registrable, organisme, catégorie, pays, source_url, verified_at |
| `official_numbers` | e164, organisme, type, source_url, verified_at, verified_by |
| `number_ranges` | préfixe, type (surtaxé / démarchage / court payant), pays, source_url, verified_at |
| `brands` | id, nom, alias[], domaines officiels[], pays[] |
| `scams` | slug, catégorie, canaux[], publics[], contenu FR/EN (JSON), sources[], publié |
| `alerts` | id, scam_id?, gravité, canal, pays, contenu FR/EN, sources[], statut, published_at |
| `sources` / `source_items` | veille : url, type, langue, fiabilité, robots_ok, cgu_vérifiées / item, hash, cluster_id |
| `rule_versions` | version, sha256, métriques d'évaluation (JSON), statut, créé par |
| `quiz_items` | id, texte FR/EN, est_arnaque, explication, niveau, scam_id? |
| `disputes` | id, domain_id, motif, contact (facultatif), statut, décision |
| `stats_daily` | jour, catégorie, compteur (aucun contenu, aucun identifiant) |
| `admin_users` | id, email, rôle, 2FA |
| `audit_log` | id, acteur, action, cible, avant/après, date |
| `phone_watchlist` | **désactivée, vide**, protégée par un drapeau de config (cf. brief 2.1) |

Côté navigateur (IndexedDB) : `rules`, `hash_filter`, `my_numbers` (carnet local), `quiz_progress`, `evidence_case` (dossier de preuves).

---

## 3. Découpage de la phase 1

1. Monorepo, CI (lint, types, tests), Turborepo.
2. Design system : tokens couleurs + vérification automatique des contrastes, polices auto-hébergées, logo/favicons/icônes PWA, composants (bouton, jauge, surlignage, carte signal, bloc pleine largeur), page `/design-system`.
3. `packages/detector` : normalisation, extraction, signaux texte/lien/numéro, score, explications. Tests unitaires.
4. Règles v1 + `brands.json` + listes (TLD à risque, raccourcisseurs) avec source pour chaque entrée.
5. Corpus ≥ 300 + 300 + jeu de contrôle séparé ; `pnpm detector:eval` ; seuils bloquants en CI.
6. `/verifier` (texte, lien, numéro) + worker + résultat animé + liens désamorcés.
7. Accueil, i18n FR/EN, pages légales en squelette `[À COMPLÉTER]`.
8. PWA hors ligne (Serwist), test Playwright en mode avion.
9. Lighthouse CI ≥ 95, axe sans erreur. Déploiement de préproduction.

Livrable : démo locale + rapport d'évaluation + résumé.

---

## 4. Points d'attention (je préfère les signaler maintenant)

1. **Maquettes absentes** : le dossier `/design/` est vide. Je ne peux pas reproduire fidèlement le design sans elles.
2. **Partage Android** : avec la Web Share Target API en `GET`, le texte partagé passerait dans l'URL et donc au serveur. Je propose un `POST` **intercepté par le service worker**, qui ne touche jamais le réseau.
3. **Raccourci iPhone** : un Raccourci partageable doit être créé sur un appareil Apple et partagé par un lien iCloud. Je peux fournir la recette pas à pas et la page d'installation, mais le lien iCloud devra être créé par toi.
4. **Safe Browsing** : je dois vérifier (a) la version actuelle de l'API (v4 Update API ou v5) et (b) si les conditions permettent de **redistribuer** les préfixes de Google aux navigateurs de nos utilisateurs. Si ce n'est pas permis, la comparaison se ferait sur notre serveur via notre propre k-anonymat, sans exposer l'URL à Google.
5. **Analyse IA** : la phrase « Il n'est pas conservé » n'est exacte que pour **nous**. Anthropic applique sa propre politique de conservation des données de l'API, et c'est un transfert hors UE. Le texte de l'écran d'avertissement et la politique de confidentialité devront le dire (formulation à vérifier sur leurs conditions au moment de la phase 8).
6. **Masquage des noms propres** avant envoi à l'IA : faisable en partie seulement (heuristiques). Je l'afficherai comme « aide au masquage », avec relecture par l'utilisateur avant envoi.
7. **Biais du corpus** : si j'écris les règles **et** les messages de test, les chiffres seront trop optimistes. Je propose un jeu de contrôle rédigé séparément (par un agent qui ne voit pas les règles) et enrichi avec des exemples reformulés à partir des publications officielles, jamais utilisé pour régler les poids.
8. **Sel quotidien** : avec un sel qui change chaque jour, la même personne qui signale le même site deux jours de suite compte pour deux signaleurs. Je propose de garder le sel quotidien (meilleur pour la vie privée) et d'exiger 3 signaleurs **sur une fenêtre de 24 h** ou présence dans un flux.
9. **Liste noire au domaine** : beaucoup de phishing est hébergé sur des plateformes partagées (Google Sites, Firebase, pages GitHub…). Bloquer le domaine entier serait faux ; d'où `kind = url_prefix` pour ces hébergeurs, avec le hash du préfixe d'URL.
10. **`/que-faire`** apparaît en phase 3 mais pas dans la liste des routes. Je suppose que c'est `/urgence` ; à confirmer.
11. **Push web sur iPhone** : seulement si le site est installé sur l'écran d'accueil.
12. **Turnstile** est un script Cloudflare : chargé uniquement sur les formulaires (signaler, contester, IA), jamais sur `/verifier`.

---

## 5. Questions

### Bloquantes pour la phase 1
- **Q1. Maquettes** : peux-tu déposer `Main.dc.html` et `Outil.dc.html` dans `proofguard/design/` ?
- **Q2. Hébergement** (UE) : recommandation **Vercel (région Paris) + Neon ou Supabase (Francfort / Paris)** pour la simplicité, ou un hébergeur français (Scaleway, Clever Cloud) si tu veux éviter un prestataire américain. Ton choix ?
- **Q3. Licence du moteur** : je propose **Apache-2.0** pour `packages/detector` (protection brevets, réutilisable par d'autres projets) et **CC BY-SA 4.0** pour les règles et fiches. Le site lui-même : propriétaire, ou AGPL-3.0 si tu veux tout ouvrir.
- **Q4. Tutoiement** en français partout (comme l'exemple du brief), y compris pour les seniors ? Recommandation : oui, avec un ton chaleureux.
- **Q5. URLs anglaises** : traduites (`/en/check`, `/en/scams`) — meilleur pour le SEO, ma recommandation — ou identiques (`/en/verifier`) ?

### Nécessaires plus tard
- **Q6.** Nom de domaine (besoin pour le Raccourci iPhone, Open Graph, sitemap).
- **Q7.** Éditeur du site pour les mentions légales (toi en personne, une association, une entreprise ?).
- **Q8.** Mesure d'audience : aucune, ou outil sans cookie auto-hébergé (ex. Umami, Plausible) ?
- **Q9.** RDAP automatique (le domaine seul part vers notre serveur à chaque analyse contenant un lien, sans journalisation) ou seulement sur bouton ? Recommandation : automatique, documenté dans la page confidentialité.
- **Q10.** Clés : Google Safe Browsing (phase 4), Cloudflare Turnstile + Upstash (phase 4), Anthropic (phases 6 et 8), VAPID pour le push (je peux les générer).
- **Q11.** Compte GitHub / dépôt cible (public dès le départ pour le moteur ?).
