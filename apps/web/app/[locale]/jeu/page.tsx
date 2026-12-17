import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { Game } from "@/components/Game";

export const metadata: Metadata = {
  title: "Arnaque ou pas ? Le jeu",
  description: "Entraîne-toi à repérer les arnaques en 10 messages. Gratuit, sans compte. Défie tes proches.",
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero kicker="Entraînement" title={<>Arnaque <mark className="pg-mark !px-[0.14em]">ou pas ?</mark></>} lead="Le meilleur moyen de ne pas tomber dans le piège : s'entraîner avant. Joue, apprends, puis défie ta famille." />
      <FrOnlyNote locale={locale} />
      <Game />
    </>
  );
}
