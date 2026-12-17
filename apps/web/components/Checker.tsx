"use client";
import { useEffect, useId, useRef, useState } from "react";
import { readEml, readImage } from "@/lib/importers";
import { useLocale, useTranslations } from "next-intl";
import { ClipboardPaste, Lock, WifiOff, X, Sparkles, ImageUp } from "lucide-react";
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
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<{ label: string; p: number } | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  async function importFile(file: File) {
    setNotes([]);
    setPreview(null);
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error("Fichier trop lourd (15 Mo maximum).");
      if (/\.eml$/i.test(file.name) || file.type === "message/rfc822") {
        setBusy({ label: "Lecture du mail…", p: 0 });
        const r = await readEml(file);
        setNotes(r.notes); onChange(r.text, true);
      } else if (file.type.startsWith("image/")) {
        setPreview(URL.createObjectURL(file));
        setBusy({ label: "Lecture de l'image sur ton appareil…", p: 0 });
        const r = await readImage(file, (p) => setBusy({ label: "Lecture du texte de la capture…", p }));
        setNotes(r.text ? r.notes : ["Aucun texte lisible trouvé sur cette image."]);
        if (r.text) onChange(r.text, true);
      } else throw new Error("Format non pris en charge : envoie une image (capture, photo de QR code) ou un fichier .eml.");
    } catch (e) {
      setNotes([e instanceof Error ? e.message : "Lecture impossible."]);
    } finally {
      setBusy(null);
    }
  }

  useEffect(() => {
    if (kind !== "text") return;
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) { e.preventDefault(); void importFile(f); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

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
      <div
        onDragOver={(e) => { if (kind === "text") { e.preventDefault(); setDrag(true); } }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { if (kind !== "text") return; e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) void importFile(f); }}
        className={`pg-halo rounded-[1.75rem] ${drag ? "ring-2 ring-pink" : ""} bg-panel/80 p-2 shadow-[0_40px_120px_-50px_rgba(255,45,111,0.5)] backdrop-blur`}>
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
            {kind === "text" && (
              <>
                <input ref={fileRef} type="file" accept="image/*,.eml,message/rfc822" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ""; }} />
                <button type="button" onClick={() => fileRef.current?.click()} disabled={!!busy} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-white transition hover:border-blue disabled:opacity-50">
                  <ImageUp aria-hidden="true" className="size-5 text-blue" />
                  Capture, QR code ou mail
                </button>
              </>
            )}
            {text && (
              <button type="button" onClick={() => { onChange(""); setNotes([]); setPreview(null); }} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark transition hover:border-white/40 hover:text-white">
                <X aria-hidden="true" className="size-5" />
                {t("clear")}
              </button>
            )}
            {kind === "text" && <span className="ml-auto font-mono text-xs text-muted-dark">{t("count", { n: text.length.toLocaleString(locale) })}</span>}
          </div>
          {text.length >= MAX && <p className="mt-2 text-sm text-pink">{t("tooLong")}</p>}
          {busy && (
            <div className="mt-3 space-y-2" role="status">
              <p className="text-sm font-semibold text-blue">{busy.label}</p>
              <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full bg-blue transition-all" style={{ width: `${Math.max(8, busy.p * 100)}%` }} /></div>
            </div>
          )}
          {(notes.length > 0 || preview) && !busy && (
            <div className="mt-3 flex gap-3 rounded-xl bg-panel/70 p-3 text-sm">
              {preview && <img src={preview} alt="Image importée" className="size-16 shrink-0 rounded-lg object-cover" />}
              <ul className="space-y-1 text-muted-dark">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          )}
          {kind === "text" && !text && !busy && <p className="mt-3 text-xs text-muted-dark">Astuce : tu peux aussi glisser ou coller directement une capture d'écran ici.</p>}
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
