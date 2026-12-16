import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LogoMark } from "./Logo";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer className="border-t border-line/60 bg-night">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted-dark sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-display text-base font-bold text-white">
            <LogoMark size={24} /> ProofGuard
          </p>
          <p>{t("tagline")}</p>
          <p>{t("disclaimer")}</p>
          <p>
            {t("source")} — <span className="text-pink">[À COMPLÉTER : lien du dépôt]</span>
          </p>
        </div>
        <ul className="space-y-2">
          <li><Link className="hover:text-white" href="/a-propos">{t("about")}</Link></li>
          <li><Link className="hover:text-white" href="/confidentialite">{t("privacy")}</Link></li>
          <li><Link className="hover:text-white" href="/mentions-legales">{t("legal")}</Link></li>
          <li><Link className="hover:text-white" href="/conditions">{t("terms")}</Link></li>
        </ul>
      </div>
    </footer>
  );
}
