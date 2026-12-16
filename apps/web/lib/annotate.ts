import type { AnalysisResult, Signal } from "@proofguard/shared";

export type Tone = "risk" | "link" | "reassure";

export interface Annotated {
  /** Numéro de chaque signal surligné, dans l'ordre de lecture du message. */
  numbers: Map<string, number>;
  numbered: Signal[];
  /** Signaux sans passage à surligner (ex. : extension de l'adresse). */
  others: Signal[];
}

export function annotate(result: AnalysisResult): Annotated {
  const numbers = new Map<string, number>();
  for (const h of [...result.highlights].sort((a, b) => a.start - b.start)) {
    if (!numbers.has(h.signalId)) numbers.set(h.signalId, numbers.size + 1);
  }
  const byId = new Map(result.signals.map((s) => [s.id, s]));
  const numbered = [...numbers.keys()].map((id) => byId.get(id)).filter((s): s is Signal => Boolean(s));
  const others = result.signals.filter((s) => !numbers.has(s.id));
  return { numbers, numbered, others };
}

export function toneOf(signal: Pick<Signal, "family" | "weight">): Tone {
  if (signal.weight < 0) return "reassure";
  return signal.family.startsWith("url_") ? "link" : "risk";
}
