import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title") };
}

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-4xl">{t("title")}</h1>
      <p className="text-lg text-muted-dark">{t("body")}</p>
      <p className="text-lg">
        <mark className="rounded bg-pink px-1 font-semibold text-night">{t("who")}</mark>
      </p>
      <h2 className="pt-4 text-2xl">{t("method")}</h2>
      <p className="text-muted-dark">{t("methodBody")}</p>
    </article>
  );
}
