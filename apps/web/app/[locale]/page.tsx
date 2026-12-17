import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, Check, Cpu, LifeBuoy, MessageSquareText, Phone, Smartphone, WifiOff, Lock, ShieldCheck, ExternalLink, Gamepad2, BookOpen, ListChecks } from "lucide-react";
import { getDefaultDetector } from "@proofguard/detector";
import type { Locale } from "@proofguard/shared";
import { Link } from "@/i18n/navigation";
import { HeroDemo } from "@/components/HeroDemo";
import { QuickCheck } from "@/components/QuickCheck";
import { HighlightedText } from "@/components/HighlightedText";
import { EXAMPLES } from "@/lib/examples";
import { annotate } from "@/lib/annotate";

const EXAMPLE_CHANNEL = { colis: "sms", banque: "call", proche: "chat", amende: "sms" } as const;
const CHANNEL_ICON = { sms: MessageSquareText, call: Phone, chat: Smartphone } as const;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tr = await getTranslations("result");
  const detector = getDefaultDetector();
  const typeNames = Object.values(t.raw("types.names") as Record<string, string>);
  const examples = (Object.keys(EXAMPLE_CHANNEL) as (keyof typeof EXAMPLE_CHANNEL)[]).map((id) => {
    const text = EXAMPLES[id]![locale];
    const result = detector.analyze(text, { kind: "text", locale });
    return { id, text, result, ...annotate(result) };
  });

  return (
    <>
      {/* ---------- Héros ---------- */}
      <section className="relative isolate overflow-hidden">
        <div className="pg-glow absolute inset-0 -z-10" aria-hidden="true" />
        <div className="pg-grid absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:pb-24 lg:pt-20">
          <div className="space-y-7">
            <p className="pg-label inline-flex items-center gap-2 rounded-full border border-line bg-night/60 px-3 py-1.5 text-blue">
              <ShieldCheck aria-hidden="true" className="size-4" /> {t("eyebrow")}
            </p>
            <h1 className="text-[2.6rem] leading-[1.12] sm:text-6xl lg:text-[4.2rem]">
              {t.rich("title", {
                mark: (chunks) => (
                  <mark className="pg-mark !rounded-xl !px-[0.14em] !py-0 [animation-delay:250ms] [animation-duration:900ms]">{chunks}</mark>
                ),
              })}
            </h1>
            <p className="max-w-xl text-lg text-muted-dark sm:text-xl">{t("lead")}</p>
            <QuickCheck />
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-muted-dark">
              {(t.raw("trust") as string[]).map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check aria-hidden="true" className="size-4 text-blue" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <HeroDemo locale={locale} />
        </div>
      </section>

      {/* ---------- Bandeau des types reconnus ---------- */}
      <section aria-labelledby="types-title" className="overflow-hidden border-y border-pink-ink bg-pink py-4 text-night">
        <h2 id="types-title" className="sr-only">{t("types.title")}</h2>
        <div className="pg-marquee" aria-hidden="false">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {typeNames.map((name) => (
                <li key={name} className="flex items-center whitespace-nowrap font-display text-lg font-bold">
                  <span className="px-5">{name}</span>
                  <span aria-hidden="true" className="size-2 rotate-45 bg-night" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section className="bg-white text-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <p className="pg-label text-blue-ink">{t("how.kicker")}</p>
          <h2 className="mt-2 text-4xl sm:text-5xl">{t("how.title")}</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {/* 1. Coller */}
            <li className="pg-reveal group relative overflow-hidden rounded-[2rem] bg-mist p-6">
              <Step n={1} />
              <div aria-hidden="true" className="mb-6 h-32 rounded-2xl bg-white p-4 shadow-[0_20px_40px_-25px_rgba(11,15,42,0.5)]">
                <div className="space-y-2">
                  <div className="h-2.5 w-11/12 rounded-full bg-[#dfe2f3]" />
                  <div className="h-2.5 w-3/4 rounded-full bg-[#dfe2f3]" />
                  <div className="flex h-2.5 w-1/2 items-center gap-1 rounded-full bg-[#dfe2f3]">
                    <span className="ml-auto h-4 w-0.5 animate-pulse bg-night" />
                  </div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-pink-ink px-3 py-1 text-xs font-semibold text-white">⌘ V</span>
              </div>
              <h3 className="text-2xl">{t("how.s1t")}</h3>
              <p className="mt-2 text-muted-light">{t("how.s1d")}</p>
            </li>
            {/* 2. Analyse locale */}
            <li className="pg-reveal relative overflow-hidden rounded-[2rem] bg-night p-6 text-white">
              <Step n={2} dark />
              <div aria-hidden="true" className="relative mb-6 grid h-32 place-items-center overflow-hidden rounded-2xl border border-line bg-deep">
                <div className="pg-grid absolute inset-0 opacity-70" />
                <span className="relative grid size-16 place-items-center rounded-2xl border border-blue/60 bg-panel shadow-[0_0_40px_-5px_rgba(108,140,255,0.7)]">
                  <Cpu className="size-8 text-blue" />
                </span>
                <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-pink/15 px-2 py-1 text-[0.7rem] font-semibold text-pink">
                  <WifiOff className="size-3.5" /> offline
                </span>
              </div>
              <h3 className="text-2xl">{t("how.s2t")}</h3>
              <p className="mt-2 text-muted-dark">{t("how.s2d")}</p>
            </li>
            {/* 3. Comprendre */}
            <li className="pg-reveal relative overflow-hidden rounded-[2rem] bg-mist p-6">
              <Step n={3} />
              <div aria-hidden="true" className="mb-6 h-32 space-y-2.5 rounded-2xl bg-white p-4 text-[0.8rem] text-night shadow-[0_20px_40px_-25px_rgba(11,15,42,0.5)]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-10 rounded-full bg-[#dfe2f3]" />
                  <mark className="pg-mark whitespace-nowrap"><span className="pg-num">1</span>1,99 €</mark>
                  <span className="h-2.5 flex-1 rounded-full bg-[#dfe2f3]" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-16 rounded-full bg-[#dfe2f3]" />
                  <mark className="pg-mark whitespace-nowrap [animation-delay:200ms]"><span className="pg-num">2</span>sous 24h</mark>
                </div>
                <div className="flex items-center gap-1.5">
                  <mark className="pg-mark pg-mark--link whitespace-nowrap [animation-delay:400ms]"><span className="pg-num">3</span>suivi[.]info/r</mark>
                  <span className="h-2.5 flex-1 rounded-full bg-[#dfe2f3]" />
                </div>
              </div>
              <h3 className="text-2xl">{t("how.s3t")}</h3>
              <p className="mt-2 text-muted-light">{t("how.s3d")}</p>
            </li>
          </ol>
        </div>
      </section>

      {/* ---------- Exemples (vraies analyses) ---------- */}
      <section className="relative isolate overflow-hidden">
        <div className="pg-glow absolute inset-0 -z-10 rotate-180 opacity-80" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="pg-label text-pink">{t("examples.kicker")}</p>
              <h2 className="mt-2 text-4xl sm:text-5xl">{t("examples.title")}</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted-dark">{t("examples.lead")}</p>
            </div>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {examples.map(({ id, text, result, numbers }) => {
              const Icon = CHANNEL_ICON[EXAMPLE_CHANNEL[id]];
              return (
                <li key={id} className="pg-reveal">
                  <Link
                    href={{ pathname: "/verifier", hash: `ex=${id}` }}
                    className="group flex h-full flex-col gap-5 rounded-[2rem] border border-line bg-panel/70 p-6 backdrop-blur transition hover:-translate-y-1 hover:border-pink/70 hover:shadow-[0_30px_80px_-40px_rgba(255,45,111,0.7)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="pg-label flex items-center gap-2 text-muted-dark">
                        <Icon aria-hidden="true" className="size-4 text-blue" /> {t(`examples.channel.${EXAMPLE_CHANNEL[id]}`)}
                      </span>
                      <span className="rounded-full bg-pink px-3 py-1 font-mono text-xs font-medium text-night">
                        {result.score}/100
                      </span>
                    </div>
                    <p className="font-display text-2xl font-bold">{t(`examples.${id}`)}</p>
                    <div className="rounded-2xl rounded-bl-md bg-deep p-4 text-[0.95rem] text-muted-dark">
                      <HighlightedText text={text} result={result} numbers={numbers} step={0} />
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3">
                      <span className="font-display font-bold text-pink">{tr(`level.${result.level}`)}</span>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                        {t("examples.open")} <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- Vie privée ---------- */}
      <section className="bg-blue text-night">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-28">
          <div>
            <p className="pg-label">{t("privacy.kicker")}</p>
            <h2 className="mt-2 text-4xl sm:text-5xl">{t("privacy.title")}</h2>
            <p className="mt-5 max-w-xl text-lg">{t("privacy.body")}</p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {[
                [Lock, t("privacy.p1")],
                [WifiOff, t("privacy.p2")],
                [ShieldCheck, t("privacy.p3")],
              ].map(([Icon, label]) => {
                const I = Icon as typeof Lock;
                return (
                  <li key={label as string} className="flex items-center gap-2 rounded-full bg-night px-4 py-2 text-sm font-semibold text-white">
                    <I aria-hidden="true" className="size-4 text-blue" /> {label as string}
                  </li>
                );
              })}
            </ul>
          </div>
          <PrivacyDiagram device={t("privacy.device")} engine={t("privacy.engine")} internet={t("privacy.internet")} zero={t("privacy.zero")} />
        </div>
      </section>

      {/* ---------- Apprendre ---------- */}
      <section className="bg-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <p className="pg-label text-blue">Apprendre à les repérer</p>
          <h2 className="mt-2 max-w-3xl text-4xl sm:text-5xl">Le meilleur antivirus, c'est toi. Entraîne-toi.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Link href="/jeu" className="group relative flex flex-col gap-3 overflow-hidden rounded-[1.75rem] bg-pink p-7 text-night transition hover:-translate-y-1">
              <Gamepad2 aria-hidden="true" className="size-9" />
              <span className="font-display text-2xl font-bold">Arnaque ou pas ?</span>
              <span className="font-medium">10 messages, une explication après chaque réponse. Défie ta famille.</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-bold">Jouer <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></span>
            </Link>
            <Link href="/arnaques" className="group flex flex-col gap-3 rounded-[1.75rem] border border-line bg-panel p-7 transition hover:-translate-y-1 hover:border-blue">
              <BookOpen aria-hidden="true" className="size-9 text-blue" />
              <span className="font-display text-2xl font-bold">24 fiches arnaques</span>
              <span className="text-muted-dark">Faux colis, faux conseiller, arnaque au proche… Comment ça marche et comment les déjouer.</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-bold text-blue">Explorer <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></span>
            </Link>
            <Link href="/reflexes" className="group flex flex-col gap-3 rounded-[1.75rem] bg-mist p-7 text-night transition hover:-translate-y-1">
              <ListChecks aria-hidden="true" className="size-9 text-pink-ink" />
              <span className="font-display text-2xl font-bold">Les 8 réflexes</span>
              <span className="text-muted-light">La fiche à imprimer et à coller près du téléphone de tes parents.</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 font-bold text-night underline decoration-pink-ink decoration-2 underline-offset-4">Voir la fiche <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Victime ---------- */}
      <section id="victime" className="scroll-mt-20 bg-pink text-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <p className="pg-label">{t("victim.kicker")}</p>
          <h2 className="mt-2 flex items-start gap-3 text-4xl sm:text-5xl">
            <LifeBuoy aria-hidden="true" className="mt-1 size-10 shrink-0" /> {t("victim.title")}
          </h2>
          <p className="mt-5 max-w-3xl text-lg font-medium">{t("victim.body")}</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            <li>
              <a href="https://www.17cyber.gouv.fr" rel="noopener" className="group flex h-full flex-col gap-3 rounded-[1.75rem] bg-night p-6 text-white transition hover:-translate-y-1">
                <span className="flex items-center justify-between font-display text-3xl font-bold">
                  {t("victim.t17")} <ExternalLink aria-hidden="true" className="size-5 text-pink" />
                </span>
                <span className="text-muted-dark">{t("victim.t17d")}</span>
              </a>
            </li>
            <li>
              <a href="tel:+33805805817" className="flex h-full flex-col gap-3 rounded-[1.75rem] bg-night p-6 text-white transition hover:-translate-y-1">
                <span className="font-display text-3xl font-bold tabular-nums">{t("victim.tInfo")}</span>
                <span className="text-muted-dark">{t("victim.tInfod")}</span>
              </a>
            </li>
            <li className="flex h-full flex-col gap-3 rounded-[1.75rem] bg-night p-6 text-white">
              <span className="font-display text-3xl font-bold tabular-nums">{t("victim.tSms")}</span>
              <span className="text-muted-dark">{t("victim.tSmsd")}</span>
            </li>
          </ul>
          <Link href="/urgence" className="mt-8 inline-flex min-h-14 items-center gap-2 rounded-full bg-night px-7 text-lg font-semibold text-white transition hover:-translate-y-0.5">
            Ouvrir le mode urgence <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

function Step({ n, dark = false }: { n: number; dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-8 -right-1 select-none font-display text-[9rem] font-bold leading-none tracking-[-0.06em] text-transparent"
      style={{ WebkitTextStroke: dark ? "1.5px #2a3270" : "1.5px #c9cde6" }}
    >
      {n}
    </span>
  );
}

/** Schéma : l'analyse reste dans l'appareil, la liaison vers Internet est coupée. */
function PrivacyDiagram({ device, engine, internet, zero }: { device: string; engine: string; internet: string; zero: string }) {
  return (
    <figure className="pg-reveal">
      <div className="relative rounded-[2rem] bg-night p-6 text-white shadow-[0_40px_100px_-40px_rgba(11,15,42,0.8)]">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 sm:gap-5">
          <div className="rounded-2xl border border-blue/60 bg-panel p-4">
            <p className="pg-label text-blue">{device}</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-deep p-3">
              <Cpu aria-hidden="true" className="size-5 shrink-0 text-blue" />
              <span className="font-display text-sm font-bold">{engine}</span>
            </div>
            <div className="mt-2 space-y-1.5" aria-hidden="true">
              <div className="h-2 w-full rounded-full bg-line" />
              <div className="h-2 w-2/3 rounded-full bg-pink" />
              <div className="h-2 w-5/6 rounded-full bg-line" />
            </div>
          </div>
          <div className="relative flex w-12 items-center sm:w-20" aria-hidden="true">
            <div className="h-0 w-full border-t-2 border-dashed border-line" />
            <span className="absolute left-1/2 top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-pink text-lg font-bold leading-none text-night">✕</span>
          </div>
          <div className="grid place-items-center gap-2 rounded-2xl border border-dashed border-line p-4 text-muted-dark opacity-80">
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.4 4.3 4.3 0 0 0 7 18Z" />
            </svg>
            <span className="pg-label">{internet}</span>
          </div>
        </div>
        <figcaption className="mt-6 flex items-start gap-3 border-t border-line pt-5">
          <span className="font-mono text-4xl font-medium leading-none text-pink">0</span>
          <span className="text-sm text-muted-dark">{zero}</span>
        </figcaption>
      </div>
    </figure>
  );
}
