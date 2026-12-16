import type { Locale } from "@proofguard/shared";
import type { LegalSection } from "@/components/LegalPage";

/**
 * Squelettes des pages légales. À FAIRE RELIRE par un professionnel avant la mise en ligne.
 * Décrit l'état réel de la phase 1 : aucune donnée de message n'est envoyée au serveur.
 */
export const PRIVACY: Record<Locale, LegalSection[]> = {
  fr: [
    { title: "Responsable du traitement", body: ["[À COMPLÉTER : nom ou raison sociale, adresse, contact]"] },
    {
      title: "Ce que nous ne collectons pas",
      body: [
        "Les messages, liens et numéros que tu vérifies sont analysés dans ton navigateur. Ils ne sont pas envoyés à nos serveurs.",
        "Pas de compte, pas de publicité, pas de traceur, pas de cookie publicitaire ou de mesure d'audience.",
      ],
    },
    {
      title: "Ce qui est stocké sur ton appareil",
      body: [
        "Pour fonctionner hors connexion, le site enregistre ses propres fichiers (pages, règles de détection, polices) dans le cache de ton navigateur. Tu peux les effacer à tout moment depuis les réglages de ton navigateur.",
      ],
    },
    {
      title: "Journaux techniques de l'hébergeur",
      body: [
        "Comme tout site, notre hébergeur peut enregistrer des journaux techniques (adresse IP, date, page demandée) pour la sécurité. Ils ne contiennent jamais le contenu des messages vérifiés. Hébergeur : Vercel Inc. (voir les mentions légales). Durée de conservation de ces journaux : [À COMPLÉTER].",
      ],
    },
    {
      title: "Fonctions futures",
      body: [
        "Certaines fonctions à venir (signaler un site, vérifier qu'un lien figure sur une liste noire, analyse approfondie volontaire) impliqueront des échanges avec notre serveur. Elles seront décrites ici avant leur mise en service et resteront facultatives.",
      ],
    },
    { title: "Tes droits", body: ["[À COMPLÉTER : droits RGPD, contact, droit de réclamation auprès de la CNIL]"] },
  ],
  en: [
    { title: "Data controller", body: ["[TO COMPLETE: name or company, address, contact]"] },
    {
      title: "What we don't collect",
      body: [
        "The messages, links and numbers you check are analysed in your browser. They are not sent to our servers.",
        "No account, no advertising, no trackers, no advertising or analytics cookies.",
      ],
    },
    {
      title: "What is stored on your device",
      body: [
        "To work offline, the site stores its own files (pages, detection rules, fonts) in your browser cache. You can clear them at any time from your browser settings.",
      ],
    },
    {
      title: "Hosting provider logs",
      body: [
        "Like any website, our host may keep technical logs (IP address, date, page requested) for security. They never contain the content of the messages you check. Host: Vercel Inc. (see the legal notice). Retention period of these logs: [TO COMPLETE].",
      ],
    },
    {
      title: "Future features",
      body: [
        "Some upcoming features (reporting a site, checking a link against a blocklist, optional in-depth analysis) will involve exchanges with our server. They will be described here before going live and will remain optional.",
      ],
    },
    { title: "Your rights", body: ["[TO COMPLETE: GDPR rights, contact, right to complain to the CNIL]"] },
  ],
};

export const LEGAL_NOTICE: Record<Locale, LegalSection[]> = {
  fr: [
    { title: "Éditeur du site", body: ["[À COMPLÉTER : nom ou raison sociale, statut, adresse, e-mail, numéro d'immatriculation le cas échéant]", "Directeur de la publication : [À COMPLÉTER]"] },
    { title: "Hébergeur", body: ["Vercel Inc., société de droit américain. Site : vercel.com. Adresse : [À VÉRIFIER : adresse à jour sur vercel.com/legal]. Téléphone : [À VÉRIFIER]. Les fonctions serveur du site sont exécutées dans la région de Paris (France) ; les fichiers statiques sont distribués par le réseau mondial de Vercel."] },
    { title: "Propriété intellectuelle", body: ["Le code du moteur de détection est publié sous licence Apache-2.0. Les règles de détection et les contenus éditoriaux sont publiés sous licence CC BY-SA 4.0. [À COMPLÉTER : confirmer les licences]"] },
  ],
  en: [
    { title: "Publisher", body: ["[TO COMPLETE: name or company, status, address, email, registration number if applicable]", "Publication director: [TO COMPLETE]"] },
    { title: "Host", body: ["Vercel Inc., a US company. Website: vercel.com. Address: [TO VERIFY: current address on vercel.com/legal]. Phone: [TO VERIFY]. The site's server functions run in the Paris (France) region; static files are served through Vercel's global network."] },
    { title: "Intellectual property", body: ["The detection engine code is published under the Apache-2.0 licence. Detection rules and editorial content are published under CC BY-SA 4.0. [TO COMPLETE: confirm licences]"] },
  ],
};

export const TERMS: Record<Locale, LegalSection[]> = {
  fr: [
    { title: "Objet", body: ["ProofGuard est un service gratuit d'aide au repérage des arnaques. [À COMPLÉTER]"] },
    {
      title: "Limites",
      body: [
        "Le résultat est une indication fondée sur des signaux connus, pas une certitude. Un message sans signal n'est pas forcément sûr, et un message signalé n'est pas forcément une arnaque.",
        "ProofGuard ne donne pas de conseil juridique ou financier personnalisé. En cas de fraude, contacte ta banque et les services officiels.",
      ],
    },
    { title: "Responsabilité", body: ["[À COMPLÉTER]"] },
    { title: "Droit applicable", body: ["[À COMPLÉTER]"] },
  ],
  en: [
    { title: "Purpose", body: ["ProofGuard is a free service that helps people spot scams. [TO COMPLETE]"] },
    {
      title: "Limits",
      body: [
        "The result is an indication based on known signs, not a certainty. A message with no signs isn't necessarily safe, and a flagged message isn't necessarily a scam.",
        "ProofGuard does not give personalised legal or financial advice. If you are a victim of fraud, contact your bank and the official services.",
      ],
    },
    { title: "Liability", body: ["[TO COMPLETE]"] },
    { title: "Governing law", body: ["[TO COMPLETE]"] },
  ],
};
