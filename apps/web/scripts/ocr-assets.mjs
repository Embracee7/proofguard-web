// Copie les fichiers de l'OCR (tesseract.js) dans public/ocr : tout est servi par notre domaine, aucun CDN.
import { createRequire } from "node:module";
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
const require = createRequire(import.meta.url);
const out = new URL("../public/ocr/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const tjs = dirname(require.resolve("tesseract.js/package.json"));
cpSync(join(tjs, "dist/worker.min.js"), join(out, "worker.min.js"));
const core = dirname(createRequire(join(tjs, "package.json")).resolve("tesseract.js-core/package.json"));
for (const f of readdirSync(core)) if (/lstm\.wasm\.js$/.test(f)) cpSync(join(core, f), join(out, f));
for (const l of ["fra", "eng"]) {
  const d = dirname(require.resolve(`@tesseract.js-data/${l}/package.json`));
  cpSync(join(d, "4.0.0_best_int", `${l}.traineddata.gz`), join(out, `${l}.traineddata.gz`));
}
console.log("OCR assets →", out);
