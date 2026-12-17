import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ArrowUpRight, BellRing } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Link } from "@/i18n/navigation";
import alerts from "@/content/alerts.json";

type Alert = {
  id: string;
  date: string;
  category: string;
  source: { name: string; url: string; title: string };
  title_fr: string; title_en: string;
  summary_fr: string; summary_en: string;
  signs_fr: string[]; signs_en: string[];
  todo_fr: string[]; todo_en: string[];
};
const data = alerts as { updated: string | null; items: Alert[] };

const T = {
  fr: {
    title: "Alertes du moment",
    kicker: "Mis à jour chaque jour",
    lead: "Les arnaques signalées ces dernières semaines par les sources officielles, résumées en langage simple.",
    updated: "Dernière mise à jour",
    signs: "Comment la reconnaître",
    todo: "Que faire",
    source: "Source",
    empty: "Aucune alerte pour l'instant. Reviens bientôt, ou vérifie un message suspect dès maintenant.",
    check: "Vérifier un message",
    method: "Ces fiches sont rédigées automatiquement par une IA (Claude, d'Anthropic) à partir des publications de Cybermalveillance.gouv.fr et de la DGCCRF, sans rien y ajouter. La source fait foi : lis-la en cas de doute.",
  },
  en: {
    title: "Current scam alerts",
    kicker: "Updated daily",
    lead: "Scams reported in recent weeks by official French sources, summarised in plain language.",
    updated: "Last updated",
    signs: "How to spot it",
    todo: "What to do",
    source: "Source",
    empty: "No alerts yet. Come back soon, or check a suspicious message right now.",
    check: "Check a message",
    method: "These cards are written automatically by an AI (Claude, by Anthropic) from Cybermalveillance.gouv.fr and DGCCRF publications, adding nothing. The source is authoritative: read it if in doubt.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = T[locale === "en" ? "en" : "fr"];
  return { title: t.title, description: t.lead };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const t = T[en ? "en" : "fr"];
  const fmt = (d: string) => new Date(d).toLocaleDateString(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <PageHero kicker={t.kicker} title={t.title} lead={t.lead}>
        {data.updated && (
          <p className="text-sm text-muted-dark">
            {t.updated} : {fmt(data.updated)}
          </p>
        )}
      </PageHero>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6">
        {data.items.length === 0 && (
          <div className="rounded-[1.75rem] border border-line bg-panel/60 p-8">
            <p className="text-lg">{t.empty}</p>
            <Link href="/verifier" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-pink-ink px-5 font-semibold text-white">
              {t.check}
            </Link>
          </div>
        )}
        <ol className="grid gap-5 lg:grid-cols-2">
          {data.items.map((a) => (
            <li key={a.id} className="flex flex-col rounded-[1.75rem] border border-line bg-panel/60 p-6">
              <p className="pg-label flex items-center gap-2 text-pink">
                <BellRing aria-hidden="true" className="size-4" />
                <time dateTime={a.date}>{fmt(a.date)}</time>
              </p>
              <h2 className="mt-2 text-2xl">{en ? a.title_en : a.title_fr}</h2>
              <p className="mt-2 text-muted-dark">{en ? a.summary_en : a.summary_fr}</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="font-display font-bold">{t.signs}</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{(en ? a.signs_en : a.signs_fr).map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
                <div>
                  <h3 className="font-display font-bold">{t.todo}</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{(en ? a.todo_en : a.todo_fr).map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
              </div>
              <a href={a.source.url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-5 text-sm text-blue underline">
                {t.source} : {a.source.name} <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-dark">{t.method}</p>
      </div>
    </>
  );
}
