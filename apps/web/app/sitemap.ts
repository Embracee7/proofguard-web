import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import { SCAMS } from "@/lib/scams";

const PAGES: Exclude<AppPathname, "/arnaques/[slug]">[] = ["/", "/verifier", "/verifier/lien", "/verifier/numero", "/a-propos", "/confidentialite", "/mentions-legales", "/conditions", "/arnaques", "/urgence", "/jeu", "/reflexes", "/alertes", "/kit"];

export default function sitemap(): MetadataRoute.Sitemap {
  const fiches = SCAMS.map((s) => ({ url: SITE_URL + getPathname({ href: { pathname: "/arnaques/[slug]", params: { slug: s.slug } }, locale: routing.defaultLocale }) }));
  return [...fiches, ...PAGES.map((href) => ({
    url: SITE_URL + getPathname({ href, locale: routing.defaultLocale }),
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, SITE_URL + getPathname({ href, locale: l })])) },
  }))];
}
