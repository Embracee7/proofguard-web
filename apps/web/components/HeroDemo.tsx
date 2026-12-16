import { getTranslations } from "next-intl/server";
import { getDefaultDetector } from "@proofguard/detector";
import type { Locale } from "@proofguard/shared";
import { annotate } from "@/lib/annotate";
import { Dial } from "./Dial";
import { HighlightedText } from "./HighlightedText";
import { Replay } from "./Replay";

const MARK_DELAY = 900;
const MARK_STEP = 320;

/**
 * Signature visuelle : un SMS fictif, analysé au moment de la construction du site par le vrai moteur.
 * Rien n'est inventé : passages, numéros, verdict et score sont ceux que le moteur renvoie.
 */
export async function HeroDemo({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tr = await getTranslations({ locale, namespace: "result" });
  const sms = t("phone.sms");
  const result = getDefaultDetector().analyze(sms, { kind: "text", locale });
  const { numbers, numbered } = annotate(result);
  const verdictDelay = MARK_DELAY + numbered.length * MARK_STEP + 200;

  return (
    <figure className="relative mx-auto w-full max-w-[560px]" aria-label={t("phone.alt")}>
      <Replay label={t("demo.replay")}>
        <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,300px)_1fr]">
          {/* Téléphone */}
          <div className="pg-typing relative mx-auto w-full max-w-[300px] rounded-[2.75rem] border border-line bg-gradient-to-b from-panel to-night p-2.5 shadow-[0_50px_120px_-40px_rgba(108,140,255,0.55)]">
            <div className="rounded-[2.2rem] bg-deep px-4 pb-5 pt-3">
              <div className="mb-4 flex items-center justify-between text-[0.7rem] text-muted-dark">
                <span className="font-mono">09:41</span>
                <span className="h-5 w-20 rounded-full bg-night" aria-hidden="true" />
                <span className="font-mono">5G</span>
              </div>
              <p className="text-center text-xs text-muted-dark">{t("phone.time")}</p>
              <p className="mb-3 text-center text-sm font-semibold">{t("phone.sender")}</p>
              <div className="relative overflow-hidden rounded-2xl rounded-bl-md bg-panel p-3.5 text-[0.95rem]" style={{ ["--scan-distance" as string]: "11rem" }}>
                <HighlightedText text={sms} result={result} numbers={numbers} delay={MARK_DELAY} step={MARK_STEP} className="!leading-[1.85]" />
                <span className="pg-scan" aria-hidden="true" />
              </div>
              <div className="animate-rise mt-4 rounded-2xl border border-pink/40 bg-pink/10 px-3 pb-3 pt-2" style={{ animationDelay: `${verdictDelay - 300}ms` }}>
                <p className="pg-label text-center text-muted-dark">{t("demo.score")}</p>
                <div className="relative mx-auto mt-1 w-fit">
                  <Dial score={result.score} level={result.level} label={tr("scoreLabel", { score: result.score })} size={170} mode="mount" delay={verdictDelay - 200} />
                </div>
                <p className="mt-2 text-center leading-none" aria-hidden="true">
                  <span
                    className="pg-count font-display text-5xl font-bold text-pink"
                    style={{ ["--pg-target" as string]: result.score, ["--needle-delay" as string]: `${verdictDelay - 200}ms` }}
                  />
                  <span className="font-display text-lg text-muted-dark">/100</span>
                </p>
                <p className="mt-2 text-center font-display text-sm font-bold text-pink">{tr(`level.${result.level}`)}</p>
              </div>
            </div>
          </div>

          {/* Notes du dossier */}
          <div className="relative">
            <p className="pg-label mb-3 flex items-center gap-2 text-blue">
              <span className="pg-pulse inline-flex text-pink" aria-hidden="true" /> {t("demo.file")} · {t("demo.found")}
            </p>
            <ol className="space-y-2.5">
              {numbered.map((s, i) => (
                <li
                  key={s.id}
                  className="animate-rise flex gap-3 rounded-2xl border border-line bg-panel/70 p-3 backdrop-blur"
                  style={{ animationDelay: `${MARK_DELAY + i * MARK_STEP + 120}ms` }}
                >
                  <span className={`pg-num ${s.family.startsWith("url_") ? "pg-num--blue" : "pg-num--solid"} !mr-0 shrink-0 !text-sm`} style={{ height: "1.6rem", minWidth: "1.6rem" }} aria-hidden="true">
                    {numbers.get(s.id)}
                  </span>
                  <span>
                    <span className="block font-display text-[0.95rem] font-bold leading-snug">{s.title}</span>
                    {s.excerpt && <span className="mt-0.5 block truncate font-mono text-xs text-muted-dark">« {s.excerpt} »</span>}
                  </span>
                </li>
              ))}
            </ol>
            <p className="animate-rise mt-4 text-sm leading-snug text-muted-dark" style={{ animationDelay: `${verdictDelay + 300}ms` }}>
              {result.headline}
            </p>
          </div>
        </div>
      </Replay>
      <figcaption className="pg-label mt-1 text-center text-muted-dark">{t("demo.caption")}</figcaption>
    </figure>
  );
}
