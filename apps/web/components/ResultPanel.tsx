"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, Share2, ShieldAlert, Info } from "lucide-react";
import type { AnalysisResult } from "@proofguard/shared";
import { Gauge } from "./Gauge";
import { HighlightedText } from "./HighlightedText";
import { Link } from "@/i18n/navigation";

const LEVEL_STYLE = {
  none: { box: "border-blue/50 bg-blue/10", text: "text-blue", Icon: CheckCircle2 },
  check: { box: "border-line bg-panel", text: "text-muted-dark", Icon: Info },
  caution: { box: "border-pink/50 bg-pink/10", text: "text-pink", Icon: AlertTriangle },
  scam: { box: "border-pink bg-pink/15", text: "text-pink", Icon: ShieldAlert },
} as const;

export function ResultPanel({ text, result, showText = true }: { text: string; result: AnalysisResult; showText?: boolean }) {
  const t = useTranslations("result");
  const [copied, setCopied] = useState(false);
  const style = LEVEL_STYLE[result.level];
  const levelLabel = t(`level.${result.level}`);
  const shown = result.entities.filter((e) => e.kind !== "brand");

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

  return (
    <section aria-labelledby="result-title" className="animate-rise space-y-6">
      <div className={`flex flex-col gap-5 rounded-3xl border p-5 sm:flex-row sm:items-center sm:p-6 ${style.box}`}>
        <Gauge score={result.score} level={result.level} label={t("scoreLabel", { score: result.score })} />
        <div className="space-y-2">
          <h2 id="result-title" className={`flex items-center gap-2 text-2xl ${style.text}`}>
            <style.Icon aria-hidden="true" className="size-6 shrink-0" />
            {levelLabel}
          </h2>
          <p className="text-lg leading-snug text-white" aria-live="polite">{result.headline}</p>
        </div>
      </div>

      {showText && result.highlights.length > 0 && (
        <div className="rounded-3xl border border-line bg-panel p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-dark">{t("highlighted")}</h3>
          <HighlightedText text={text} result={result} />
        </div>
      )}

      {result.signals.length > 0 && (
        <div>
          <h3 className="mb-3 text-xl">{t("signals")}</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {result.signals.map((s, i) => (
              <li key={s.id} className="animate-rise rounded-2xl border border-line bg-panel p-4" style={{ animationDelay: `${i * 60}ms` }}>
                <p className="font-display font-bold text-white">{s.title}</p>
                <p className="mt-1 text-muted-dark">{s.explanation}</p>
                {s.excerpt && !s.id.startsWith("url_") && (
                  <p className="mt-2 truncate text-sm">
                    <span className="rounded border border-pink/60 bg-night px-1.5 py-0.5 text-white">« {s.excerpt} »</span>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-3xl bg-blue p-5 text-night sm:p-6">
        <h3 className="mb-3 text-xl">{t("advice")}</h3>
        <ul className="space-y-2">
          {result.advice.map((a) => (
            <li key={a} className="flex gap-2">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>

      {shown.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-dark">{t("entities")}</h3>
          <ul className="flex flex-wrap gap-2">
            {shown.map((e, i) => (
              <li key={`${e.kind}-${i}`} className="rounded-xl border border-line bg-panel px-3 py-2 text-sm">
                <span className="text-muted-dark">{t(`entityKinds.${e.kind}`)} : </span>
                <span className="break-all font-mono">{e.display}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={share} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-5 font-semibold text-white hover:brightness-110">
          <Share2 aria-hidden="true" className="size-5" />
          {copied ? t("copied") : t("share")}
        </button>
        {result.level !== "none" && (
          <Link href={{ pathname: "/", hash: "victime" }} className="min-h-12 content-center rounded-full border border-line px-5 font-semibold text-muted-dark hover:border-pink hover:text-white">
            {t("victimLink")}
          </Link>
        )}
      </div>

      <p className="text-sm text-muted-dark">
        {t("disclaimer")} <span className="opacity-70">{t("meta", { ms: result.durationMs, version: result.rulesVersion })}</span>
      </p>
    </section>
  );
}
