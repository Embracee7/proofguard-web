# ProofGuard — Brief complet pour Claude Code (v2)

> Mode d'emploi : crée un dossier de projet vide, mets ce fichier à la racine sous le nom `BRIEF.md`, place les maquettes `Main.dc.html` et `Outil.dc.html` dans `/design/`, puis dis à Claude Code :
> **« Lis BRIEF.md en entier, puis commence la phase 0. »**

---

## 0. Ton rôle et ta façon de travailler

Tu es le développeur principal de **ProofGuard**, un site **gratuit, sans pub et d'intérêt général** qui aide n'importe qui à repérer une arnaque (SMS, mail, WhatsApp, appel, QR code, faux site) et à réagir si c'est trop tard. Objectif : le meilleur outil anti-arnaque grand public, si simple qu'une grand-mère s'en sert seule, si bon qu'on le partage à toute sa famille.

Règles de travail :

1. **Plan d'abord.** Phase 0 : architecture, schéma de données, découpage, liste de questions bloquantes. Tu attends ma validation avant d'écrire du code.
2. **Une phase à la fois** (section 15). À la fin de chacune : tests verts, démo locale, résumé de ce qui est fait, ce qui reste, et les décisions que je dois prendre.
3. **Ne devine pas ce qui me revient** : nom de domaine, hébergeur, clés d'API, choix juridiques, textes légaux. Pose la question.
4. **Zéro invention.** Aucune statistique, aucun témoignage, aucun nombre d'utilisateurs, aucun logo de partenaire, aucune citation inventée. Une info manquante devient un emplacement `[À COMPLÉTER]` bien visible.
5. **Vérifie chaque ressource externe avant de l'utiliser** (numéro officiel, URL d'un service public, flux RSS, API, conditions d'utilisation). Si tu ne peux pas vérifier, signale-le au lieu de l'écrire.
6. TypeScript strict, code testé, commits petits et clairs, jamais de secret dans le dépôt (`.env.example` fourni).

---

## 1. Principes non négociables

- **Rien ne quitte l'appareil par défaut.** L'analyse des messages, des captures d'écran et des QR codes se fait **dans le navigateur**. Le serveur ne reçoit jamais le contenu d'un message, sauf action volontaire et explicite de l'utilisateur (section 8).
- **Fonctionne hors connexion** une fois le site ouvert (PWA + service worker + cache des règles et des listes).
- **Gratuit, sans compte, sans pub, sans traceur, sans cookie non essentiel.** Polices et scripts auto-hébergés. Audience mesurée seulement si je le valide, avec un outil sans cookie.
- **Honnête.** Un score n'est jamais une certitude ; un message sans signal n'est pas forcément sûr. Les formulations restent prudentes (« signaux d'arnaque », « suspect », « probablement »).
- **Accessible à tous** : WCAG 2.2 AA, langage simple, gros boutons, mode « lecture facile » (section 7.9).
- **Rapide** : Lighthouse ≥ 95 sur mobile, première analyse < 100 ms après collage.
- **Bilingue FR / EN** dès le départ, architecture prête pour d'autres langues (fichiers de traduction, règles de détection par langue).
- **Code du moteur de détection open source** (licence à me proposer) : c'est un argument de confiance.

---

## 2. Cadre juridique : ce qu'on fait et ce qu'on ne fait pas

Ces choix sont **déjà tranchés**, respecte-les :

### 2.1 Pas de liste noire publique de numéros de téléphone ni d'adresses mail (pour l'instant)

- Un numéro de téléphone ou une adresse mail d'un particulier est une **donnée personnelle**. Les hacher ne change rien : c'est une pseudonymisation, le RGPD s'applique toujours.
- Associer publiquement un numéro ou un mail à une arnaque revient à traiter des **données relatives à des infractions** (article 10 du RGPD). En France, seuls certains acteurs listés par la loi (article 46 de la loi Informatique et Libertés) peuvent le faire. Un site privé n'en fait pas partie.
- De plus, les numéros sont souvent **usurpés** : on accuserait des innocents.
- **Donc** : pas de base communautaire de numéros ou de mails « signalés » côté serveur. À la place, on fait ce qui est légal **et** utile (section 6.3) : reconnaissance des numéros **officiels** d'entreprises et d'administrations (un standard d'entreprise n'est pas une donnée personnelle), des tranches de numéros réglementées (surtaxés, démarchage), et redirection vers les canaux officiels (33700, signal-spam.fr, 17cyber.gouv.fr).
- Prévois l'architecture pour pouvoir activer un jour une liste de numéros **si** un avis juridique ou un partenariat avec un acteur habilité le permet, mais **désactivée et sans données**.

### 2.2 Ce qu'on peut faire : la liste noire de **sites et de liens**

- Les domaines de sites de phishing ne sont, en règle générale, pas des données personnelles. C'est le cœur de notre liste noire (section 6).
- On combine : flux publics de menaces + signalements de nos utilisateurs (modérés) + détection de domaines sosies.
- Toujours prévoir **contestation** et **retrait** (un site légitime peut être signalé à tort).

### 2.3 Autres règles

- **Contenu des sources** : on ne copie jamais un article. On reformule, on résume, on cite et on met un lien.
- **API Google Safe Browsing** : autorisée seulement pour un usage non commercial (c'est notre cas). On utilise l'**Update API** (listes de préfixes de hachés téléchargées et comparées localement) et **pas** la Lookup API, pour ne pas envoyer les URL des utilisateurs à Google. Respecte leurs règles : formulations prudentes, attribution à Google uniquement sur les alertes issues de leur liste, données de moins de 30 minutes pour afficher un avertissement. Demande-moi la clé.
- **Pages légales** : mentions légales, confidentialité, conditions d'utilisation, à rédiger en squelette avec `[À COMPLÉTER]`. Je les ferai relire.
- **Hébergement dans l'UE.**

---

## 3. Design (reproduire fidèlement `/design/`)

- **Couleurs** : nuit `#0b0f2a` (fond), panneau `#151b44`, bordure `#2a3270`, **rose** `#ff2d6f` (danger, actions ; `#e0115f` pour du texte sur blanc), **bleu** `#6c8cff` (confiance, vie privée), blanc, gris clair `#f2f3fb`, textes secondaires `#c4cbec` (sur sombre) et `#4b5275` (sur clair). Vérifie tous les contrastes.
- **Typo** : Space Grotesk 700 (titres), Inter (texte), **auto-hébergées**.
- **Logo** : bouclier rose et coche blanche (SVG dans la maquette). Prévois favicon, icônes PWA, image Open Graph.
- **Signature visuelle** : le téléphone avec le SMS surligné et les étiquettes explicatives (hero), la jauge circulaire de score, les surlignages roses dans le texte, les blocs pleine largeur alternant nuit / blanc / bleu / rose.
- Icônes SVG au trait (Lucide), jamais d'emoji.
- Micro-animations : surlignages qui apparaissent un par un, jauge qui se remplit, étiquettes qui se posent. Désactivées si `prefers-reduced-motion`.
- Composants réutilisables documentés (Storybook ou page `/design-system` interne).

---

## 4. Stack technique (propose mieux si tu as une vraie raison)

- **Next.js** (App Router, dernière version stable), TypeScript, Tailwind CSS.
- **Postgres** hébergé dans l'UE (Supabase ou Neon) + Drizzle ORM.
- Monorepo pnpm : `apps/web`, `packages/detector` (moteur pur TypeScript, sans DOM, exécuté dans un Web Worker), `packages/shared`, plus tard `apps/extension`.
- Bibliothèques : `libphonenumber-js` (numéros), `tldts` (domaines), `punycode` + table de confusables Unicode (homoglyphes), `tesseract.js` (OCR local), `jsQR` ou `zxing-wasm` (QR codes), `postal-mime` (lecture de fichiers .eml), `zod`.
- Anti-abus : Cloudflare Turnstile + limitation de débit (Upstash Redis ou équivalent).
- Tâches planifiées : cron (Vercel, Cloudflare ou GitHub Actions).
- **API Anthropic** (`claude-sonnet-5-5`), côté serveur uniquement : veille (section 9) et analyse approfondie volontaire (section 8).
- Tests : Vitest, Playwright, axe-core, Lighthouse CI.

---

## 5. Le moteur de détection (le cœur)

### 5.1 Entrées acceptées (toutes analysées localement)

1. **Texte collé** (SMS, mail, WhatsApp, message de réseau social).
2. **Capture d'écran** : OCR local (tesseract.js, modèles FR + EN mis en cache), puis analyse du texte. On montre l'image avec les zones suspectes encadrées.
3. **QR code** (photo ou image) : décodage local, puis analyse de l'URL obtenue. Arnaque au QR code sur parcmètres, colis, faux PV : à couvrir.
4. **Lien seul** ou **numéro seul** (champ rapide).
5. **Fichier .eml** (mail exporté) : en-têtes analysés localement (résultats SPF / DKIM / DMARC présents dans les en-têtes, `Reply-To` différent de `From`, nom affiché trompeur, liens réels derrière les textes cliquables).
6. **Partage direct depuis le téléphone** :
   - Android : la PWA installée apparaît dans le menu « Partager » (Web Share Target API).
   - iPhone : Safari ne gère pas cette API. Fournis un **Raccourci Apple** téléchargeable qui ouvre `https://<domaine>/verifier#t=<texte encodé>`. Le texte passe dans le **fragment** (`#`), qui n'est **jamais envoyé au serveur**. Explique pas à pas comment l'installer.

### 5.2 Sortie

`{ score 0–100, niveau, signaux[], surlignages[], entités[], conseils[] }`

- Chaque signal : id, titre, explication en une phrase simple, poids, extrait repéré, bon réflexe.
- Entités extraites et normalisées : URL, domaines, numéros (E.164), mails, IBAN (masqués à l'affichage), montants, marques citées.
- Analyse en direct pendant la frappe (debounce 150 ms) dans un **Web Worker**.

### 5.3 Les règles sont des données

- Fichiers versionnés `rules/v{n}.json` (motifs FR et EN, poids, catégorie, textes d'explication), signés par un hash, téléchargés et mis en cache pour le hors-ligne.
- Une règle = id, langue(s), motifs, poids, catégorie, conditions de combinaison, textes FR/EN, exemples positifs et négatifs.

### 5.4 Familles de signaux (minimum)

**Texte** : urgence artificielle · menace de blocage / suspension · petits frais à payer · thème livraison · demande de codes, mot de passe, carte, CVV, IBAN, pièce d'identité, selfie · faux conseiller bancaire (opération suspecte, compte sécurisé, « ne raccrochez pas », « on va vous envoyer un coursier récupérer votre carte ») · arnaque au proche (nouveau numéro, besoin d'argent) · paiement intraçable (cartes cadeaux, recharges prépayées, crypto, mandat) · faux gain / remboursement · organisme officiel imité (Assurance maladie, impôts, ANTS, amendes, CPF, CAF, France Travail, Crit'Air ; IRS, HMRC, péages en anglais) · menace juridique · formule impersonnelle · incitation à cliquer / rappeler · faux acheteur ou vendeur entre particuliers · faux placement / crypto · « mauvais numéro » qui engage la conversation · demande de secret · prise de contrôle à distance (AnyDesk, TeamViewer, faux support technique) · sextorsion et faux chantage webcam · faux recruteur / mission rémunérée « like ou avis » · faux livreur qui demande un code · arnaque sentimentale · faux site de vente (prix cassés) · faux héritage · faux huissier · usurpation d'un dirigeant (arnaque au président) · arnaque au faux RIB (changement de coordonnées bancaires d'un fournisseur ou d'un employeur) · faux conseiller « énergie / rénovation » avec aides de l'État.

**Liens** : lien raccourci · adresse IP · punycode / homoglyphes · extension de domaine à risque · **marque dans un domaine qui n'est pas le sien** (base de marques et de leurs domaines officiels, par pays, versionnée) · **distance d'édition avec un domaine officiel** (`amaz0n`, `paypa1`) · mots-clés louches dans le domaine · `@` dans l'URL · sous-domaines en cascade (`laposte.fr.suivi-colis.top`) · **domaine très récent** (âge obtenu via RDAP, section 6.4) · présent dans notre liste noire ou dans les flux publics (section 6).

**Numéros** : surtaxés (08 9x…, numéros courts payants) · tranches réservées au démarchage · numéro mobile qui prétend être une administration · **numéro officiel connu** (alerte usurpation, section 6.3) · indicatif étranger inattendu.

**Mails** : nom affiché qui imite une marque avec une adresse d'un autre domaine ou d'un webmail gratuit · domaine sosie · échec SPF/DKIM/DMARC dans les en-têtes · `Reply-To` différent.

### 5.5 Score et verdict

- Somme pondérée plafonnée à 100, chaque famille comptée une fois, bonus de combinaison (lien + paiement, urgence + code…).
- Liste noire de sites (section 6) ou alerte Safe Browsing : forte hausse du score.
- Niveaux : 0–14 aucun signal évident · 15–34 à vérifier · 35–59 prudence · 60–100 très probablement une arnaque.
- **Explication en une phrase en tête** du résultat, en langage courant : « Ce message te presse de payer 1,99 € via un lien qui imite La Poste : c'est la forme classique de l'arnaque au faux colis. »
- Lien vers la fiche d'arnaque correspondante (section 7.3) quand le type est reconnu.

### 5.6 Qualité mesurée

- Corpus de test dans `packages/detector/corpus/` : **au moins 300 messages d'arnaque fictifs** (FR + EN, toutes familles) **et 300 messages légitimes** (vraies notifications de livraison, banques, rendez-vous médicaux, messages entre amis, codes 2FA légitimes, publicités honnêtes).
- `pnpm detector:eval` : précision, rappel, faux positifs par famille et par langue, matrice de confusion.
- Objectifs : rappel ≥ 92 % ; faux positifs (score ≥ 35 sur un message légitime) ≤ 4 %.
- La CI bloque toute règle qui fait baisser ces chiffres.

---

## 6. Liste noire de sites et vérification des liens

### 6.1 Sources

- **Flux publics** de domaines et d'URL de phishing (récupérés par une tâche planifiée), **après vérification de leurs licences et conditions** : par exemple Phishing.Database (GitHub), phishunt.io (CC0), le flux communautaire OpenPhish, URLhaus (abuse.ch), la liste d'avertissement de CERT.PL. Pas PhishTank : les inscriptions y sont fermées.
- **Google Safe Browsing Update API** (voir 2.3), comparée localement.
- **Signalements des utilisateurs** (6.2).
- **Domaines sosies détectés** par la veille (section 9) et validés en modération.

### 6.2 Signaler un site ou un lien

- Formulaire : URL, catégorie d'arnaque, canal de réception, capture facultative (texte masqué automatiquement : numéros de carte, IBAN, mails, numéros de téléphone).
- Turnstile, limitation de débit, empreinte de signaleur hachée avec un **sel qui change chaque jour** (dédoublonnage sans identifier personne).
- Statuts : `signalé` → `suspect` (≥ 3 signaleurs distincts ou présence dans un flux public) → `confirmé` (validation par un modérateur) → `contesté` → `retiré`. Seuls `suspect` et `confirmé` sont affichés.
- **Liste blanche** des domaines officiels (banques, administrations, transporteurs, grandes plateformes) : ils ne peuvent jamais être listés.
- **Contestation** publique (`/contester`) : l'entrée est masquée le temps de la vérification. Journal d'audit de toutes les décisions.
- Retrait automatique d'un domaine sans signalement ni présence dans un flux depuis 6 mois (configurable).
- Proposer en un clic, après un signalement, d'aller aussi le signaler sur les canaux officiels (signal-spam.fr, PHAROS via internet-signalement.gouv.fr, 33700 pour un SMS).

### 6.3 Les numéros, sans base de signalements

- **Annuaire officiel** (`official_numbers`) : numéros publics de standards et de services clients de banques, administrations, transporteurs et opérateurs, **chacun avec sa source vérifiée** et sa date de vérification. Si l'utilisateur entre ou colle un de ces numéros :
  > « C'est bien un numéro officiel de [organisme]. Mais les escrocs savent afficher ce numéro à la place du leur. Si on t'a appelé de ce numéro pour te demander un code ou un virement : raccroche et rappelle toi-même le numéro au dos de ta carte ou sur le site officiel. »
- **Tranches réglementées** : numéros surtaxés (avec lien vers l'annuaire inversé officiel des numéros à valeur ajoutée, à vérifier), tranches réservées au démarchage commercial (à vérifier sur service-public.fr), numéros courts payants.
- **Mobile qui se présente comme une administration** : signal fort.
- **Mon carnet local** : l'utilisateur peut marquer un numéro comme « arnaque reçue » **dans son navigateur uniquement** (IndexedDB), pour s'en souvenir et l'exporter dans son dossier de preuves (section 7.2). Rien n'est envoyé.
- Bouton « Signaler ce numéro au 33700 » avec explication.

### 6.4 Vérification d'un lien

- Analyse de forme (section 5.4) instantanée, locale.
- Vérification de liste noire **sans révéler l'URL** : téléchargement périodique d'un **filtre compact de hachés** (Bloom ou préfixes) dans IndexedDB + requête par **k-anonymat** pour la fraîcheur (le navigateur envoie les 5 premiers caractères du SHA-256 du domaine, le serveur renvoie les suffixes, la comparaison se fait sur l'appareil).
- **Âge du domaine** : requête RDAP faite par notre serveur avec **le domaine seul** (jamais l'URL complète), avec cache. « Ce site a été créé il y a 3 jours » est un signal très fort.
- **Déroulé d'un lien raccourci** (option, sur bouton explicite) : notre serveur suit les redirections en `HEAD` depuis un environnement isolé, sans exécuter la page, et affiche la destination finale. Explique que le site visé verra une visite venant de notre serveur, pas de l'utilisateur.
- Les liens ne sont **jamais cliquables** dans l'outil (affichés « désamorcés » : `laposte-suivi[.]info`).

---

## 7. Fonctionnalités qui rendent le site inoubliable

### 7.1 Le vérificateur (page `/verifier`)
Saisie unique qui accepte texte, image, QR code, lien, numéro, .eml (glisser-déposer, coller, bouton photo). Résultat animé : jauge, surlignages, phrase d'explication, signaux, réflexes, fiche liée. Boutons « Signaler ce site », « Demander l'avis d'un proche », « Je me suis fait avoir ».

### 7.2 « Je me suis fait avoir » : le mode urgence et le **dossier de preuves**
C'est ce qui justifie le nom *Proof*Guard.
- Parcours guidé, calme et rassurant, qui pose 3 à 5 questions : qu'as-tu donné ou fait ? (numéros de carte / code reçu par SMS / identifiants / pièce d'identité / virement / accès à distance à ton ordinateur / argent liquide ou carte remise à un coursier).
- Il en sort une **liste d'actions dans le bon ordre**, avec cases à cocher et chronomètre (« fais opposition maintenant »). Numéros et liens officiels **vérifiés** (opposition bancaire, 17cyber.gouv.fr, plainte en ligne quand elle est possible, conseils pour le remboursement par la banque).
- **Dossier de preuves généré localement** : chronologie (date, heure, canal, ce qui s'est passé), captures d'écran ajoutées, liens et numéros concernés, montants, actions déjà faites. Export **PDF** prêt à joindre à une plainte ou à une contestation bancaire. Rien n'est stocké sur nos serveurs.
- Modèles de courriers à remplir : contestation d'opération auprès de la banque, dépôt de plainte par courrier, demande de remboursement. Champs à compléter, aucun conseil juridique personnalisé, avec rappel de consulter un professionnel ou une association d'aide aux victimes.

### 7.3 Bibliothèque des arnaques (`/arnaques`)
- Au moins **20 fiches** FR + EN au lancement (toutes les familles de 5.4). Chacune : comment ça marche (schéma en 3 étapes illustré), exemples fictifs **à tester dans l'outil en un clic**, comment la reconnaître, le bon réflexe, que faire si tu t'es fait avoir, sources.
- Filtres par canal, par thème, par public (seniors, étudiants, vendeurs en ligne, entreprises).
- Chaque fiche est une excellente page SEO (données structurées `HowTo`, `FAQPage`).

### 7.4 Les alertes du moment (`/alertes`)
Fil des nouvelles arnaques issu de la veille (section 9), validé avant publication : date, niveau, canal, exemple fictif, réflexe, sources. Bandeau « Alerte du moment » sur l'accueil. Flux RSS. Notifications push web **sur demande uniquement**.

### 7.5 « Arnaque ou pas ? » : le jeu d'entraînement
- Des séries de 10 messages (vrais messages légitimes et arnaques fictives), réponse en un geste (glisser à droite ou à gauche), explication après chaque réponse.
- Défi du jour, série de bonnes réponses, niveaux (débutant, confirmé, expert), score final partageable en image (« J'ai repéré 9 arnaques sur 10 »), **sans compte** (progression dans le navigateur).
- Mode « défi famille » : un lien pour jouer la même série que soi et comparer.
- C'est notre moteur de viralité : soigne-le particulièrement.

### 7.6 Demander l'avis d'un proche
Un bouton génère une **carte image** du résultat (message flouté sauf les passages surlignés, score, verdict) à envoyer par WhatsApp ou SMS via le partage natif, avec le lien vers ProofGuard. Rien ne passe par nos serveurs.

### 7.7 Baromètre des arnaques
Page publique avec des **chiffres agrégés et anonymes** issus de nos propres données : catégories d'arnaques les plus signalées cette semaine, tendances, nouveaux domaines bloqués. Compteurs par catégorie seulement, jamais de contenu ni d'identifiant. Les données s'accumulent avec le temps ; au lancement, la page affiche honnêtement qu'il n'y en a pas encore assez.

### 7.8 Kit de prévention à partager
Pour associations, mairies, EHPAD, écoles, entreprises : affiches et fiches réflexes imprimables (PDF A4 et A3, avec QR code vers le site), présentation de sensibilisation, petit **widget intégrable** (`<iframe>` ou script) « Vérifier un message » pour leurs sites. Tout est gratuit et libre de réutilisation.

### 7.9 Mode lecture facile
Interrupteur visible : texte agrandi, contrastes renforcés, phrases encore plus courtes, **lecture à voix haute** du verdict et des conseils (synthèse vocale du navigateur, locale), un seul conseil à la fois. Pensé pour les seniors et les personnes peu à l'aise avec le numérique.

### 7.10 Extension navigateur (phase ultérieure)
Chrome, Firefox, Edge : alerte avant d'ouvrir un domaine sosie ou listé, avec le même moteur et la même liste locale. Aucune URL envoyée à nos serveurs.

---

## 8. Analyse approfondie par IA (volontaire, jamais par défaut)

Pour les cas où le moteur hésite (score entre 15 et 59) :
- Bouton « Demander une analyse approfondie », avec un écran clair : « Le texte sera envoyé à notre serveur puis à notre fournisseur d'IA (Anthropic) pour analyse. Il n'est pas conservé. Retire tes informations personnelles. »
- **Masquage automatique avant envoi** : numéros de carte, IBAN, mails, numéros de téléphone, noms propres détectés.
- Le serveur appelle l'API Anthropic avec un prompt système strict (rôle d'expert en fraude, sortie JSON validée par Zod : verdict, explication simple, signaux supplémentaires, type d'arnaque probable, conseils). Aucune conservation du texte ; logs sans contenu.
- Limitation de débit stricte et Turnstile.
- Le résultat s'affiche clairement comme « avis de l'IA », en plus de l'analyse locale.

---

## 9. Veille automatique des nouvelles arnaques

1. **Sources** configurables depuis l'admin (nom, URL, type RSS / page / API, langue, pays, fiabilité). À vérifier une par une (existence d'un flux, conditions d'utilisation, `robots.txt`) : Cybermalveillance.gouv.fr, DGCCRF, Police nationale, Gendarmerie nationale, Arcep, Banque de France, Assurance maladie, Arnaques Info Service ou équivalents, médias grand public ; pour l'anglais : FTC, Action Fraud ou son successeur, Scamwatch… Ne scrape jamais un site qui l'interdit.
2. **Signaux internes** : pic de signalements sur une catégorie ou un domaine, nouveaux domaines sosies d'une marque dans les flux publics.
3. **Tâche toutes les heures** : récupération, dédoublonnage, regroupement des éléments qui parlent de la même arnaque.
4. **Brouillon par l'API Anthropic** (JSON validé) : titre, catégorie, canal, pays, gravité, résumé **reformulé**, comment la reconnaître, réflexes, que faire si victime, 1 à 3 exemples **fictifs**, domaines publiquement cités (proposés pour la liste noire de sites, jamais de numéros), **nouvelles règles de détection proposées**, liste des sources.
5. **File de modération** : rien n'est publié sans validation humaine.
6. **À la publication** : fiche créée ou mise à jour, alerte, RSS, push ; les règles proposées entrent dans une nouvelle version **seulement si l'évaluation du corpus (5.6) reste au niveau** ; les exemples fictifs rejoignent le corpus et le jeu (7.5).

---

## 10. Pages et routes

`/` accueil · `/verifier` · `/verifier/lien` · `/verifier/numero` · `/verifier/qr` · `/urgence` (je me suis fait avoir) · `/arnaques` · `/arnaques/[slug]` · `/alertes` · `/jeu` · `/barometre` · `/kit` · `/signaler` · `/contester` · `/raccourci-iphone` · `/a-propos` · `/confidentialite` · `/mentions-legales` · `/conditions` · `/admin` · et `/en/...` pour tout.

SEO : métadonnées, Open Graph généré, données structurées, `sitemap.xml`, `robots.txt`, `hreflang`, URLs propres et lisibles, contenu utile d'abord. **Pas de pages par numéro de téléphone.**

---

## 11. Back-office `/admin`

Authentification forte (lien magique + 2FA), rôles `admin` / `modérateur`. Écrans : alertes à valider · sites signalés · contestations · liste blanche · annuaire des numéros officiels (avec source et date de vérification) · sources de veille · versions des règles avec résultats d'évaluation · contenu des fiches et du jeu · journal d'audit · tableau de bord.

---

## 12. Sécurité

CSP stricte, aucun script tiers sauf Turnstile · aucun contenu utilisateur rendu comme HTML · liens jamais cliquables dans l'outil · validation Zod partout · limites de taille (images, .eml) · limitation de débit · protection CSRF · secrets uniquement côté serveur · le suivi de redirections (6.4) s'exécute isolé, avec délai maximum, sans cookie, sans JavaScript, et refuse les adresses internes (protection SSRF) · sauvegardes automatiques · aucun contenu de message dans les logs.

---

## 13. Modèle de données (point de départ)

`domains` (domaine, hash, préfixe, statut, catégorie, sources, compteurs, dates, est_officiel) · `domain_reports` (domaine, catégorie, canal, capture masquée facultative, empreinte du jour, date) · `feeds` / `feed_items` · `official_domains` · `official_numbers` (numéro E.164, organisme, type, source, date de vérification) · `number_ranges` (tranches réglementées) · `scams` (fiches, multilingues) · `alerts` · `sources` / `source_items` · `rule_versions` · `brands` (marque, domaines officiels, pays) · `quiz_items` · `disputes` · `stats_daily` (compteurs agrégés par catégorie) · `audit_log`.

---

## 14. Critères de réussite

- Je colle un faux SMS de colis : surlignages en < 100 ms, score ≥ 60, phrase d'explication claire, réflexes, lien vers la fiche, **même en mode avion**.
- Je colle un message normal entre amis : score < 15, aucun surlignage abusif.
- J'envoie une capture d'écran d'un faux SMS : le texte est lu localement et analysé.
- Je scanne un QR code qui mène à un domaine sosie : alerte claire.
- Je colle le vrai numéro d'une banque : on me dit qu'il est officiel **et** qu'il peut être usurpé.
- Un domaine présent dans un flux public est signalé sans que notre serveur voie l'URL vérifiée.
- Je clique « Je me suis fait avoir », je réponds à 3 questions, j'obtiens une liste d'actions et un PDF de preuves, sans rien envoyer.
- Une alerte d'une source officielle arrive en brouillon dans l'admin en moins de 2 heures.
- Lighthouse mobile ≥ 95 partout, axe sans erreur, tout fonctionne en FR et en EN.

---

## 15. Phases

0. **Plan** : architecture, schéma, questions. Attends mon accord.
1. **Fondations + moteur** : monorepo, design system, accueil, `/verifier` (texte, lien, numéro), moteur complet en Web Worker, corpus + évaluation, PWA hors ligne, FR/EN. → déployable.
2. **Entrées avancées** : capture d'écran (OCR), QR code, .eml, partage Android, raccourci iPhone.
3. **Contenu** : 20 fiches, `/que-faire`, mode urgence + dossier de preuves PDF + modèles de courriers, mode lecture facile, SEO.
4. **Liste noire de sites** : flux publics, Safe Browsing, signalements, k-anonymat, filtre local, RDAP, déroulé des liens, annuaire des numéros officiels, tranches réglementées, contestation.
5. **Back-office** : auth, modération, audit.
6. **Veille automatique** + alertes + RSS + push.
7. **Viralité** : jeu « Arnaque ou pas ? », carte « avis d'un proche », baromètre, kit de prévention, widget.
8. **Analyse approfondie IA** (opt-in).
9. **Finitions** : accessibilité, performances, tests e2e de tous les parcours, README, guide de déploiement, check-list juridique à faire valider.
10. **Plus tard** : extension navigateur, autres langues.

Commence par la **phase 0**.
