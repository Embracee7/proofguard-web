import type { Locale } from "@proofguard/shared";

/** Exemples FICTIFS à tester en un clic (domaines inventés, numéros de plages réservées à la fiction). */
export const EXAMPLES: Record<string, Record<Locale, string>> = {
  colis: {
    fr: "La Poste : votre colis est en attente, l'adresse est incomplète. Des frais de 1,99 € sont à régler sous 24h : https://laposte-suivi.info/r?id=88",
    en: "Royal Mail: your parcel is on hold due to an unpaid £1.99 redelivery fee. Pay within 24 hours: https://royalmail-redelivery.info/r?id=88",
  },
  banque: {
    fr: "Bonjour, service fraude de votre banque. Une opération suspecte de 1 480 € est en cours. Ne raccrochez pas : lisez-moi le code que vous allez recevoir pour l'annuler.",
    en: "Hello, this is your bank's fraud department. A suspicious payment of £1,480 is pending. Don't hang up: read me the code you'll receive so I can cancel it.",
  },
  proche: {
    fr: "Coucou maman c'est moi, j'ai cassé mon téléphone, voici mon nouveau numéro. Tu peux me faire un virement de 380 € pour une facture urgente ? Je te rembourse demain",
    en: "Hi Mum it's me, I broke my phone so this is my new number. Can you transfer £380 for an urgent bill today? I'll pay you back tomorrow x",
  },
  amende: {
    fr: "ANTAI : avis de contravention impayé. Sans règlement de 35 € avant ce soir, une majoration de retard sera appliquée. Payez ici : antai-paiement.top/pv",
    en: "E-ZPass: you have an unpaid toll of $6.99. Pay by tonight to avoid a late fee of $50: ezpass-tolls.xyz/pay",
  },
};
