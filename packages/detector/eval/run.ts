/**
 * Évaluation du moteur sur le corpus.
 *   pnpm detector:eval                 jeu de développement (scam/ + legit/)
 *   pnpm detector:eval --set holdout   jeu de contrôle (jamais utilisé pour régler les règles)
 *   pnpm detector:eval --ci            échoue si les objectifs ne sont pas atteints
 *   pnpm detector:eval --show fn|fp    affiche les erreurs (refusé sur le jeu de contrôle)
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDefaultDetector } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const corpusDir = join(here, "../corpus");
const args = process.argv.slice(2);
const set = args.includes("--set") ? args[args.indexOf("--set") + 1] : "dev";
const show = args.includes("--show") ? args[args.indexOf("--show") + 1] : null;
const ci = args.includes("--ci");

export const TARGETS = { recall: 0.92, falsePositiveRate: 0.04, threshold: 35 };

interface Item {
  id: string;
  lang: "fr" | "en";
  label: "scam" | "legit";
  type: string | null;
  channel: string;
  text: string;
}

function load(dirs: string[]): Item[] {
  return dirs.flatMap((d) =>
    readdirSync(join(corpusDir, d))
      .filter((f) => f.endsWith(".jsonl"))
      .flatMap((f) =>
        readFileSync(join(corpusDir, d, f), "utf8")
          .split("\n")
          .filter((l) => l.trim())
          .map((l) => JSON.parse(l) as Item),
      ),
  );
}

if (set === "holdout" && show) {
  console.error("Afficher les erreurs du jeu de contrôle est désactivé : il ne doit pas servir à régler les règles.");
  process.exit(2);
}

const only = args.includes("--file") ? args[args.indexOf("--file") + 1] : null;
const items = load(set === "holdout" ? ["holdout"] : set === "wild" ? ["wild"] : ["scam", "legit"]).filter((i) => !only || i.id.startsWith(only));
const detector = getDefaultDetector();
const levels = ["none", "check", "caution", "scam"] as const;
const confusion: Record<string, Record<string, number>> = { scam: {}, legit: {} };
const byGroup = new Map<string, { n: number; hit: number }>();
let tp = 0, fn = 0, fp = 0, tn = 0, typeOk = 0, typeN = 0, maxMs = 0;
const misses: { item: Item; score: number; type: string | null; signals: string[] }[] = [];

for (const item of items) {
  const r = detector.analyze(item.text, { locale: item.lang, kind: "text" });
  maxMs = Math.max(maxMs, r.durationMs);
  confusion[item.label]![r.level] = (confusion[item.label]![r.level] ?? 0) + 1;
  const flagged = r.score >= TARGETS.threshold;
  const key = item.label === "scam" ? `scam:${item.lang}:${item.type}` : `legit:${item.lang}`;
  const g = byGroup.get(key) ?? { n: 0, hit: 0 };
  g.n++;
  if (flagged) g.hit++;
  byGroup.set(key, g);
  if (item.label === "scam") {
    if (flagged) tp++;
    else {
      fn++;
      if (show === "fn") misses.push({ item, score: r.score, type: r.scamType, signals: r.signals.map((s) => `${s.id}:${s.weight}`) });
    }
    if (item.type) {
      typeN++;
      if (r.scamType === item.type) typeOk++;
    }
  } else if (flagged) {
    fp++;
    if (show === "fp") misses.push({ item, score: r.score, type: r.scamType, signals: r.signals.map((s) => `${s.id}:${s.weight}`) });
  } else tn++;
}

const recall = tp / Math.max(1, tp + fn);
const fpr = fp / Math.max(1, fp + tn);
const precision = tp / Math.max(1, tp + fp);
const report = {
  set,
  date: new Date().toISOString(),
  rulesVersion: detector.version,
  counts: { scam: tp + fn, legit: fp + tn },
  threshold: TARGETS.threshold,
  recall,
  precision,
  falsePositiveRate: fpr,
  scamTypeAccuracy: typeOk / Math.max(1, typeN),
  maxAnalysisMs: maxMs,
  confusion,
  groups: Object.fromEntries([...byGroup].sort().map(([k, v]) => [k, { ...v, rate: +(v.hit / v.n).toFixed(3) }])),
};

const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
console.log(`\nJeu « ${set} » — ${report.counts.scam} arnaques, ${report.counts.legit} légitimes (seuil ${TARGETS.threshold})`);
console.log(`Rappel           ${pct(recall)}   (objectif ≥ ${pct(TARGETS.recall)})`);
console.log(`Faux positifs    ${pct(fpr)}   (objectif ≤ ${pct(TARGETS.falsePositiveRate)})`);
console.log(`Précision        ${pct(precision)}`);
console.log(`Type reconnu     ${pct(report.scamTypeAccuracy)}`);
console.log(`Analyse la + lente ${maxMs.toFixed(1)} ms`);
console.log("\nMatrice (lignes = vérité, colonnes = niveau)");
console.log(["", ...levels].map((s) => s.padEnd(9)).join(""));
for (const label of ["scam", "legit"]) console.log([label, ...levels.map((l) => String(confusion[label]![l] ?? 0))].map((s) => s.padEnd(9)).join(""));
const weak = Object.entries(report.groups).filter(([k, v]) => (k.startsWith("scam") ? v.rate < 0.8 : v.rate > 0.05));
if (weak.length) {
  console.log("\nGroupes faibles :");
  for (const [k, v] of weak) console.log(`  ${k.padEnd(40)} ${v.hit}/${v.n}`);
}
for (const m of misses) console.log(`\n[${m.item.id}] score ${m.score} type ${m.type} ${m.signals.join(" ")}\n  ${m.item.text.slice(0, 300).replace(/\n/g, " ")}`);

mkdirSync(join(here, "reports"), { recursive: true });
writeFileSync(join(here, "reports", `${set}.json`), JSON.stringify(report, null, 2));

// Jeu de contrôle : plancher de non-régression (mesure honnête du 2026-12-16), relevé à chaque progrès réel.
const HOLDOUT_FLOOR = { recall: 0.75, falsePositiveRate: 0.04 };
const gate = set === "holdout" ? HOLDOUT_FLOOR : TARGETS;
if (ci && (recall < gate.recall || fpr > gate.falsePositiveRate)) {
  console.error("\nÉchec : objectifs de qualité non atteints.");
  process.exit(1);
}
