import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { ScamGrid } from "@/components/ScamGrid";

export const metadata: Metadata = {
  title: "Les arnaques les plus courantes",
  description: "24 fiches simples pour reconnaître les arnaques par SMS, mail, téléphone, WhatsApp et sur le web, et savoir quoi faire.",
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero kicker="Bibliothèque" title="Connaître les arnaques pour ne plus tomber dedans" lead="Chaque fiche explique le piège en 3 étapes, les signes qui doivent t'alerter et le bon réflexe. Tu peux tester l'exemple dans le vérificateur en un clic." />
      <FrOnlyNote locale={locale} />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ScamGrid />
      </div>
    </>
  );
}
