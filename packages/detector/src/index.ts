import { loadBundledRules, type RulesBundle } from "@proofguard/rules";
import { Detector } from "./engine";

export { Detector, type AnalyzeOptions } from "./engine";
export { foldText } from "./normalize";
export { repairOcrText } from "./ocr";
export { editDistance } from "./url";

let shared: Detector | null = null;

/** Détecteur construit sur les règles embarquées (fonctionne hors ligne). */
export function getDefaultDetector(): Detector {
  shared ??= new Detector(loadBundledRules());
  return shared;
}

export function createDetector(bundle: RulesBundle): Detector {
  return new Detector(bundle);
}

/** Vérifie l'empreinte SHA-256 d'un paquet de règles téléchargé (Web Crypto, dispo en worker et Node ≥ 20). */
export async function verifyRulesHash(json: string, expectedSha256: string): Promise<boolean> {
  const data = new TextEncoder().encode(json);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === expectedSha256.toLowerCase();
}
