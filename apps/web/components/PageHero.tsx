import type { ReactNode } from "react";

export function PageHero({ kicker, title, lead, children }: { kicker: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line/50 print:hidden">
      <div className="pg-glow absolute inset-0 -z-10" aria-hidden="true" />
      <div className="pg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-14 sm:px-6 lg:py-20">
        <p className="pg-label text-blue">{kicker}</p>
        <h1 className="max-w-3xl text-4xl leading-tight sm:text-6xl">{title}</h1>
        {lead && <p className="max-w-2xl text-lg text-muted-dark sm:text-xl">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function FrOnlyNote({ locale }: { locale: string }) {
  if (locale === "fr") return null;
  return <p className="mx-auto max-w-6xl px-4 pt-6 text-sm text-muted-dark sm:px-6">This content is currently available in French only.</p>;
}
