"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SCAMS, CHANNEL_LABEL, type Channel } from "@/lib/scams";

const CHANNELS = Object.keys(CHANNEL_LABEL) as Channel[];

export function ScamGrid() {
  const [ch, setCh] = useState<Channel | null>(null);
  const list = ch ? SCAMS.filter((s) => s.channels.includes(ch)) : SCAMS;
  const chip = (on: boolean) =>
    `min-h-10 rounded-full border px-4 text-sm font-semibold transition ${on ? "border-pink bg-pink text-night" : "border-line text-muted-dark hover:border-blue hover:text-white"}`;
  return (
    <div className="space-y-8">
      <div role="group" aria-label="Filtrer par canal" className="flex flex-wrap gap-2">
        <button type="button" className={chip(ch === null)} aria-pressed={ch === null} onClick={() => setCh(null)}>Toutes ({SCAMS.length})</button>
        {CHANNELS.map((c) => (
          <button key={c} type="button" className={chip(ch === c)} aria-pressed={ch === c} onClick={() => setCh(c)}>{CHANNEL_LABEL[c]}</button>
        ))}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <li key={s.slug}>
            <Link href={{ pathname: "/arnaques/[slug]", params: { slug: s.slug } }} className="group flex h-full flex-col gap-3 rounded-[1.5rem] border border-line bg-panel/70 p-6 transition hover:-translate-y-1 hover:border-pink">
              <span className="flex items-center gap-2">
                {s.channels.slice(0, 3).map((c) => (
                  <span key={c} className="pg-label rounded-full bg-night px-2 py-1 text-[0.65rem] text-blue">{CHANNEL_LABEL[c]}</span>
                ))}
                <span className="ml-auto flex gap-1" aria-label={`Danger ${s.danger} sur 3`}>
                  {[1, 2, 3].map((n) => <span key={n} className={`size-2 rounded-full ${n <= s.danger ? "bg-pink" : "bg-line"}`} />)}
                </span>
              </span>
              <span className="font-display text-xl font-bold">{s.title}</span>
              <span className="text-sm text-muted-dark">{s.summary}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-pink">Lire la fiche <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
