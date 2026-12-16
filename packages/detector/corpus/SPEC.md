# Corpus ProofGuard — format

Fichiers JSONL (un objet JSON par ligne, UTF-8). Champs :

```json
{"id":"fr-scam-001","lang":"fr","label":"scam","type":"colis","channel":"sms","text":"..."}
```

- `id` : unique, préfixe = nom du fichier.
- `lang` : `fr` ou `en`.
- `label` : `scam` ou `legit`.
- `type` (scam uniquement, sinon `null`) — une valeur parmi :
  `colis`, `compte-bloque`, `faux-conseiller-bancaire`, `arnaque-au-proche`, `organisme-officiel`,
  `amende-peage`, `faux-gain-remboursement`, `faux-support-technique`, `sextorsion`, `faux-recrutement`,
  `faux-livreur-code`, `arnaque-sentimentale`, `faux-site-vente`, `faux-heritage`, `faux-huissier`,
  `arnaque-au-president`, `faux-rib`, `renovation-energetique`, `faux-placement-crypto`, `mauvais-numero`,
  `faux-acheteur-vendeur`, `qr-code`.
- `channel` : `sms`, `email`, `whatsapp`, `social`, `call-transcript`.
- `text` : le message tel que la personne le reçoit (pour un mail : objet + corps en texte brut ; pour un appel : ce que dit l'interlocuteur).

## Règles de rédaction

- **Tout est fictif.** Aucune vraie personne, aucun vrai numéro de particulier.
- Numéros de téléphone : uniquement des plages réservées à la fiction — France `01 99 00 xx xx`, `06 39 98 xx xx` ;
  Royaume-Uni `07700 900xxx`, `020 7946 0xxx` ; États-Unis `(xxx) 555-01xx`.
  Exceptions autorisées dans les messages légitimes : numéros courts publics bien connus (ex. « STOP au 36111 »).
- Domaines d'arnaque : inventés et variés (sosies `amaz0n-...`, sous-domaines en cascade `laposte.fr.suivi-xxx.top`,
  raccourcisseurs `bit.ly/xxxx`, extensions variées `.top .xyz .info .online .live .icu .shop .com`, etc.).
- Domaines dans les messages légitimes : vrais domaines officiels de la marque citée (ex. `laposte.fr`, `ameli.fr`, `amazon.fr`, `doctolib.fr`), ou pas de lien du tout.
- Varie le style : fautes d'orthographe, majuscules, emojis rares, formules polies ou familières, longueurs de 1 à 8 lignes, avec ou sans lien, avec ou sans montant.
- Évite les doublons et les quasi-doublons (ne change pas juste un mot).
