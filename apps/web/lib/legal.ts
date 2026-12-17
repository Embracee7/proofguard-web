import type { Locale } from "@proofguard/shared";
import type { LegalSection } from "@/components/LegalPage";

/**
 * Squelettes des pages légales. À FAIRE RELIRE par un professionnel avant la mise en ligne.
 * Décrit l'état réel de la phase 1 : aucune donnée de message n'est envoyée au serveur.
 */
export const PRIVACY: Record<Locale, LegalSection[]> = {
  fr: [
    { title: "Responsable du traitement", body: ["L'éditeur du site, particulier agissant à titre non professionnel (voir les mentions légales). Contact : proofguard@proton.me"] },
    {
      title: "Ce que nous ne collectons pas",
      body: [
        "Les messages, liens et numéros que tu vérifies sont analysés dans ton navigateur. Ils ne sont pas envoyés à nos serveurs.",
        "Pour repérer les sites d'hameçonnage connus, ton navigateur télécharge une liste publique (empreintes de sites signalés) et fait la comparaison lui-même : les liens que tu vérifies ne quittent pas ton appareil.",
        "Seule exception, facultative : le bouton « Vérifier les liens auprès de Google et abuse.ch ». Si tu cliques dessus, les adresses des liens du message (et rien d'autre) passent par notre serveur vers Google Safe Browsing et URLhaus (abuse.ch). Nous ne les enregistrons pas ; Google et abuse.ch appliquent leurs propres règles de confidentialité.",
        "Pas de compte, pas de publicité, pas de traceur, pas de cookie.",
        "Mesure d'audience anonyme et sans cookie (Vercel Web Analytics) : pages vues, pays, type d'appareil et navigateur, en statistiques globales. Elle ne reçoit jamais le contenu de ce que tu vérifies et ne permet pas de te suivre d'un site à l'autre.",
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
    { title: "Tes droits", body: ["Tu disposes d'un droit d'accès, de rectification, d'effacement et d'opposition sur les données qui te concernent. Pour l'exercer, écris à proofguard@proton.me.", "Tu peux aussi adresser une réclamation à la CNIL (cnil.fr)."] },
  ],
  en: [
    { title: "Data controller", body: ["The site's publisher, a private individual acting in a non-professional capacity (see the legal notice). Contact: proofguard@proton.me"] },
    {
      title: "What we don't collect",
      body: [
        "The messages, links and numbers you check are analysed in your browser. They are not sent to our servers.",
        "To spot known phishing sites, your browser downloads a public list (fingerprints of reported sites) and compares locally: the links you check never leave your device.",
        "The only exception, optional: the \"Check the links with Google and abuse.ch\" button. If you click it, the addresses of the message's links (and nothing else) go through our server to Google Safe Browsing and URLhaus (abuse.ch). We don't store them; Google and abuse.ch apply their own privacy rules.",
        "No account, no advertising, no trackers, no cookies.",
        "Anonymous, cookieless audience measurement (Vercel Web Analytics): page views, country, device type and browser, as aggregate statistics. It never receives what you check and cannot follow you across sites.",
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
    { title: "Your rights", body: ["You have the right to access, correct, erase and object to the processing of data about you. To exercise these rights, write to proofguard@proton.me.", "You can also lodge a complaint with the CNIL, the French data protection authority (cnil.fr)."] },
  ],
};

export const LEGAL_NOTICE: Record<Locale, LegalSection[]> = {
  fr: [
    { title: "Éditeur du site", body: ["Ce site est édité par un particulier, à titre non professionnel. Conformément à l'article 1-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique, l'éditeur a choisi de rester anonyme : ses éléments d'identification ont été communiqués à l'hébergeur mentionné ci-dessous.", "Contact : proofguard@proton.me"] },
    { title: "Hébergeur", body: ["Vercel Inc., société de droit américain. Site : vercel.com. Adresse : 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Les fonctions serveur du site sont exécutées dans la région de Paris (France) ; les fichiers statiques sont distribués par le réseau mondial de Vercel."] },
    { title: "Propriété intellectuelle", body: ["Le code du moteur de détection est publié sous licence Apache-2.0. Les règles de détection et les contenus éditoriaux sont publiés sous licence CC BY-SA 4.0."] },
  ],
  en: [
    { title: "Publisher", body: ["This site is published by a private individual in a non-professional capacity. As permitted by article 1-1 of French law no. 2004-575 of 21 June 2004 on confidence in the digital economy, the publisher has chosen to remain anonymous: their identification details have been provided to the host named below.", "Contact: proofguard@proton.me"] },
    { title: "Host", body: ["Vercel Inc., a US company. Website: vercel.com. Address: 440 N Barranca Avenue #4133, Covina, CA 91723, United States. The site's server functions run in the Paris (France) region; static files are served through Vercel's global network."] },
    { title: "Intellectual property", body: ["The detection engine code is published under the Apache-2.0 licence. Detection rules and editorial content are published under CC BY-SA 4.0."] },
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
