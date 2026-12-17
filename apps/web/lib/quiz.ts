/** Messages du jeu. Arnaques fictives, messages légitimes plausibles mais inventés. */
export type QuizItem = { from: string; channel: "SMS" | "Mail" | "WhatsApp" | "Appel"; text: string; scam: boolean; why: string };

export const QUIZ: QuizItem[] = [
  { from: "+33 7 56 12 98 44", channel: "SMS", scam: true, text: "Colissimo : votre colis n'a pas pu être livré. Frais de réexpédition 1,45€ : https://colissimo-relivraison.info", why: "Petits frais + lien qui n'est pas le site officiel + numéro mobile : faux colis classique." },
  { from: "Doctolib", channel: "SMS", scam: false, text: "Rappel : RDV demain 10h30 avec Dr Martin. Pour annuler, rendez-vous dans votre application Doctolib.", why: "Pas de lien, pas d'argent, renvoie vers l'appli : c'est un rappel normal." },
  { from: "Inconnu", channel: "WhatsApp", scam: true, text: "Coucou papa, c'est mon nouveau numéro, mon tel est tombé dans l'eau 😭 tu peux m'aider pour un paiement urgent ?", why: "Nouveau numéro + argent urgent : arnaque au proche. Appelle l'ancien numéro." },
  { from: "Banque", channel: "SMS", scam: false, text: "Votre code de confirmation est 482913. Ne le communiquez à personne, même à un conseiller.", why: "Un code demandé par TOI, avec l'avertissement de ne pas le partager : légitime." },
  { from: "Service sécurité", channel: "Appel", scam: true, text: "« Bonjour, ici votre conseiller, une opération de 1 200 € vers la Lituanie est en cours. Pour l'annuler, validez la notification dans votre appli. »", why: "Une banque ne te fait jamais valider une opération pour « l'annuler ». Raccroche et rappelle ta banque." },
  { from: "ameli", channel: "Mail", scam: true, text: "Vous avez droit à un remboursement de 254,30 €. Veuillez saisir vos coordonnées bancaires sous 48h : ameli-remboursement-fr.com", why: "L'Assurance maladie rembourse sur ton compte déjà connu, sans te demander ta carte." },
  { from: "Julie", channel: "WhatsApp", scam: false, text: "T'es dispo samedi pour le resto ? On avait dit 20h chez Mario 😊", why: "Un proche connu, aucune demande d'argent ni de lien." },
  { from: "ANTAI", channel: "SMS", scam: true, text: "Avis de contravention impayée. Évitez la majoration de 135€ en réglant 35€ aujourd'hui : https://antai-paiement.fr-amende.com", why: "Le vrai site d'amendes est antai.gouv.fr. Ici le domaine est amende.com déguisé." },
  { from: "Netflix", channel: "Mail", scam: false, text: "Nouvelle connexion à votre compte depuis un appareil à Lyon. Si c'était vous, aucune action requise.", why: "Simple information, sans lien à cliquer ni menace : typique d'un vrai service." },
  { from: "Recruteur RH", channel: "WhatsApp", scam: true, text: "Bonjour ! Travail à domicile : 30 min/jour, 150€/jour en likant des vidéos. Intéressé(e) ?", why: "Gain énorme pour une tâche simple, contact WhatsApp spontané : fausse mission." },
  { from: "+33 1 99 00 45 67", channel: "SMS", scam: true, text: "CPF : il vous reste 1 650€ de droits formation qui expirent ce soir. Utilisez-les ici : bit.ly/cpf-droits", why: "Les droits CPF n'expirent pas « ce soir », et on ne te démarche pas par SMS avec un lien raccourci." },
  { from: "La Poste", channel: "SMS", scam: false, text: "Votre colis 6A1234567890 sera livré demain entre 9h et 13h. Suivi sur l'appli La Poste.", why: "Pas de frais, pas de lien inconnu, renvoie à l'appli officielle." },
  { from: "support@micros0ft-help.com", channel: "Mail", scam: true, text: "Votre licence Windows a expiré. Votre ordinateur sera bloqué. Appelez le 01 99 00 12 34.", why: "Domaine avec un zéro (micros0ft), menace et numéro à appeler : faux support." },
  { from: "Vinted", channel: "Mail", scam: false, text: "Bonne nouvelle ! Ton article a été vendu. Imprime le bordereau depuis l'application.", why: "Tout se passe dans l'application, rien à payer : normal." },
  { from: "Acheteur", channel: "WhatsApp", scam: true, text: "J'ai payé via Leboncoin. Pour recevoir l'argent, clique ici et entre ta carte bancaire.", why: "Pour RECEVOIR de l'argent, on ne donne jamais sa carte. Reste sur la plateforme." },
  { from: "Impots.gouv", channel: "Mail", scam: false, text: "Votre avis d'impôt est disponible dans votre espace particulier sur impots.gouv.fr.", why: "Il t'invite à aller toi-même sur ton espace, sans lien piégé ni urgence." },
  { from: "inconnu@gmail.com", channel: "Mail", scam: true, text: "J'ai piraté ta webcam et j'ai une vidéo de toi. Envoie 900€ en bitcoin sous 48h ou je l'envoie à tes contacts.", why: "Faux chantage en masse. Ne paie pas : c'est du bluff." },
  { from: "Orange", channel: "SMS", scam: false, text: "Votre facture de 34,99€ est disponible dans votre Espace Client. Prélèvement le 15.", why: "Information de facture sans demande de paiement immédiat ni lien bizarre." },
  { from: "Marc", channel: "SMS", scam: true, text: "Bonjour Sophie, toujours ok pour le golf samedi ? ... Oh pardon, mauvais numéro ! Vous êtes d'où ?", why: "Le « mauvais numéro » qui engage la conversation : début d'une arnaque à l'investissement." },
  { from: "Livreur", channel: "Appel", scam: true, text: "« Je suis devant chez vous avec votre colis, je vous envoie un code par SMS, pouvez-vous me le dicter ? »", why: "Un code reçu par SMS ne se donne jamais : il valide souvent un paiement." },
  { from: "Mairie", channel: "SMS", scam: false, text: "Coupure d'eau prévue rue des Lilas jeudi de 8h à 12h pour travaux. Merci de votre compréhension.", why: "Information pratique, rien à faire ni à payer." },
  { from: "Fournisseur", channel: "Mail", scam: true, text: "Suite à un changement de banque, merci de régler nos prochaines factures sur le RIB ci-joint.", why: "Changement de RIB par mail : toujours vérifier par téléphone avec un contact connu." },
  { from: "Crédit Agricole", channel: "SMS", scam: true, text: "Votre accès sera suspendu ce soir. Réactivez votre compte : https://ca-securite-acces.com", why: "Menace + lien qui n'est pas celui de la banque : hameçonnage." },
  { from: "SNCF Connect", channel: "Mail", scam: false, text: "Votre e-billet Paris → Lyon du 12/03 est disponible. Bon voyage !", why: "Confirmation d'un achat que tu as fait, sans demande." },
  { from: "Conseiller crypto", channel: "WhatsApp", scam: true, text: "Placement garanti : +18% par mois sans risque. Commencez avec 250€, places limitées.", why: "Rendement « garanti » et énorme : faux placement." },
  { from: "Maman", channel: "SMS", scam: false, text: "Pense à appeler mamie pour son anniversaire ce soir ❤️", why: "Un proche connu, aucune demande." },
  { from: "Programme national", channel: "Appel", scam: true, text: "« Vous avez droit à une isolation à 1 € financée par l'État, un technicien passe demain. »", why: "L'État ne démarche pas par téléphone : fausse rénovation énergétique." },
  { from: "Amazon", channel: "Mail", scam: false, text: "Votre commande a été expédiée. Suivez-la dans « Vos commandes » sur l'application Amazon.", why: "Renvoie vers ton compte, sans lien suspect ni paiement." },
];

/** Tirage déterministe (défi du jour) ou aléatoire. */
export function pickSeries(n: number, seed?: number) {
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return [...QUIZ.keys()].sort(() => rnd() - 0.5).slice(0, n);
}

/** Chasse aux pièges : segments marqués [[...]] = indice à trouver. */
export const HUNT: { from: string; text: string; tips: string[] }[] = [
  { from: "+33 6 12 98 77 01", text: "[[URGENT]] : votre colis est bloqué au dépôt. Réglez [[1,99€ de frais]] [[sous 24h]] sinon il sera retourné : [[https://suivi-laposte.colis-fr.top]]", tips: ["Urgence artificielle", "Petits frais", "Délai court", "Faux domaine (colis-fr.top)"] },
  { from: "Service client", text: "[[Cher client]], nous avons détecté une activité inhabituelle. [[Votre compte sera suspendu]] si vous ne [[confirmez pas vos identifiants]] ici : [[bit.ly/secu-compte]]", tips: ["Formule impersonnelle", "Menace de blocage", "Demande d'identifiants", "Lien raccourci"] },
  { from: "Nouveau numéro", text: "Salut maman, [[c'est mon nouveau numéro]], j'ai perdu mon téléphone. [[Je peux pas t'appeler]] mais j'ai [[besoin de 500€ en urgence]] pour payer une facture, [[n'en parle pas à papa]]", tips: ["Nouveau numéro", "Pas d'appel possible", "Argent urgent", "Demande de secret"] },
  { from: "Conseiller", text: "Bonjour, ici le service fraude. [[Ne raccrochez surtout pas]]. Pour sécuriser votre compte, [[donnez-moi le code reçu par SMS]] et [[un coursier passera récupérer votre carte]].", tips: ["Pression pour rester en ligne", "Demande de code", "Coursier pour la carte"] },
];
