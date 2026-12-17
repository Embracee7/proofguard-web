import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: "as-needed",
  // Pas de cookie de langue ni de redirection automatique : aucun cookie non essentiel.
  localeDetection: false,
  localeCookie: false,
  pathnames: {
    "/": "/",
    "/verifier": { fr: "/verifier", en: "/check" },
    "/verifier/lien": { fr: "/verifier/lien", en: "/check/link" },
    "/verifier/numero": { fr: "/verifier/numero", en: "/check/number" },
    "/a-propos": { fr: "/a-propos", en: "/about" },
    "/confidentialite": { fr: "/confidentialite", en: "/privacy" },
    "/mentions-legales": { fr: "/mentions-legales", en: "/legal-notice" },
    "/conditions": { fr: "/conditions", en: "/terms" },
    "/design-system": "/design-system",
    "/arnaques": { fr: "/arnaques", en: "/scams" },
    "/arnaques/[slug]": { fr: "/arnaques/[slug]", en: "/scams/[slug]" },
    "/urgence": { fr: "/urgence", en: "/emergency" },
    "/jeu": { fr: "/jeu", en: "/game" },
    "/reflexes": { fr: "/reflexes", en: "/reflexes" },
    "/alertes": { fr: "/alertes", en: "/alerts" },
    "/kit": "/kit",
    "/widget": "/widget",
  },
});

export type AppPathname = keyof typeof routing.pathnames;
