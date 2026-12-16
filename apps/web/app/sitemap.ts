import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppPathname } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";

const PAGES: AppPathname[] = ["/", "/verifier", "/verifier/lien", "/verifier/numero", "/a-propos", "/confidentialite", "/mentions-legales", "/conditions"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((href) => ({
    url: SITE_URL + getPathname({ href, locale: routing.defaultLocale }),
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, SITE_URL + getPathname({ href, locale: l })])) },
  }));
}
