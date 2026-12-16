"use client";
import { useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardPaste, Lock, WifiOff, X, Sparkles } from "lucide-react";
import type { InputKind, Locale } from "@proofguard/shared";
import { useDetector } from "@/lib/useDetector";
import { EXAMPLES } from "@/lib/examples";
import { ResultPanel } from "./ResultPanel";

const MAX = 20_000;

/** Exemples FICTIFS de liens : ce sont les domaines inventés des exemples de messages. */
const LINK_EXAMPLES: Record<Locale, string[]> = {
  fr: ["https://laposte-suivi.info/r?id=88", "antai-paiement.top/pv"],
  en: ["https://royalmail-redelivery.info/r?id=88", "ezpass-tolls.xyz/pay"],
};

/** Lit le texte transmis dans le fragment d'URL (#t=… ou #ex=…) : le fragment n'est jamais envoyé au serveur. */
function readHash(locale: Locale): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const t = params.get("t");
  const ex = params.get("ex");
  if (t) return t.slice(0, MAX);
  if (ex && EXAMPLES[ex]) return EXAMPLES[ex][locale];
  return null;
}

export function Checker({ kind = "text" }: { kind?: InputKind }) {
  const t = useTranslations("checker");
  const th = useTranslations("home.examples");
  const tr = useTranslations("result");
  const locale = useLocale() as Locale;
  const id = useId();
  const [text, setText] = useState("");
  const [online, setOnline] = useState(true);
  const { result, analyzedText, pending, analyze } = useDetector(locale, kind);

  useEffect(() => {
    const fromHash = readHash(locale);
    if (fromHash) {
      setText(fromHash);
      analyze(fromHash, true);
      // Efface le fragment pour qu'il ne reste ni dans l'historique ni dans un lien partagé.
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, [analyze, locale]);

  function onChange(value: string, immediate = false) {
    const v = value.slice(0, MAX);
    setText(v);
    analyze(v, immediate);
  }

  async function paste() {
    try {
      onChange(await navigator.clipboard.readText(), true);
    } catch {
      document.getElementById(id)?.focus();
    }
  }

  const label = kind === "url" ? t("linkLabel") : kind === "phone" ? t("numberLabel") : t("label");
  const placeholder = kind === "url" ? t("linkPlaceholder") : kind === "phone" ? t("numberPlaceholder") : t("placeholder");
  const field = "w-full bg-transparent text-lg text-white placeholder:text-muted-dark/80 focus:outline-none";
  const tries =
    kind === "text"
      ? Object.keys(EXAMPLES).map((k) => ({ label: th(k), value: EXAMPLES[k]![locale] }))
      : kind === "url"
        ? LINK_EXAMPLES[locale].map((v) => ({ label: v.replace(/^https?:\/\//, ""), value: v }))
        : [];
  const hasResult = Boolean(result && text.trim());

  return (
    <div className="space-y-10">
      <div className="pg-halo rounded-[1.75rem] bg-panel/80 p-2 shadow-[0_40px_120px_-50px_rgba(255,45,111,0.5)] backdrop-blur">
        <div className="relative overflow-hidden rounded-[1.4rem] bg-night/80 p-4 sm:p-5">
          <span className={`absolute inset-x-0 top-0 h-0.5 ${pending ? "pg-busy" : ""}`} aria-hidden="true" />
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={id} className="font-display text-lg font-bold">
              {label}
            </label>
            <p className="pg-label flex items-center gap-1.5 text-blue">
              {online ? <Lock aria-hidden="true" className="size-3.5" /> : <WifiOff aria-hidden="true" className="size-3.5" />}
              <span className="normal-case tracking-normal">{online ? t("local") : t("offline")}</span>
            </p>
          </div>
          {kind === "text" ? (
            <textarea
              id={id}
              value={text}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              rows={5}
              spellCheck={false}
              autoComplete="off"
              className={`${field} min-h-36 resize-y leading-relaxed`}
            />
          ) : (
            <input
              id={id}
              value={text}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              inputMode={kind === "phone" ? "tel" : "url"}
              type={kind === "phone" ? "tel" : "text"}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={`${field} min-h-12 font-mono`}
            />
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
            <button type="button" onClick={paste} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-5 font-semibold text-white transition hover:brightness-110">
              <ClipboardPaste aria-hidden="true" className="size-5" />
              {t("paste")}
            </button>
            {text && (
              <button type="button" onClick={() => onChange("")} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark transition hover:border-white/40 hover:text-white">
                <X aria-hidden="true" className="size-5" />
                {t("clear")}
              </button>
            )}
            {kind === "text" && <span className="ml-auto font-mono text-xs text-muted-dark">{t("count", { n: text.length.toLocaleString(locale) })}</span>}
          </div>
          {text.length >= MAX && <p className="mt-2 text-sm text-pink">{t("tooLong")}</p>}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {hasResult && result ? `${tr(`level.${result.level}`)}. ${result.headline}` : ""}
      </p>

      <div aria-busy={pending}>
        {hasResult && result ? (
          <ResultPanel text={analyzedText} result={result} showText={kind !== "phone"} />
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-line p-6 sm:p-8">
            <p className="font-display text-lg font-bold">{pending ? t("analyzing") : t("emptyTitle")}</p>
            <p className="mt-1 text-muted-dark">{t("empty")}</p>
            {tries.length > 0 && (
              <>
                <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-muted-dark">
                  <Sparkles aria-hidden="true" className="size-4 text-pink" /> {t("tryTitle")}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tries.map((ex) => (
                    <li key={ex.value}>
                      <button
                        type="button"
                        onClick={() => onChange(ex.value, true)}
                        className={`min-h-11 rounded-full border border-line bg-panel px-4 text-sm font-semibold transition hover:border-pink hover:text-white ${kind === "url" ? "font-mono" : ""}`}
                      >
                        {ex.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
