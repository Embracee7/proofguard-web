import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LogoMark } from "./Logo";

export async function SiteFooter() {
  const t = await getTranslations("footer");
  return (
    <footer className="relative overflow-hidden border-t border-line/60 bg-deep">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 text-sm text-muted-dark sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="flex items-center gap-2 font-display text-base font-bold text-white">
            <LogoMark size={26} /> ProofGuard
          </p>
          <p className="max-w-md text-base">{t("tagline")}</p>
          <p className="max-w-md">{t("disclaimer")}</p>
          <p>
            {t("source")} —{" "}
            <a href="https://github.com/Embracee7/proofguard-web" rel="noopener" className="font-semibold text-white underline decoration-blue decoration-2 underline-offset-4 hover:decoration-pink">
              github.com/Embracee7/proofguard-web
            </a>
          </p>
        </div>
        <ul className="space-y-2.5">
          <li><Link className="hover:text-white" href="/kit">Kit de prévention</Link></li>
          <li><Link className="hover:text-white" href="/arnaques">Fiches arnaques</Link></li>
          <li><Link className="hover:text-white" href="/a-propos">{t("about")}</Link></li>
          <li><Link className="hover:text-white" href="/confidentialite">{t("privacy")}</Link></li>
          <li><Link className="hover:text-white" href="/mentions-legales">{t("legal")}</Link></li>
          <li><Link className="hover:text-white" href="/conditions">{t("terms")}</Link></li>
        </ul>
      </div>
      <p
        aria-hidden="true"
        className="pointer-events-none mx-auto mt-6 max-w-6xl select-none px-4 font-display text-[clamp(4rem,17vw,13rem)] font-bold leading-[0.8] tracking-[-0.06em] text-transparent sm:px-6"
        style={{ WebkitTextStroke: "1px #2a3270" }}
      >
        ProofGuard
      </p>
    </footer>
  );
}
