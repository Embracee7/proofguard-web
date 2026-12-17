/// <reference lib="webworker" />
import { getDefaultDetector } from "@proofguard/detector";
import { makeThreatChecker } from "@proofguard/detector/threats";
import type { AnalysisResult, InputKind, Locale } from "@proofguard/shared";

export interface WorkerRequest {
  id: number;
  text: string;
  kind: InputKind;
  locale: Locale;
}
export interface WorkerResponse {
  id: number;
  result: AnalysisResult;
}

// Construit dès le chargement du worker : la première analyse est instantanée.
const detector = getDefaultDetector();
detector.analyze("warmup https://example.com 06 00 00 00 00", { locale: "fr" });

// Liste des sites d'hameçonnage connus : téléchargée une fois, seulement si un message contient une adresse.
// La vérification se fait ici, dans le navigateur : l'adresse n'est envoyée nulle part.
let threats: Promise<void> | null = null;
function loadThreats(): Promise<void> {
  threats ??= (async () => {
    const [meta, bin] = await Promise.all([
      fetch("/threats/hosts.json").then((r) => (r.ok ? r.json() : null)),
      fetch("/threats/hosts.bin").then((r) => (r.ok ? r.arrayBuffer() : null)),
    ]);
    if (!meta || !bin || bin.byteLength === 0) return;
    const d = new Date(meta.updated);
    const updated = Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("fr-FR");
    detector.setThreatChecker(makeThreatChecker(new Uint8Array(bin)), updated);
  })().catch(() => {
    threats = null; // nouvel essai au prochain message
  });
  return threats;
}
const HAS_ADDRESS = /[a-z0-9-]\.[a-z]{2,}|https?:|www\./i;

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, text, kind, locale } = event.data;
  if (kind !== "phone" && HAS_ADDRESS.test(text)) await loadThreats();
  const result = detector.analyze(text, { kind, locale });
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, result } satisfies WorkerResponse);
};
