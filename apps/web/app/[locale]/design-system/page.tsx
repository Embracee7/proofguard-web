import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { colors, contrast, usedPairs } from "@proofguard/shared";
import { Gauge } from "@/components/Gauge";
import { LogoMark } from "@/components/Logo";

export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

/** Page interne : référence des composants et des contrastes vérifiés. */
export default async function DesignSystem({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
      <h1 className="text-4xl">Design system</h1>
      <section>
        <h2 className="mb-4 text-2xl">Couleurs</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Object.entries(colors).map(([name, hex]) => (
            <li key={name} className="overflow-hidden rounded-2xl border border-line">
              <div className="h-16" style={{ background: hex }} />
              <p className="bg-panel p-2 text-sm"><b>{name}</b><br /><code>{hex}</code></p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Contrastes utilisés (WCAG 2.2 AA)</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {usedPairs.map((p) => (
            <li key={p.use} className="flex items-center justify-between gap-3 rounded-xl p-3" style={{ background: colors[p.bg], color: colors[p.fg] }}>
              <span>{p.use}</span>
              <code>{contrast(colors[p.fg], colors[p.bg]).toFixed(2)} : 1</code>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted-dark">Interdit : texte rose sur gris clair (contraste insuffisant), texte blanc sur rose vif (utiliser pink-ink).</p>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Typographie</h2>
        <p className="font-display text-5xl font-bold">Space Grotesk 700</p>
        <p className="mt-2 text-lg">Inter — texte courant, lisible, auto-hébergée.</p>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Jauges</h2>
        <div className="flex flex-wrap gap-6">
          <Gauge score={6} level="none" label="6" />
          <Gauge score={24} level="check" label="24" />
          <Gauge score={47} level="caution" label="47" />
          <Gauge score={88} level="scam" label="88" />
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-2xl">Surlignages et boutons</h2>
        <p className="text-lg">Votre colis est <mark className="pg-mark">bloqué</mark>, réglez <mark className="pg-mark">1,99 €</mark> sur <mark className="pg-mark pg-mark--link">laposte-suivi[.]info</mark>.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="min-h-12 rounded-full bg-pink-ink px-6 font-semibold text-white">Action principale</button>
          <button type="button" className="min-h-12 rounded-full border border-line px-6 font-semibold">Action secondaire</button>
          <span className="inline-flex items-center gap-2"><LogoMark size={40} /> Logo</span>
        </div>
      </section>
    </div>
  );
}
