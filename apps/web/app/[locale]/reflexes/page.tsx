import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Printer } from "lucide-react";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { PrintButton } from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Les 8 réflexes anti-arnaque",
  description: "Les 8 réflexes à connaître pour ne jamais se faire arnaquer, et les numéros utiles. Fiche imprimable à partager.",
};

const RULES = [
  ["Un code reçu par SMS ne se donne jamais", "Ni à un conseiller, ni à un livreur, ni à un proche. Personne n'en a besoin à part toi."],
  ["Ta banque ne te demande jamais ta carte", "Ni ton code, ni de valider une opération pour « l'annuler », ni d'envoyer un coursier."],
  ["L'urgence est un piège", "« Sous 24 h », « ne raccrochez pas » : quand on te presse, arrête-toi et vérifie."],
  ["Ne clique pas : va toi-même sur le site", "Tape l'adresse ou ouvre l'appli officielle plutôt que de suivre un lien reçu."],
  ["Raccroche et rappelle", "Le numéro affiché peut être truqué. Rappelle toi-même le numéro officiel (au dos de ta carte)."],
  ["Payer pour recevoir, c'est non", "Gain, remboursement, prêt, héritage : si on te demande de payer d'abord, c'est une arnaque."],
  ["Jamais de cartes cadeaux ni de crypto", "Aucun organisme sérieux ne se fait payer en cartes PCS, Transcash, Google Play ou bitcoin."],
  ["Un doute ? Parles-en", "À un proche, à ta banque, ou colle le message dans ProofGuard. Les escrocs comptent sur ton isolement."],
] as const;

const NUMBERS = [
  ["17cyber.gouv.fr", "Aide officielle aux victimes de cybermalveillance"],
  ["0 805 805 817", "Info Escroqueries (gratuit)"],
  ["33700", "Transférer un SMS ou un appel suspect"],
  ["signal-spam.fr", "Signaler un mail frauduleux"],
  ["internet-signalement.gouv.fr", "Pharos : signaler un contenu illicite"],
  ["116 006", "France Victimes : aide aux victimes (gratuit)"],
] as const;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <PageHero kicker="À retenir" title="Les 8 réflexes qui déjouent presque toutes les arnaques" lead="Imprime cette fiche et colle-la près du téléphone, ou envoie-la à tes proches.">
        <PrintButton><Printer aria-hidden="true" className="size-5" /> Imprimer la fiche</PrintButton>
      </PageHero>
      <FrOnlyNote locale={locale} />
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 print:text-black">
        <h2 className="hidden text-2xl print:block">ProofGuard — Les 8 réflexes anti-arnaque</h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {RULES.map(([t, d], i) => (
            <li key={t} className="flex gap-4 rounded-[1.5rem] border border-line bg-panel/60 p-6 print:border-black print:bg-white">
              <span className="font-display text-4xl font-bold text-pink print:text-black">{i + 1}</span>
              <span><span className="block font-display text-xl font-bold">{t}</span><span className="mt-1 block text-muted-dark print:text-black">{d}</span></span>
            </li>
          ))}
        </ol>
        <section>
          <h2 className="text-2xl">Les contacts utiles</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NUMBERS.map(([n, d]) => (
              <li key={n} className="rounded-2xl bg-mist p-5 text-night"><span className="block font-display text-xl font-bold">{n}</span><span className="text-muted-light">{d}</span></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
