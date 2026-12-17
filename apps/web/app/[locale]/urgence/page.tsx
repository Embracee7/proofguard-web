import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { Emergency } from "@/components/Emergency";

export const metadata: Metadata = {
  title: "Je me suis fait arnaquer : que faire ?",
  description: "Les actions à faire dans le bon ordre après une arnaque, un dossier de preuves en PDF et des modèles de courriers. Gratuit, rien n'est envoyé.",
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero kicker="Mode urgence" title={<>Tu t'es fait avoir ? <mark className="pg-mark !px-[0.14em]">Ce n'est pas ta faute.</mark></>} lead="Les escrocs sont des professionnels. Réponds à une question, on te donne les actions dans le bon ordre, puis on prépare ton dossier de preuves." />
      <FrOnlyNote locale={locale} />
      <Emergency />
    </>
  );
}
