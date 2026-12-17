import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { CloseOnNav } from "./CloseOnNav";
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
          <Link href="/arnaques" className={`${item} hidden md:inline`}>{t("scams")}</Link>
          <Link href="/alertes" className={`${item} hidden md:inline`}>{t("alerts")}</Link>
          <Link href="/jeu" className={`${item} hidden lg:inline`}>{t("game")}</Link>
          <Link href="/reflexes" className={`${item} hidden lg:inline`}>{t("reflexes")}</Link>
          <Link href="/urgence" className={`${item} hidden md:inline !text-pink`}>{t("emergency")}</Link>
          <LocaleSwitch />
          <details id="mnav" className="group relative md:hidden">
            <CloseOnNav />
            <summary aria-label={t("menu")} className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line [&::-webkit-details-marker]:hidden">
              <Menu aria-hidden="true" className="size-5 group-open:hidden" />
              <X aria-hidden="true" className="hidden size-5 group-open:block" />
            </summary>
            <div className="absolute right-0 top-12 grid w-64 gap-1 rounded-2xl border border-line bg-panel p-2 shadow-2xl">
              <Link href="/verifier" className={item}>{t("check")}</Link>
              <Link href="/arnaques" className={item}>{t("scams")}</Link>
              <Link href="/alertes" className={item}>{t("alerts")}</Link>
              <Link href="/jeu" className={item}>{t("game")}</Link>
              <Link href="/reflexes" className={item}>{t("reflexes")}</Link>
              <Link href="/verifier/lien" className={item}>{t("link")}</Link>
              <Link href="/verifier/numero" className={item}>{t("number")}</Link>
              <Link href="/urgence" className={`${item} !text-pink`}>{t("emergency")}</Link>
            </div>
          </details>
          <Link href="/verifier" className="hidden min-h-10 items-center rounded-full bg-pink-ink px-4 text-sm font-semibold text-white transition hover:brightness-110 sm:inline-flex">
            {t("check")}
          </Link>
        </nav>
      </div>
    </header>
  );
}
