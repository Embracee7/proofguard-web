import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { LocaleSwitch } from "./LocaleSwitch";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const item = "rounded-full px-3 py-1.5 text-sm font-semibold text-muted-dark transition hover:bg-white/5 hover:text-white";
  return (
    <header className="sticky top-0 z-40 border-b border-line/50 bg-night/75 backdrop-blur-xl supports-[not(backdrop-filter:blur(1px))]:bg-night">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-night">
        {t("skip")}
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label={t("home")} className="rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1 sm:gap-2">
          <Link href="/verifier/lien" className={`${item} hidden md:inline`}>{t("link")}</Link>
          <Link href="/verifier/numero" className={`${item} hidden md:inline`}>{t("number")}</Link>
          <Link href="/a-propos" className={`${item} hidden lg:inline`}>{t("about")}</Link>
          <LocaleSwitch />
          <Link href="/verifier" className="hidden min-h-10 items-center rounded-full bg-pink-ink px-4 text-sm font-semibold text-white transition hover:brightness-110 sm:inline-flex">
            {t("check")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
