"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, FileText, Printer, RotateCcw, Timer } from "lucide-react";

type Given = "carte" | "code" | "identifiants" | "virement" | "papiers" | "distance" | "coursier" | "cadeau" | "clic";

const GIVEN: { id: Given; label: string }[] = [
  { id: "carte", label: "J'ai donné mon numéro de carte bancaire" },
  { id: "code", label: "J'ai donné un code reçu par SMS, ou validé une opération dans mon appli" },
  { id: "identifiants", label: "J'ai donné un identifiant ou un mot de passe" },
  { id: "virement", label: "J'ai fait un virement" },
  { id: "papiers", label: "J'ai envoyé une pièce d'identité, un selfie ou un justificatif" },
  { id: "distance", label: "J'ai laissé quelqu'un prendre le contrôle de mon ordinateur ou téléphone" },
  { id: "coursier", label: "J'ai remis ma carte, de l'argent ou des objets à quelqu'un" },
  { id: "cadeau", label: "J'ai payé en cartes cadeaux, recharges (PCS, Transcash…) ou crypto" },
  { id: "clic", label: "J'ai seulement cliqué ou répondu, sans rien donner" },
];

type Action = { id: string; when: "now" | "today" | "week"; title: string; detail: string; for: Given[] | "all" };

const ACTIONS: Action[] = [
  { id: "opposition", when: "now", title: "Fais opposition sur ta carte", detail: "Appelle le numéro d'opposition de ta banque (dans ton appli ou au dos de ta carte), ou bloque la carte dans ton appli. Serveur interbancaire d'opposition : 0 892 705 705 (service payant).", for: ["carte", "code", "coursier", "distance"] },
  { id: "banque", when: "now", title: "Appelle ta banque", detail: "Signale la fraude, demande de bloquer les virements en cours et l'accès à distance. Appelle toi-même le numéro officiel, jamais un numéro reçu par message.", for: ["carte", "code", "virement", "identifiants", "distance", "coursier"] },
  { id: "rappel-virement", when: "now", title: "Demande le rappel du virement", detail: "Plus tu fais vite, plus la banque a de chances de bloquer ou récupérer les fonds. Demande un « rappel de fonds » (recall).", for: ["virement"] },
  { id: "debrancher", when: "now", title: "Coupe internet sur l'appareil", detail: "Mode avion ou débranche le câble. Désinstalle le logiciel de contrôle à distance (AnyDesk, TeamViewer…). Fais ensuite vérifier l'appareil.", for: ["distance"] },
  { id: "mdp", when: "now", title: "Change tes mots de passe", detail: "Commence par ta boîte mail, puis la banque et le compte concerné. Un mot de passe différent pour chaque site. Active la double authentification.", for: ["identifiants", "distance", "code"] },
  { id: "cadeau", when: "now", title: "Contacte l'émetteur des cartes ou de la crypto", detail: "Garde les tickets et les codes. Appelle le service client de la marque de la carte (PCS, Transcash, Neosurf…) ou de la plateforme crypto pour tenter de bloquer les codes non utilisés.", for: ["cadeau"] },
  { id: "preuves", when: "today", title: "Garde toutes les preuves", detail: "Ne supprime rien : captures d'écran des messages, numéros, liens, relevés bancaires, tickets. Remplis le dossier de preuves plus bas.", for: "all" },
  { id: "17cyber", when: "today", title: "Fais-toi aider par 17Cyber", detail: "Le service officiel d'assistance aux victimes de cybermalveillance : 17cyber.gouv.fr. Il t'oriente selon ta situation, y compris pour porter plainte.", for: "all" },
  { id: "plainte", when: "today", title: "Porte plainte", detail: "Au commissariat, à la gendarmerie, ou en ligne quand c'est possible (17cyber.gouv.fr t'indique la marche à suivre). Apporte ton dossier de preuves. Ta banque peut te demander le récépissé.", for: ["carte", "code", "virement", "coursier", "cadeau", "papiers", "distance"] },
  { id: "contester", when: "week", title: "Conteste les opérations auprès de ta banque", detail: "Par écrit (modèle de courrier plus bas). Pour un paiement que tu n'as pas autorisé, la loi prévoit en principe un remboursement rapide ; tu as jusqu'à 13 mois pour contester.", for: ["carte", "code", "coursier", "distance"] },
  { id: "identite", when: "week", title: "Surveille l'usage de tes papiers", detail: "Déclare l'usurpation possible lors de ta plainte. Méfie-toi des crédits ou abonnements ouverts à ton nom. Garde une copie de ta plainte.", for: ["papiers"] },
  { id: "info-escroqueries", when: "week", title: "Parle-en à Info Escroqueries", detail: "Service gratuit d'information du ministère de l'Intérieur : 0 805 805 817.", for: "all" },
  { id: "33700", when: "week", title: "Signale le message", detail: "SMS : transfère-le au 33700. Mail : signal-spam.fr. Site ou contenu illicite : internet-signalement.gouv.fr (Pharos).", for: "all" },
  { id: "proches", when: "week", title: "Préviens tes proches", detail: "Les escrocs recontactent souvent les victimes (fausse récupération de fonds). Personne ne peut garantir de récupérer ton argent contre des frais.", for: "all" },
];

const WHEN = { now: "Tout de suite", today: "Aujourd'hui", week: "Cette semaine" } as const;

type Dossier = { date: string; canal: string; recit: string; montant: string; contacts: string; banque: string; nom: string };
const EMPTY: Dossier = { date: "", canal: "", recit: "", montant: "", contacts: "", banque: "", nom: "" };
const KEY = "pg-urgence-v1";

function letters(d: Dossier) {
  const nom = d.nom || "[Ton nom et adresse]";
  const banque = d.banque || "[Nom et adresse de ta banque]";
  const date = d.date || "[date]";
  const montant = d.montant || "[montant]";
  return {
    banque: `${nom}\n\n${banque}\n\nObjet : contestation d'opérations non autorisées — demande de remboursement\nLettre recommandée avec accusé de réception\n\nMadame, Monsieur,\n\nJe conteste les opérations suivantes, que je n'ai pas autorisées, débitées sur mon compte n° [numéro de compte] le ${date} pour un montant total de ${montant} :\n- [date — libellé — montant]\n\nJ'ai été victime d'une escroquerie. J'ai fait opposition le [date] et déposé plainte le [date] (récépissé joint).\n\nConformément aux articles L133-18 et suivants du Code monétaire et financier, je vous demande le remboursement de ces opérations.\n\nJe vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.\n\n[Signature]\nPièces jointes : récépissé de plainte, dossier de preuves, relevés`,
    plainte: `${nom}\n\nMonsieur le Procureur de la République\nTribunal judiciaire de [ville]\n\nObjet : plainte pour escroquerie\nLettre recommandée avec accusé de réception\n\nMonsieur le Procureur,\n\nJe souhaite porter plainte pour escroquerie. Les faits se sont déroulés le ${date}${d.canal ? ` (${d.canal})` : ""} :\n\n${d.recit || "[Raconte ce qui s'est passé, dans l'ordre]"}\n\nPréjudice : ${montant}.\nÉléments d'identification (numéros, sites, comptes) : ${d.contacts || "[à compléter]"}.\n\nJe joins mon dossier de preuves et me tiens à votre disposition.\n\nJe vous prie d'agréer, Monsieur le Procureur, l'expression de ma considération distinguée.\n\n[Signature]`,
  };
}

export function Emergency() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [given, setGiven] = useState<Given[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [d, setD] = useState<Dossier>(EMPTY);
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s) { setGiven(s.given ?? []); setDone(s.done ?? []); setD({ ...EMPTY, ...s.d }); setStart(s.start ?? null); if (s.given?.length) setStep(1); }
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ given, done, d, start }));
  }, [given, done, d, start]);
  useEffect(() => {
    if (!start) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [start]);

  const actions = useMemo(() => ACTIONS.filter((a) => a.for === "all" || a.for.some((g) => given.includes(g))), [given]);
  const L = letters(d);
  const elapsed = start ? Math.floor((now - start) / 1000) : 0;
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const copy = async (k: string, txt: string) => { await navigator.clipboard.writeText(txt); setCopied(k); setTimeout(() => setCopied(null), 1800); };
  const reset = () => { if (confirm("Effacer toutes les informations saisies sur cet appareil ?")) { localStorage.removeItem(KEY); setGiven([]); setDone([]); setD(EMPTY); setStart(null); setStep(0); } };
  const field = "w-full rounded-xl border border-line bg-night px-4 py-3 text-white placeholder:text-muted-dark/60 focus:border-blue";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <ol className="mb-10 flex gap-2 print:hidden" aria-label="Étapes">
        {["Ce qui s'est passé", "Mes actions", "Mon dossier"].map((l, i) => (
          <li key={l} className="flex-1">
            <button type="button" disabled={i > 0 && given.length === 0} onClick={() => setStep(i as 0 | 1 | 2)} className={`w-full rounded-full px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${step === i ? "bg-pink text-night" : "bg-panel text-muted-dark hover:text-white"}`} aria-current={step === i ? "step" : undefined}>
              {i + 1}. {l}
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="space-y-6 print:hidden">
          <div>
            <h2 className="text-3xl">Respire. On va le faire ensemble.</h2>
            <p className="mt-2 text-muted-dark">Coche tout ce qui correspond. Rien n'est envoyé : tout reste sur ton appareil.</p>
          </div>
          <ul className="grid gap-3">
            {GIVEN.map((g) => {
              const on = given.includes(g.id);
              return (
                <li key={g.id}>
                  <button type="button" aria-pressed={on} onClick={() => setGiven(toggle(given, g.id))} className={`flex min-h-14 w-full items-center gap-4 rounded-2xl border p-4 text-left font-semibold transition ${on ? "border-pink bg-pink/10" : "border-line bg-panel/60 hover:border-blue"}`}>
                    <span className={`grid size-7 shrink-0 place-items-center rounded-lg border-2 ${on ? "border-pink bg-pink text-night" : "border-line"}`}>{on && <Check className="size-4" aria-hidden="true" />}</span>
                    {g.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" disabled={!given.length} onClick={() => { setStep(1); if (!start) setStart(Date.now()); }} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-pink-ink px-7 text-lg font-semibold text-white transition hover:brightness-110 disabled:opacity-40">
            Voir quoi faire maintenant <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-8 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-panel p-5">
            <p className="flex items-center gap-2 font-semibold"><Timer aria-hidden="true" className="size-5 text-pink" /> Depuis que tu as commencé : <span className="font-mono tabular-nums">{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span></p>
            <p className="font-semibold">{done.filter((x) => actions.some((a) => a.id === x)).length} / {actions.length} faites</p>
          </div>
          {(["now", "today", "week"] as const).map((w) => {
            const list = actions.filter((a) => a.when === w);
            if (!list.length) return null;
            return (
              <div key={w}>
                <h2 className={`pg-label mb-3 ${w === "now" ? "text-pink" : "text-blue"}`}>{WHEN[w]}</h2>
                <ul className="space-y-3">
                  {list.map((a) => {
                    const on = done.includes(a.id);
                    return (
                      <li key={a.id}>
                        <button type="button" aria-pressed={on} onClick={() => setDone(toggle(done, a.id))} className={`flex w-full gap-4 rounded-2xl border p-5 text-left transition ${on ? "border-blue/40 bg-blue/5 opacity-70" : w === "now" ? "border-pink/60 bg-panel" : "border-line bg-panel/60"} hover:border-blue`}>
                          <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2 ${on ? "border-blue bg-blue text-night" : "border-line"}`}>{on && <Check className="size-4" aria-hidden="true" />}</span>
                          <span>
                            <span className={`block font-display text-lg font-bold ${on ? "line-through" : ""}`}>{a.title}</span>
                            <span className="mt-1 block text-muted-dark">{a.detail}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep(0)} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark hover:text-white"><ArrowLeft aria-hidden="true" className="size-4" /> Modifier</button>
            <button type="button" onClick={() => setStep(2)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white hover:brightness-110">Préparer mon dossier de preuves <ArrowRight aria-hidden="true" className="size-4" /></button>
          </div>
          <p className="text-sm text-muted-dark">Ces conseils sont généraux et ne remplacent pas l'avis d'un professionnel. Une association d'aide aux victimes peut t'accompagner gratuitement (France Victimes : 116 006).</p>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-10">
          <div className="space-y-5 print:hidden">
            <h2 className="text-3xl">Mon dossier de preuves</h2>
            <p className="text-muted-dark">Remplis ce que tu peux, puis imprime-le ou enregistre-le en PDF. Joins-le à ta plainte et à ta contestation bancaire.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1"><span className="text-sm font-semibold">Date et heure des faits</span><input type="datetime-local" className={field} value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Par où ? (SMS, appel, mail, site…)</span><input className={field} value={d.canal} onChange={(e) => setD({ ...d, canal: e.target.value })} /></label>
              <label className="space-y-1 sm:col-span-2"><span className="text-sm font-semibold">Ce qui s'est passé, dans l'ordre</span><textarea rows={6} className={field} value={d.recit} onChange={(e) => setD({ ...d, recit: e.target.value })} placeholder="Ex. : le 12 à 14 h, appel d'un faux conseiller qui affichait le numéro de ma banque…" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Montant perdu</span><input className={field} value={d.montant} onChange={(e) => setD({ ...d, montant: e.target.value })} placeholder="Ex. : 1 250 €" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Numéros, liens, IBAN de l'escroc</span><input className={field} value={d.contacts} onChange={(e) => setD({ ...d, contacts: e.target.value })} /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Ton nom et adresse (pour les courriers)</span><input className={field} value={d.nom} onChange={(e) => setD({ ...d, nom: e.target.value })} /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Ta banque</span><input className={field} value={d.banque} onChange={(e) => setD({ ...d, banque: e.target.value })} /></label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white hover:brightness-110"><Printer aria-hidden="true" className="size-5" /> Imprimer / enregistrer en PDF</button>
              <button type="button" onClick={reset} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold text-muted-dark hover:text-white"><RotateCcw aria-hidden="true" className="size-4" /> Tout effacer</button>
            </div>
          </div>

          <div className="space-y-4 print:hidden">
            <h2 className="flex items-center gap-2 text-2xl"><FileText aria-hidden="true" className="size-6 text-blue" /> Modèles de courriers</h2>
            {([["banque", "Contestation auprès de ma banque"], ["plainte", "Plainte au procureur"]] as const).map(([k, title]) => (
              <details key={k} className="rounded-2xl border border-line bg-panel/60 p-5">
                <summary className="cursor-pointer font-display text-lg font-bold">{title}</summary>
                <pre className="mt-4 whitespace-pre-wrap rounded-xl bg-night p-4 font-sans text-sm text-muted-dark">{L[k]}</pre>
                <button type="button" onClick={() => copy(k, L[k])} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-blue"><Copy aria-hidden="true" className="size-4" /> {copied === k ? "Copié !" : "Copier le texte"}</button>
              </details>
            ))}
            <p className="text-sm text-muted-dark">Modèles indicatifs à adapter. Fais-les relire par un professionnel ou une association d'aide aux victimes si tu as un doute.</p>
          </div>

          {/* Version imprimable */}
          <article className="hidden space-y-4 text-black print:block">
            <h1 className="text-2xl">Dossier de preuves — escroquerie</h1>
            <p>Établi le {new Date().toLocaleString("fr-FR")}</p>
            <p><b>Date des faits :</b> {d.date ? new Date(d.date).toLocaleString("fr-FR") : "—"}</p>
            <p><b>Canal :</b> {d.canal || "—"}</p>
            <p><b>Montant :</b> {d.montant || "—"}</p>
            <p><b>Numéros, liens, IBAN :</b> {d.contacts || "—"}</p>
            <p><b>Ce que j'ai donné ou fait :</b> {GIVEN.filter((g) => given.includes(g.id)).map((g) => g.label).join(" ; ") || "—"}</p>
            <h2 className="text-lg">Récit</h2>
            <p className="whitespace-pre-wrap">{d.recit || "—"}</p>
            <h2 className="text-lg">Actions déjà faites</h2>
            <ul>{ACTIONS.filter((a) => done.includes(a.id)).map((a) => <li key={a.id}>☑ {a.title}</li>)}</ul>
            <p className="text-sm">Joindre : captures d'écran des messages, relevés bancaires, récépissé de plainte.</p>
          </article>
        </section>
      )}
    </div>
  );
}
