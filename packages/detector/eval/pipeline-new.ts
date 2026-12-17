/// <reference lib="dom" />
// Nouvelle chaîne OCR pour eval/screens.ts : même préparation que apps/web/lib/ocrPrep.ts, puis réparation du texte.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { repairOcrText } from "../src/ocr";

const here = dirname(fileURLToPath(import.meta.url));
const prepSrc = readFileSync(join(here, "../../../apps/web/lib/ocrPrep.ts"), "utf8")
  .replace(/^\/\*\*[\s\S]*?\*\/\n/, "")
  .replace("export function", "function")
  .replace(/: CanvasImageSource & \{ width: number; height: number \}\): HTMLCanvasElement/, ")")
  .replace(/!/g, "");
// Code exécuté dans la page : on retire les annotations TypeScript à la main (fichier volontairement simple).
export const prepareInPage = `async (b64) => {
  ${prepSrc.replace(/let acc = 0, mean = 0, lo = 0, hi = 255;/, "let acc = 0, mean = 0, lo = 0, hi = 255;")}
  const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
  return prepareForOcr(img).toDataURL("image/png");
}`;
export const cleanup = repairOcrText;
