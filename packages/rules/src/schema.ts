import { z } from "zod";

const Localized = z.object({ fr: z.string(), en: z.string() });
const Lang = z.enum(["fr", "en"]);

export const FamilySchema = z.object({
  id: z.string().regex(/^[a-z_]+$/),
  kind: z.enum(["text", "url", "phone", "email"]),
  /** Plafond de la famille (comptée une fois). Négatif pour les familles qui baissent le score. */
  cap: z.number().int().min(-50).max(60),
  title: Localized,
  explanation: Localized,
  advice: Localized,
});

export const RuleSchema = z.object({
  id: z.string().regex(/^[a-z]+\.[a-z]{2}\.\d+$/),
  family: z.string(),
  langs: z.array(Lang).min(1),
  weight: z.number().int().min(-30).max(40),
  /** Si vrai, la correspondance est ignorée quand une négation la précède (« ne communiquez jamais… »). */
  negationGuard: z.boolean().optional(),
  patterns: z.array(z.string().min(3).max(700)).min(1),
  examples: z.object({ pos: z.array(z.string()), neg: z.array(z.string()) }).optional(),
});

export const ComboSchema = z.object({
  id: z.string(),
  all: z.array(z.string()).min(2),
  bonus: z.number().int().min(1).max(30),
});

export const ScamTypeSchema = z.object({
  id: z.string(),
  any: z.array(z.string()).optional(),
  all: z.array(z.string()).optional(),
  boost: z.array(z.string()).optional(),
  minBoost: z.number().int().optional(),
  minFamilyWeight: z.number().int().optional(),
  headline: Localized,
});

export const BrandSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(["carrier", "platform", "gov", "bank", "telecom", "energy", "transport", "retail"]),
  countries: z.array(z.string()),
  labels: z.array(z.string().min(2)),
  keywords: z.object({ fr: z.array(z.string()).optional(), en: z.array(z.string()).optional() }),
  domains: z.array(z.string().min(2)).min(1),
});

export const RulesBundleSchema = z.object({
  version: z.string(),
  families: z.array(FamilySchema),
  rules: z.array(RuleSchema),
  combos: z.array(ComboSchema),
  scamTypes: z.array(ScamTypeSchema),
  brands: z.array(BrandSchema),
  officialSuffixes: z.array(z.string()),
  shorteners: z.array(z.string()),
  riskyTlds: z.array(z.string()),
  urlKeywords: z.array(z.string()),
  freeMail: z.array(z.string()),
  confusables: z.record(z.string(), z.string()),
  skeletonPairs: z.array(z.tuple([z.string(), z.string()])),
  /** Couche statistique (régression logistique sur traits hachés), entraînée par detector/eval/train.ts. */
  model: z.object({ dim: z.number().int().positive(), bias: z.number(), weights: z.record(z.string(), z.number()) }).optional(),
  phone: z.object({
    telemarketingPrefixesFR: z.array(z.string()),
    premiumPrefixesFR: z.array(z.string()),
    fictionRangesFR: z.array(z.string()),
  }),
});

export type Family = z.infer<typeof FamilySchema>;
export type Rule = z.infer<typeof RuleSchema>;
export type Combo = z.infer<typeof ComboSchema>;
export type ScamType = z.infer<typeof ScamTypeSchema>;
export type Brand = z.infer<typeof BrandSchema>;
export type RulesBundle = z.infer<typeof RulesBundleSchema>;

/** Familles virtuelles utilisables dans les combinaisons et les types d'arnaque. */
export const VIRTUAL_FAMILIES = ["@link", "@url-suspicious", "@brand"] as const;

/**
 * Garde-fou anti-ReDoS : refuse les quantificateurs imbriqués du type (a+)+ ou (a*)*.
 * Les motifs restent par ailleurs bornés ({0,40}) par convention.
 */
export function isPatternSafe(src: string): boolean {
  if (/\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)[+*{]/.test(src)) return false;
  if (/(\.\*|\[\^\]\*|\.\+)/.test(src)) return false;
  return true;
}

export function validateBundle(bundle: RulesBundle): string[] {
  const errors: string[] = [];
  const families = new Set(bundle.families.map((f) => f.id));
  const ids = new Set<string>();
  for (const r of bundle.rules) {
    if (ids.has(r.id)) errors.push(`règle en double : ${r.id}`);
    ids.add(r.id);
    if (!families.has(r.family)) errors.push(`${r.id} : famille inconnue ${r.family}`);
    for (const p of r.patterns) {
      if (!isPatternSafe(p)) errors.push(`${r.id} : motif potentiellement lent : ${p}`);
      try {
        new RegExp(p, "g");
      } catch (e) {
        errors.push(`${r.id} : motif invalide : ${(e as Error).message}`);
      }
    }
  }
  const known = new Set<string>([...families, ...VIRTUAL_FAMILIES]);
  for (const c of bundle.combos) for (const f of c.all) if (!known.has(f)) errors.push(`${c.id} : famille inconnue ${f}`);
  for (const t of bundle.scamTypes)
    for (const f of [...(t.any ?? []), ...(t.all ?? []), ...(t.boost ?? [])])
      if (!known.has(f)) errors.push(`type ${t.id} : famille inconnue ${f}`);
  for (const f of bundle.families) {
    if (f.cap > 0 && (!f.title.fr || !f.explanation.fr || !f.explanation.en)) errors.push(`${f.id} : textes manquants`);
  }
  return errors;
}
