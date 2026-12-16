import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { LocaleSwitch } from "./LocaleSwitch";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  return (
    <header className="border-b border-line/60 bg-night">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-night">
        {t("skip")}
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" aria-label={t("home")} className="rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-2 sm:gap-4">
          <Link href="/verifier" className="hidden rounded-lg px-2 py-1 text-sm font-semibold text-muted-dark hover:text-white sm:inline">
            {t("check")}
          </Link>
          <Link href="/verifier/lien" className="hidden rounded-lg px-2 py-1 text-sm font-semibold text-muted-dark hover:text-white md:inline">
            {t("link")}
          </Link>
          <Link href="/verifier/numero" className="hidden rounded-lg px-2 py-1 text-sm font-semibold text-muted-dark hover:text-white md:inline">
            {t("number")}
          </Link>
          <LocaleSwitch />
        </nav>
      </div>
    </header>
  );
}
