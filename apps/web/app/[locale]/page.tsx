import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, ClipboardPaste, Cpu, Lightbulb, Lock, ShieldCheck, WifiOff, LifeBuoy } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PhoneHero } from "@/components/PhoneHero";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const steps = [
    { Icon: ClipboardPaste, title: t("how.s1t"), body: t("how.s1d") },
    { Icon: Cpu, title: t("how.s2t"), body: t("how.s2d") },
    { Icon: Lightbulb, title: t("how.s3t"), body: t("how.s3d") },
  ];
  const examples = ["colis", "banque", "proche", "amende"] as const;
  const btn = "inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-lg font-semibold";

  return (
    <>
      {/* Hero : nuit */}
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm font-semibold text-blue">
              <ShieldCheck aria-hidden="true" className="size-4" /> {t("eyebrow")}
            </p>
            <h1 className="text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">{t("title")}</h1>
            <p className="max-w-xl text-lg text-muted-dark sm:text-xl">{t("lead")}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/verifier" className={`${btn} bg-pink-ink text-white hover:brightness-110`}>
                {t("cta")} <ArrowRight aria-hidden="true" className="size-5" />
              </Link>
              <Link href="/verifier/lien" className={`${btn} border border-line text-white hover:border-blue`}>
                {t("ctaLink")}
              </Link>
              <Link href="/verifier/numero" className={`${btn} border border-line text-white hover:border-blue`}>
                {t("ctaNumber")}
              </Link>
            </div>
          </div>
          <PhoneHero />
        </div>
      </section>

      {/* Comment ça marche : blanc */}
      <section className="bg-white text-night">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="mb-10 text-3xl sm:text-4xl">{t("how.title")}</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            {steps.map(({ Icon, title, body }, i) => (
              <li key={title} className="rounded-3xl bg-mist p-6">
                <span className="mb-4 inline-grid size-12 place-items-center rounded-2xl bg-night text-white">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="text-xl">
                  <span className="text-pink-ink">{i + 1}.</span> {title}
                </h3>
                <p className="mt-2 text-muted-light">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Vie privée : bleu */}
      <section className="bg-blue text-night">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl">{t("privacy.title")}</h2>
            <p className="mt-4 max-w-2xl text-lg">{t("privacy.body")}</p>
          </div>
          <ul className="space-y-3 text-lg font-semibold">
            <li className="flex items-center gap-3"><Lock aria-hidden="true" className="size-6" />{t("privacy.p1")}</li>
            <li className="flex items-center gap-3"><WifiOff aria-hidden="true" className="size-6" />{t("privacy.p2")}</li>
            <li className="flex items-center gap-3"><ShieldCheck aria-hidden="true" className="size-6" />{t("privacy.p3")}</li>
          </ul>
        </div>
      </section>

      {/* Exemples : nuit */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl sm:text-4xl">{t("examples.title")}</h2>
          <p className="mt-3 max-w-2xl text-muted-dark">{t("examples.lead")}</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {examples.map((ex) => (
              <li key={ex}>
                <Link
                  href={{ pathname: "/verifier", hash: `ex=${ex}` }}
                  className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-line bg-panel p-5 hover:border-pink"
                >
                  <span className="font-display text-lg font-bold">{t(`examples.${ex}`)}</span>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-pink">
                    {t("examples.open")} <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Victime : rose */}
      <section id="victime" className="scroll-mt-4 bg-pink text-night">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="flex items-center gap-3 text-3xl sm:text-4xl">
            <LifeBuoy aria-hidden="true" className="size-9 shrink-0" /> {t("victim.title")}
          </h2>
          <p className="mt-4 max-w-3xl text-lg">{t("victim.body")}</p>
          <ul className="mt-6 space-y-3 text-lg font-semibold">
            <li>
              <a href="https://www.17cyber.gouv.fr" rel="noopener" className="underline decoration-2 underline-offset-4">{t("victim.c17")}</a>
            </li>
            <li>{t("victim.info")}</li>
            <li>{t("victim.sms")}</li>
          </ul>
        </div>
      </section>
    </>
  );
}
