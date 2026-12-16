import { getTranslations } from "next-intl/server";
import { Gauge } from "./Gauge";

/**
 * Signature visuelle : le téléphone avec le SMS surligné et les étiquettes explicatives.
 * Le découpage du SMS en passages est fait sur les phrases de la traduction.
 */
export async function PhoneHero() {
  const t = await getTranslations("home.phone");
  const sms = t("sms");
  // Trois passages surlignés : le montant, l'échéance, le lien.
  const parts = sms.split(/(1,99 €|£1\.99 fee|1,99 € de frais|sous 24h|within 24 hours|[a-z-]+\.info\/r)/);
  const tagFor = (p: string) =>
    /1[,.]99/.test(p) ? "fee" : /24/.test(p) ? "urgency" : /\.info/.test(p) ? "link" : null;
  return (
    <figure className="relative mx-auto w-full max-w-[340px]" aria-label={t("alt")}>
      <div className="rounded-[2.6rem] border border-line bg-panel p-3 shadow-[0_30px_80px_-30px_rgba(108,140,255,0.45)]">
        <div className="rounded-[2rem] bg-night px-4 pb-6 pt-5">
          <div className="mx-auto mb-5 h-1.5 w-20 rounded-full bg-line" aria-hidden="true" />
          <p className="text-center text-xs text-muted-dark">{t("time")}</p>
          <p className="mb-3 text-center text-sm font-semibold">{t("sender")}</p>
          <p className="rounded-2xl rounded-bl-md bg-panel p-3.5 text-[0.95rem] leading-relaxed">
            {parts.map((p, i) => {
              const tag = tagFor(p);
              if (!tag) return <span key={i}>{p}</span>;
              return (
                <mark key={i} className={`pg-mark ${tag === "link" ? "pg-mark--link" : ""}`} style={{ animationDelay: `${300 + i * 250}ms` }}>
                  {p}
                </mark>
              );
            })}
          </p>
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-pink/40 bg-pink/10 p-3">
            <Gauge score={88} size={56} level="scam" />
            <p className="font-display text-sm font-bold text-pink">{t("score")}</p>
          </div>
        </div>
      </div>
      <ul className="pointer-events-none" aria-hidden="true">
        <li className="absolute -left-4 top-[42%] animate-rise rounded-full bg-pink px-3 py-1 text-xs font-bold text-night shadow-lg sm:-left-16 [animation-delay:900ms]">{t("tagFee")}</li>
        <li className="absolute -right-3 top-[52%] animate-rise rounded-full bg-pink px-3 py-1 text-xs font-bold text-night shadow-lg sm:-right-14 [animation-delay:1150ms]">{t("tagUrgency")}</li>
        <li className="absolute -left-2 top-[63%] animate-rise rounded-full bg-blue px-3 py-1 text-xs font-bold text-night shadow-lg sm:-left-12 [animation-delay:1400ms]">{t("tagLink")}</li>
      </ul>
    </figure>
  );
}
