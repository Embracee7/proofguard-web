"use client";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { getScam } from "@/lib/scams";
import { makeShareCard } from "@/lib/shareCard";
import { AlertTriangle, CheckCircle2, Info, Share2, ShieldAlert, ArrowRight } from "lucide-react";
import type { AnalysisResult, Level } from "@proofguard/shared";
import { annotate, toneOf } from "@/lib/annotate";
import { Link } from "@/i18n/navigation";
import { Dial } from "./Dial";
import { HighlightedText } from "./HighlightedText";
import { DeepCheck } from "./DeepCheck";

const LEVELS: Level[] = ["none", "check", "caution", "scam"];
const LEVEL_STYLE = {
  none: { card: "border-blue/50 from-blue/15", text: "text-blue", Icon: CheckCircle2 },
  check: { card: "border-line from-white/5", text: "text-white", Icon: Info },
  caution: { card: "border-pink/50 from-pink/10", text: "text-pink", Icon: AlertTriangle },
  scam: { card: "border-pink from-pink/20", text: "text-pink", Icon: ShieldAlert },
} as const;
const NUM_TONE = { risk: "pg-num--solid", link: "pg-num--blue", reassure: "" } as const;

export function ResultPanel({ text, result, showText = true }: { text: string; result: AnalysisResult; showText?: boolean }) {
  const t = useTranslations("result");
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const { numbers, numbered, others } = useMemo(() => annotate(result), [result]);
  const style = LEVEL_STYLE[result.level];
  const levelLabel = t(`level.${result.level}`);
  const shown = result.entities.filter((e) => e.kind !== "brand");
  const withText = showText && result.highlights.length > 0;

  // L'aiguille part de zéro à l'apparition, puis suit chaque nouveau score.
  useEffect(() => {
    const id = requestAnimationFrame(() => setScore(result.score));
    return () => cancelAnimationFrame(id);
  }, [result.score]);

  async function askRelative() {
    const blob = await makeShareCard(result, levelLabel);
    const file = new File([blob], "proofguard-avis.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: "Tu en penses quoi ? Analyse ProofGuard" }); } catch { /* annulé */ }
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  }

  async function share() {
    // On partage le verdict et le lien du site, jamais le contenu du message.
    const url = window.location.origin + window.location.pathname;
    const data = { title: "ProofGuard", text: t("shareText", { level: levelLabel }), url };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* partage annulé */
      }
    } else {
      await navigator.clipboard.writeText(`${data.text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const note = (s: (typeof result.signals)[number], n?: number, i = 0) => {
    const tone = toneOf(s);
    return (
      <li
        key={s.id}
        onMouseEnter={() => setActive(s.id)}
        onMouseLeave={() => setActive(null)}
        className={`animate-rise flex gap-3 rounded-2xl border p-4 transition ${
          active === s.id ? "border-white/60 bg-panel" : "border-line bg-panel/60"
        }`}
        style={{ animationDelay: `${120 + i * 70}ms` }}
      >
        {n !== undefined ? (
          <span className={`pg-num ${NUM_TONE[tone]} !mr-0 shrink-0 !text-sm`} style={{ height: "1.7rem", minWidth: "1.7rem" }} aria-hidden="true">
            {n}
          </span>
        ) : (
          <span aria-hidden="true" className={`mt-2 size-2 shrink-0 rounded-full ${tone === "reassure" ? "bg-blue" : tone === "link" ? "bg-blue" : "bg-pink"}`} />
        )}
        <div className="min-w-0">
          <p className="font-display font-bold leading-snug text-white">
            {n !== undefined && <span className="sr-only">{n}. </span>}
            {s.title}
          </p>
          <p className="mt-1 text-[0.95rem] text-muted-dark">{s.explanation}</p>
        </div>
      </li>
    );
  };

  return (
    <section aria-labelledby="result-title" className="space-y-6">
      {/* Verdict */}
      <div className={`animate-rise relative overflow-hidden rounded-[2rem] border bg-gradient-to-br to-panel/40 p-6 sm:p-8 ${style.card}`}>
        <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
          <div className="mx-auto flex flex-col items-center">
            <Dial score={score} level={result.level} label={t("scoreLabel", { score: result.score })} size={210} />
            <p className="mt-2 font-display text-5xl font-bold tabular-nums" aria-hidden="true">
              {result.score}
              <span className="text-xl text-muted-dark">/100</span>
            </p>
          </div>
          <div>
            <p className="pg-label text-muted-dark">{t("verdict")}</p>
            <h2 id="result-title" className={`mt-1 flex items-center gap-3 text-3xl sm:text-4xl ${style.text}`}>
              <style.Icon aria-hidden="true" className="size-8 shrink-0" />
              {levelLabel}
            </h2>
            <p className="mt-3 text-lg leading-snug text-white">{result.headline}</p>
            <ol className="mt-5 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {LEVELS.map((l) => (
                <li key={l} className="space-y-1.5">
                  <span className={`block h-1.5 rounded-full ${l === result.level ? (l === "none" ? "bg-blue" : l === "check" ? "bg-muted-dark" : "bg-pink") : "bg-line"}`} />
                  <span className={`block text-[0.7rem] leading-tight ${l === result.level ? "font-semibold text-white" : "text-muted-dark"}`}>{t(`level.${l}`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Message annoté + explications numérotées */}
      {(withText || numbered.length > 0) && (
        <div className={`grid gap-6 ${withText ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
          {withText && (
            <div className="animate-rise rounded-[1.75rem] border border-line bg-deep p-5 sm:p-6 lg:sticky lg:top-24 lg:self-start">
              <h3 className="pg-label mb-3 text-muted-dark">{t("annotated")}</h3>
              <HighlightedText text={text} result={result} numbers={numbers} active={active} onActive={setActive} className="text-lg" />
              <p className="mt-4 hidden text-xs text-muted-dark lg:block">{t("hoverHint")}</p>
            </div>
          )}
          <div>
            <h3 className="mb-3 text-2xl">{t("signals")}</h3>
            <ol className="space-y-2.5">{numbered.map((s, i) => note(s, numbers.get(s.id), i))}</ol>
            {others.length > 0 && (
              <>
                <h4 className="pg-label mb-2 mt-6 text-muted-dark">{t("others")}</h4>
                <ul className="space-y-2.5">{others.map((s, i) => note(s, undefined, numbered.length + i))}</ul>
              </>
            )}
          </div>
        </div>
      )}
      {!withText && numbered.length === 0 && others.length > 0 && (
        <div>
          <h3 className="mb-3 text-2xl">{t("signals")}</h3>
          <ul className="grid gap-2.5 sm:grid-cols-2">{others.map((s, i) => note(s, undefined, i))}</ul>
        </div>
      )}

      {/* Réflexes + pièces relevées */}
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="animate-rise rounded-[1.75rem] bg-blue p-6 text-night sm:p-7">
          <h3 className="text-2xl">{t("advice")}</h3>
          <ul className="mt-4 space-y-3">
            {result.advice.map((a) => (
              <li key={a} className="flex gap-3">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                <span className="font-medium">{a}</span>
              </li>
            ))}
          </ul>
        </div>
        {shown.length > 0 && (
          <div className="animate-rise rounded-[1.75rem] border border-line bg-panel/50 p-6">
            <h3 className="pg-label text-muted-dark">{t("evidence")}</h3>
            <ul className="mt-4 space-y-3">
              {shown.map((e, i) => (
                <li key={`${e.kind}-${i}`} className="text-sm">
                  <span className="block text-muted-dark">{t(`entityKinds.${e.kind}`)}</span>
                  <span className="break-all font-mono text-white">{e.display}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <DeepCheck result={result} />

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={result.level === "none" ? share : askRelative} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-5 font-semibold text-white transition hover:brightness-110">
          <Share2 aria-hidden="true" className="size-5" />
          {copied ? t("copied") : t("share")}
        </button>
        {result.level !== "none" && (
          <Link href="/urgence" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark transition hover:border-pink hover:text-white">
            {t("victimLink")} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
        {result.scamType && getScam(result.scamType) && (
          <Link href={{ pathname: "/arnaques/[slug]", params: { slug: result.scamType } }} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark transition hover:border-blue hover:text-white">
            Fiche : {getScam(result.scamType)!.title} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>

      <p className="text-sm text-muted-dark">
        {t("disclaimer")} <span className="font-mono text-xs opacity-80">{t("meta", { ms: result.durationMs, version: result.rulesVersion })}</span>
      </p>
    </section>
  );
}
