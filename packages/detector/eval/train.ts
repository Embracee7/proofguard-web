/**
 * Entraîne la couche statistique sur le corpus de développement (scam/ + legit/), jamais sur holdout/ ni wild/.
 *   pnpm --filter @proofguard/detector exec tsx eval/train.ts
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadBundledRules } from "@proofguard/rules";
import { foldText } from "../src/normalize";
import { features } from "../src/ml";

const here = dirname(fileURLToPath(import.meta.url));
const corpus = join(here, "../corpus");
const DIM = 1 << 15;
const bundle = loadBundledRules();
const items = ["scam", "legit"].flatMap((d) =>
  readdirSync(join(corpus, d)).filter((f) => f.endsWith(".jsonl")).flatMap((f) =>
    readFileSync(join(corpus, d, f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as { label: string; text: string }),
  ),
);
const data = items.map((i) => {
  const f = features(foldText(i.text, bundle.confusables).folded, DIM);
  return { f, y: i.label === "scam" ? 1 : 0, norm: Math.sqrt(Math.max(1, f.length / 12)) };
});

// Descente de gradient stochastique, régularisation L2, graine fixe pour un résultat reproductible.
const w = new Float64Array(DIM);
let b = 0;
let seed = 42;
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const lambda = 1e-4;
for (let epoch = 0; epoch < 40; epoch++) {
  const lr = 0.3 / (1 + epoch * 0.1);
  const order = data.map((_, i) => i).sort(() => rand() - 0.5);
  for (const k of order) {
    const { f, y, norm } = data[k]!;
    let z = 0;
    for (const i of f) z += w[i]!;
    z = b + z / norm;
    const g = 1 / (1 + Math.exp(-z)) - y;
    for (const i of f) w[i] = w[i]! - lr * (g / norm + lambda * w[i]!);
    b -= lr * g * 0.1;
  }
}
const weights: Record<string, number> = {};
for (let i = 0; i < DIM; i++) if (Math.abs(w[i]!) >= 0.04) weights[i] = Math.round(w[i]! * 1000) / 1000;
writeFileSync(join(here, "../../rules/data/v1/model.json"), JSON.stringify({ dim: DIM, bias: Math.round(b * 1000) / 1000, weights }) + "\n");
console.log(`Modèle : ${Object.keys(weights).length} poids, biais ${b.toFixed(3)}, ${data.length} exemples`);
