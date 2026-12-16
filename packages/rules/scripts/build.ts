/**
 * Valide les données de règles, produit le paquet `rules-v{major}.json` et un manifeste
 * contenant son empreinte SHA-256. Copie le tout dans apps/web/public/rules/ pour le hors-ligne.
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadBundledRules, RulesBundleSchema, validateBundle } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const bundle = RulesBundleSchema.parse(loadBundledRules());
const errors = validateBundle(bundle);
if (errors.length) {
  console.error("Règles invalides :\n- " + errors.join("\n- "));
  process.exit(1);
}

const major = bundle.version.split(".")[0];
const fileName = `rules-v${major}.json`;
const json = JSON.stringify(bundle);
const sha256 = createHash("sha256").update(json).digest("hex");
const manifest = { version: bundle.version, file: fileName, sha256, bytes: Buffer.byteLength(json) };

const targets = [join(here, "../dist"), join(here, "../../../apps/web/public/rules")];
for (const dir of targets) {
  if (!existsSync(dirname(dir))) continue;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, fileName), json);
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
}
console.log(`Règles ${bundle.version} : ${bundle.rules.length} règles, ${bundle.families.length} familles, sha256 ${sha256.slice(0, 12)}…`);
