import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { AlertTriangle, ArrowRight, Check, LifeBuoy, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { PageHero, FrOnlyNote } from "@/components/PageHero";
import { SCAMS, CHANNEL_LABEL, getScam } from "@/lib/scams";

type P = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => SCAMS.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = getScam((await params).slug);
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function Page({ params }: P) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const s = getScam(slug);
  if (!s) notFound();
  const others = SCAMS.filter((o) => o.slug !== s.slug && o.channels.some((c) => s.channels.includes(c))).slice(0, 3);
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: `Comment reconnaître : ${s.title} ?`, acceptedAnswer: { "@type": "Answer", text: s.signs.join(". ") } },
      { "@type": "Question", name: "Que faire ?", acceptedAnswer: { "@type": "Answer", text: s.reflex.join(". ") } },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
      <PageHero kicker={`Fiche arnaque · ${s.channels.map((c) => CHANNEL_LABEL[c]).join(" · ")}`} title={s.title} lead={s.summary} />
      <FrOnlyNote locale={locale} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl">Comment ça marche</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-3">
              {s.how.map((step, i) => (
                <li key={i} className="relative rounded-[1.5rem] border border-line bg-panel/70 p-5">
                  <span className="font-display text-4xl font-bold text-pink">{i + 1}</span>
                  <p className="mt-2 text-muted-dark">{step}</p>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="flex items-center gap-2 text-2xl"><AlertTriangle aria-hidden="true" className="size-6 text-pink" /> Les signes qui doivent t'alerter</h2>
            <ul className="mt-5 space-y-3">
              {s.signs.map((x) => (
                <li key={x} className="flex gap-3 rounded-xl bg-panel/50 p-4"><span className="mt-2 size-2 shrink-0 rounded-full bg-pink" />{x}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="flex items-center gap-2 text-2xl"><Check aria-hidden="true" className="size-6 text-blue" /> Le bon réflexe</h2>
            <ul className="mt-5 space-y-3">
              {s.reflex.map((x) => (
                <li key={x} className="flex gap-3 rounded-xl border border-blue/40 p-4"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-blue" />{x}</li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="space-y-6">
          <div className="rounded-[1.5rem] bg-mist p-6 text-night">
            <p className="pg-label text-muted-light">Exemple fictif</p>
            <p className="mt-3 rounded-2xl rounded-tl-sm bg-white p-4 text-[0.95rem] shadow-sm">{s.example}</p>
            <a href={`${locale === "fr" ? "" : "/en"}${locale === "fr" ? "/verifier" : "/check"}#t=${encodeURIComponent(s.example)}`} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-pink-ink px-5 font-semibold text-white transition hover:brightness-110">
              <Search aria-hidden="true" className="size-5" /> Tester dans le vérificateur
            </a>
          </div>
          <Link href="/urgence" className="flex items-start gap-3 rounded-[1.5rem] bg-pink p-6 font-semibold text-night transition hover:-translate-y-1">
            <LifeBuoy aria-hidden="true" className="size-6 shrink-0" />
            <span>Tu t'es fait avoir ? Ouvre le mode urgence : les bonnes actions dans le bon ordre.</span>
          </Link>
          {others.length > 0 && (
            <div className="rounded-[1.5rem] border border-line p-6">
              <p className="pg-label text-blue">À lire aussi</p>
              <ul className="mt-3 space-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={{ pathname: "/arnaques/[slug]", params: { slug: o.slug } }} className="inline-flex items-center gap-1 font-semibold hover:text-pink">{o.title} <ArrowRight aria-hidden="true" className="size-4" /></Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
