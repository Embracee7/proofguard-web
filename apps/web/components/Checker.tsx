"use client";
import { useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardPaste, Lock, WifiOff, X } from "lucide-react";
import type { InputKind, Locale } from "@proofguard/shared";
import { useDetector } from "@/lib/useDetector";
import { EXAMPLES } from "@/lib/examples";
import { ResultPanel } from "./ResultPanel";

const MAX = 20_000;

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

  function onChange(value: string) {
    const v = value.slice(0, MAX);
    setText(v);
    analyze(v);
  }

  async function paste() {
    try {
      const v = await navigator.clipboard.readText();
      onChange(v);
      analyze(v.slice(0, MAX), true);
    } catch {
      document.getElementById(id)?.focus();
    }
  }

  const label = kind === "url" ? t("linkLabel") : kind === "phone" ? t("numberLabel") : t("label");
  const placeholder = kind === "url" ? t("linkPlaceholder") : kind === "phone" ? t("numberPlaceholder") : t("placeholder");
  const field =
    "w-full rounded-2xl border-2 border-line bg-panel px-4 py-3.5 text-lg text-white placeholder:text-muted-dark/70 focus:border-blue focus:outline-none";

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <label htmlFor={id} className="block font-display text-lg font-bold">
          {label}
        </label>
        {kind === "text" ? (
          <textarea
            id={id}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={6}
            spellCheck={false}
            autoComplete="off"
            className={`${field} min-h-44 resize-y`}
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
            className={field}
          />
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={paste} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-5 font-semibold text-white hover:brightness-110">
            <ClipboardPaste aria-hidden="true" className="size-5" />
            {t("paste")}
          </button>
          {text && (
            <button type="button" onClick={() => onChange("")} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark hover:text-white">
              <X aria-hidden="true" className="size-5" />
              {t("clear")}
            </button>
          )}
          <p className="flex items-center gap-1.5 text-sm text-blue">
            {online ? <Lock aria-hidden="true" className="size-4" /> : <WifiOff aria-hidden="true" className="size-4" />}
            {online ? t("local") : t("offline")}
          </p>
        </div>
        {text.length >= MAX && <p className="text-sm text-pink">{t("tooLong")}</p>}
      </div>

      <div aria-live="polite" aria-busy={pending}>
        {result && text.trim() ? (
          <ResultPanel text={analyzedText} result={result} showText={kind === "text"} />
        ) : (
          <p className="rounded-3xl border border-dashed border-line p-6 text-center text-muted-dark">{pending ? t("analyzing") : t("empty")}</p>
        )}
      </div>
    </div>
  );
}
