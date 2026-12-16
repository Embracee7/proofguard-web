/// <reference lib="webworker" />
import { getDefaultDetector } from "@proofguard/detector";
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

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, text, kind, locale } = event.data;
  const result = detector.analyze(text, { kind, locale });
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, result } satisfies WorkerResponse);
};
