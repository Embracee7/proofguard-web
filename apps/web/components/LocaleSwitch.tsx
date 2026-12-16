"use client";
import { useLocale, useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitch() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const other = locale === "fr" ? "en" : "fr";
  return (
    <Link
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      href={{ pathname, params } as any}
      locale={other}
      lang={other}
      hrefLang={other}
      aria-label={t("languageLabel")}
      className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-muted-dark hover:border-blue hover:text-white"
    >
      {t("language")}
    </Link>
  );
}
