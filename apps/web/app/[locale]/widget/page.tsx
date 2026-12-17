import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Checker } from "@/components/Checker";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Vérifier un message", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="pg-widget mx-auto max-w-3xl space-y-4 p-3">
      <Checker kind="text" />
      <p className="text-center text-xs text-muted-dark">
        Analyse faite sur ton appareil par{" "}
        <a href={SITE_URL} target="_blank" rel="noopener" className="font-semibold text-white underline">ProofGuard</a>, gratuit et sans pub.
      </p>
    </div>
  );
}
