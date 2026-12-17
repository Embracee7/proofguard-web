import type { Metadata } from "next";
import QRCode from "qrcode";
import { setRequestLocale } from "next-intl/server";
import { Printer } from "lucide-react";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { PrintButton } from "@/components/PrintButton";
import { CopyBox } from "@/components/CopyBox";
import { SITE_URL } from "@/lib/site";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Kit de prévention à partager",
  description: "Affiche imprimable, message à envoyer à la famille et widget gratuit pour mairies, associations, EHPAD, écoles et entreprises.",
};

const FAMILY = `⚠️ Arnaques : 3 règles à retenir
1. Un code reçu par SMS ne se donne JAMAIS, même à un « conseiller ».
2. Ta banque ne demande jamais ta carte ni de valider une opération.
3. Un doute ? Raccroche et rappelle toi-même le numéro officiel.
Pour vérifier un message gratuitement (rien n'est envoyé) : ${SITE_URL}`;

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const qr = await QRCode.toString(SITE_URL, { type: "svg", margin: 0, color: { dark: "#0b0f2a", light: "#ffffff" } });
  const embed = `<iframe src="${SITE_URL}/widget" title="Vérifier un message avec ProofGuard" width="100%" height="720" style="border:0;border-radius:16px;max-width:720px" loading="lazy"></iframe>`;
  return (
    <>
      <PageHero kicker="Kit de prévention" title="Aide les autres à se protéger" lead="Pour les familles, mairies, associations, EHPAD, écoles et entreprises. Tout est gratuit et libre de réutilisation." />
      <FrOnlyNote locale={locale} />
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6">
        <section className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr] print:block">
          <div className="space-y-4 print:hidden">
            <h2 className="text-3xl">L'affiche A4</h2>
            <p className="text-muted-dark">À imprimer et afficher dans un hall, une salle d'attente ou près du téléphone. Le QR code mène au vérificateur.</p>
            <PrintButton><Printer aria-hidden="true" className="size-5" /> Imprimer l'affiche</PrintButton>
          </div>
          <article className="pg-poster mx-auto aspect-[210/297] w-full max-w-md overflow-hidden rounded-2xl bg-white p-8 text-night shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
            <div className="flex h-full flex-col gap-5">
              <Logo onLight />
              <h2 className="text-[2rem] leading-tight">Arnaque ? <span className="rounded bg-pink px-1">Stop.</span> On vérifie avant.</h2>
              <ol className="space-y-3 text-[0.95rem] font-medium">
                <li><b>1.</b> Un code reçu par SMS ne se donne <b>jamais</b>.</li>
                <li><b>2.</b> Ta banque ne demande jamais ta carte ni ton code.</li>
                <li><b>3.</b> Urgence, menace, petits frais : c'est un piège.</li>
                <li><b>4.</b> Ne clique pas : va toi-même sur le site officiel.</li>
                <li><b>5.</b> Un doute ? Raccroche et rappelle le numéro officiel.</li>
              </ol>
              <div className="mt-auto flex items-end gap-4">
                <div className="size-28 shrink-0 [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
                <p className="text-sm">
                  <b className="block text-base">Vérifie un message gratuitement</b>
                  {SITE_URL.replace(/^https?:\/\//, "")}
                  <span className="mt-1 block text-xs text-muted-light">Victime ? 17cyber.gouv.fr · Info Escroqueries 0 805 805 817</span>
                </p>
              </div>
            </div>
          </article>
        </section>

        <section className="space-y-4 print:hidden">
          <h2 className="text-3xl">Le message à envoyer à ta famille</h2>
          <p className="text-muted-dark">À copier dans le groupe WhatsApp de la famille. C'est souvent le geste le plus utile.</p>
          <CopyBox text={FAMILY} />
        </section>

        <section className="space-y-4 print:hidden">
          <h2 className="text-3xl">Le widget pour ton site</h2>
          <p className="text-muted-dark">Mairies, associations, banques locales : ajoute le vérificateur sur ton site en collant ce code. Aucun traceur, aucune donnée envoyée.</p>
          <CopyBox text={embed} mono />
        </section>
      </div>
    </>
  );
}
