import { z } from "zod";

export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

/** Texte traduit. `fr` et `en` obligatoires, autres langues plus tard. */
export const LocalizedSchema = z.object({ fr: z.string().min(1), en: z.string().min(1) });
export type Localized = z.infer<typeof LocalizedSchema>;

export const LEVELS = ["none", "check", "caution", "scam"] as const;
export type Level = (typeof LEVELS)[number];

/** Seuils du brief (5.5) : 0–14, 15–34, 35–59, 60–100. */
export function levelFromScore(score: number): Level {
  if (score >= 60) return "scam";
  if (score >= 35) return "caution";
  if (score >= 15) return "check";
  return "none";
}

export const ENTITY_KINDS = ["url", "phone", "email", "iban", "amount", "brand"] as const;
export type EntityKind = (typeof ENTITY_KINDS)[number];

export interface Span {
  start: number;
  end: number;
}

export interface Entity extends Span {
  kind: EntityKind;
  /** Valeur brute telle qu'elle apparaît. */
  raw: string;
  /** Valeur normalisée : URL complète, E.164, IBAN compact, montant numérique, id de marque. */
  value: string;
  /** Pour l'affichage : lien désamorcé, IBAN masqué… */
  display: string;
  meta?: Record<string, string | number | boolean>;
}

export interface Signal {
  id: string;
  family: string;
  weight: number;
  title: string;
  explanation: string;
  advice: string;
  /** Extrait repéré dans le texte d'origine. */
  excerpt?: string;
  spans: Span[];
}

export interface Highlight extends Span {
  signalId: string;
  family: string;
}

export interface AnalysisResult {
  score: number;
  level: Level;
  /** Phrase d'explication en tête du résultat. */
  headline: string;
  /** Type d'arnaque reconnu (slug de fiche), si identifié. */
  scamType: string | null;
  signals: Signal[];
  highlights: Highlight[];
  entities: Entity[];
  advice: string[];
  rulesVersion: string;
  durationMs: number;
}

export const InputKindSchema = z.enum(["text", "url", "phone"]);
export type InputKind = z.infer<typeof InputKindSchema>;

export const AnalyzeRequestSchema = z.object({
  kind: InputKindSchema,
  text: z.string().max(20_000),
  locale: z.enum(LOCALES),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

/** Affiche un lien sans qu'il soit cliquable ni auto-détecté : laposte-suivi[.]info */
export function defang(url: string): string {
  const noScheme = url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "");
  const cut = noScheme.search(/[/?#]/);
  const host = cut === -1 ? noScheme : noScheme.slice(0, cut);
  const rest = cut === -1 ? "" : noScheme.slice(cut);
  return host.replace(/\./g, "[.]") + rest;
}
export * from "./tokens";
