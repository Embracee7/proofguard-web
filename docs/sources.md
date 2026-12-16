# Sources externes utilisées

Règle du projet : rien n'est affiché sur le site sans avoir été vérifié à la source. Ce qui n'a pas pu l'être porte la mention `[À VÉRIFIER]` ou `[À COMPLÉTER]`.

## Vérifié le 2026-12-16

| Information | Où elle sert | Source |
|---|---|---|
| Préfixes réservés au démarchage (01 62, 01 63, 02 70, 02 71, 03 77, 03 78, 04 24, 04 25, 05 68, 05 69, 09 48, 09 49) | `packages/rules/data/v1/phone.json` | arcep.fr, page « Numérotation » et décision n° 2022-1583 |
| 17Cyber, guichet officiel d'assistance aux victimes, 24 h/24 | Accueil, section victime | info.gouv.fr (article 17Cyber), 17cyber.gouv.fr |
| 33700 : transférer gratuitement un SMS ou un appel indésirable | Accueil, section victime | arcep.fr (fiche « SMS indésirables ») ; service-public.gouv.fr (P10100) |
| Info Escroqueries 0 805 805 817 (gratuit, du lundi au vendredi de 9 h à 18 h 30) | Accueil, section victime | service-public.gouv.fr (A18024) ; justice.fr |

Remarque : la page de l'Arcep indique que le démarchage téléphonique est interdit depuis le 11 août 2026 (loi du 30 juin 2025). La manière dont cela s'articule avec les préfixes reste à confirmer. Le moteur les signale comme « numéro de démarchage », sans affirmer qu'il s'agit d'une arnaque.

## Hébergement (vérifié le 2026-12-16)

| Information | Source |
|---|---|
| Région `cdg1` = Paris (eu-west-3) ; une seule région sur le plan Hobby | vercel.com/docs/regions, vercel.com/docs/functions/configuring-functions/region |
| Plan Hobby : usage personnel ou non commercial uniquement | vercel.com/legal/terms |
| Adresse de Vercel Inc. : 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis | vercel.com/legal/privacy-notice (page actuelle) |
| Éditeur non professionnel anonyme : seuls le nom et l'adresse de l'hébergeur sont à publier, à condition de lui avoir communiqué son identité | Légifrance, LCEN article 1-1 (issu de la loi n° 2024-449 du 21 mai 2024) |

## Non vérifié (marqué dans le code)



- Plage surtaxée +33 89 : détail des tarifs `[À VÉRIFIER]`.
- Domaines officiels des marques (`brands.json`, `verifiedAt: "[À VÉRIFIER]"`) : à confirmer un par un avant la mise en ligne.
- Canaux de signalement au Royaume-Uni et aux États-Unis (`messages/en.json`) : `[TO COMPLETE]`.
- signal-spam.fr : pas utilisé tant qu'il n'est pas vérifié.
