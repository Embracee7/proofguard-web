"use client";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Search, ShieldAlert, ShieldCheck } from "lucide-react";
import type { AnalysisResult } from "@proofguard/shared";

type Result = { url: string; google: string[] | null; urlhaus: { status: string; threat: string | null } | null };
type Resp = { checkedAt: string; sources: { google: boolean; urlhaus: boolean }; results: Result[] };

const TXT = {
  fr: {
    title: "Vérification approfondie des liens",
    intro: "Facultatif. Les adresses du message (et seulement elles) sont envoyées à Google Safe Browsing et à URLhaus (abuse.ch), qui recensent les sites dangereux. Rien n'est conservé par ProofGuard.",
    button: "Vérifier les liens auprès de Google et abuse.ch",
    loading: "Vérification…",
    danger: "Signalé comme dangereux",
    clean: "Non répertorié comme dangereux",
    cleanNote: "Ça ne prouve pas que le site est sûr : les nouveaux faux sites mettent souvent quelques heures à être répertoriés.",
    google: "Google Safe Browsing",
    urlhaus: "URLhaus (abuse.ch)",
    googleWarn: "Avertissement fourni par Google, voir",
    error: "La vérification n'a pas abouti. Réessaie dans quelques minutes.",
    limited: "Trop de vérifications d'affilée. Réessaie dans quelques minutes.",
    types: { SOCIAL_ENGINEERING: "hameçonnage", MALWARE: "logiciel malveillant", UNWANTED_SOFTWARE: "logiciel indésirable", POTENTIALLY_HARMFUL_APPLICATION: "application dangereuse" } as Record<string, string>,
  },
  en: {
    title: "In-depth link check",
    intro: "Optional. The message's addresses (and only them) are sent to Google Safe Browsing and URLhaus (abuse.ch), which track dangerous sites. ProofGuard keeps nothing.",
    button: "Check the links with Google and abuse.ch",
    loading: "Checking…",
    danger: "Reported as dangerous",
    clean: "Not listed as dangerous",
    cleanNote: "That doesn't prove the site is safe: new fake sites often take a few hours to be listed.",
    google: "Google Safe Browsing",
    urlhaus: "URLhaus (abuse.ch)",
    googleWarn: "Advisory provided by Google, see",
    error: "The check didn't go through. Try again in a few minutes.",
    limited: "Too many checks in a row. Try again in a few minutes.",
    types: { SOCIAL_ENGINEERING: "phishing", MALWARE: "malware", UNWANTED_SOFTWARE: "unwanted software", POTENTIALLY_HARMFUL_APPLICATION: "harmful app" } as Record<string, string>,
  },
};

let availability: Promise<boolean> | null = null;
const isEnabled = () =>
  (availability ??= fetch("/api/deep-check")
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((d: { enabled: boolean }) => d.enabled)
    .catch(() => false));

export function DeepCheck({ result }: { result: AnalysisResult }) {
  const locale = useLocale() === "en" ? "en" : "fr";
  const t = TXT[locale];
  const urls = [...new Set(result.entities.filter((e) => e.kind === "url").map((e) => e.value))].slice(0, 5);
  const key = urls.join(" ");
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error" | "limited">("idle");
  const [data, setData] = useState<Resp | null>(null);

  useEffect(() => {
    if (urls.length) void isEnabled().then(setEnabled);
  }, [urls.length]);
  useEffect(() => {
    setState("idle");
    setData(null);
  }, [key]);

  if (!urls.length || !enabled) return null;

  async function run() {
    setState("loading");
    try {
      const res = await fetch("/api/deep-check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ urls }) });
      if (res.status === 429) return setState("limited");
      if (!res.ok) return setState("error");
      setData((await res.json()) as Resp);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <section aria-labelledby="deep-title" className="animate-rise rounded-[1.75rem] border border-line bg-panel/50 p-6">
      <h3 id="deep-title" className="flex items-center gap-2 text-xl">
        <Search aria-hidden="true" className="size-5" /> {t.title}
      </h3>
      <p className="mt-2 text-sm text-muted-dark">{t.intro}</p>
      {state !== "done" && (
        <button type="button" onClick={run} disabled={state === "loading"} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-white transition hover:border-blue disabled:opacity-60">
          {state === "loading" ? t.loading : t.button}
        </button>
      )}
      {state === "error" && <p role="alert" className="mt-3 text-sm text-pink">{t.error}</p>}
      {state === "limited" && <p role="alert" className="mt-3 text-sm text-pink">{t.limited}</p>}
      {state === "done" && data && (
        <ul className="mt-4 space-y-3" aria-live="polite">
          {data.results.map((r) => {
            const googleHit = (r.google ?? []).length > 0;
            const haus = r.urlhaus && r.urlhaus.status !== "unknown";
            const danger = googleHit || Boolean(haus);
            const Icon = danger ? ShieldAlert : ShieldCheck;
            return (
              <li key={r.url} className="rounded-2xl border border-line p-4 text-sm">
                <p className={`flex items-center gap-2 font-semibold ${danger ? "text-pink" : "text-blue"}`}>
                  <Icon aria-hidden="true" className="size-5 shrink-0" /> {danger ? t.danger : t.clean}
                </p>
                <p className="mt-1 break-all font-mono text-xs text-muted-dark">{r.url.replace(/\./g, "[.]")}</p>
                {googleHit && (
                  <p className="mt-2 text-white">
                    {t.google} : {(r.google ?? []).map((x) => t.types[x] ?? x).join(", ")}.{" "}
                    <span className="text-muted-dark">
                      {t.googleWarn}{" "}
                      <a className="underline" href="https://developers.google.com/safe-browsing/v4/advisory" target="_blank" rel="noreferrer noopener">
                        Google Safe Browsing Advisory
                      </a>
                      .
                    </span>
                  </p>
                )}
                {haus && (
                  <p className="mt-2 text-white">
                    {t.urlhaus} : {r.urlhaus!.threat ?? "malware"} ({r.urlhaus!.status}).
                  </p>
                )}
                {!danger && <p className="mt-2 text-muted-dark">{t.cleanNote}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
