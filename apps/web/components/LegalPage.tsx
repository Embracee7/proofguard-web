import { getTranslations } from "next-intl/server";

export interface LegalSection {
  title: string;
  body: string[];
}

/** Squelette de page légale : les mentions [À COMPLÉTER] sont mises en évidence. */
export async function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  const t = await getTranslations("legal");
  const mark = (s: string) =>
    s.split(/(\[(?:À COMPLÉTER|TO COMPLETE)[^\]]*\])/).map((part, i) =>
      /^\[(À COMPLÉTER|TO COMPLETE)/.test(part) ? (
        <mark key={i} className="rounded bg-pink px-1 font-semibold text-night">{part}</mark>
      ) : (
        part
      ),
    );
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl">{title}</h1>
      <p className="mt-4 rounded-2xl border border-pink/50 bg-pink/10 p-4 text-sm text-pink">{t("draft")}</p>
      {sections.map((s) => (
        <section key={s.title} className="mt-8 space-y-3">
          <h2 className="text-2xl">{s.title}</h2>
          {s.body.map((p, i) => (
            <p key={i} className="leading-relaxed text-muted-dark">{mark(p)}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
