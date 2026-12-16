import { describe, expect, it } from "vitest";
import { RulesBundleSchema, isPatternSafe, loadBundledRules, validateBundle } from "../src";

const bundle = loadBundledRules();

describe("règles v1", () => {
  it("respectent le schéma", () => {
    expect(RulesBundleSchema.safeParse(bundle).success).toBe(true);
  });

  it("sont cohérentes (familles, combinaisons, types)", () => {
    expect(validateBundle(bundle)).toEqual([]);
  });

  it("n'ont aucun motif à risque de ReDoS et compilent toutes", () => {
    for (const rule of bundle.rules)
      for (const p of rule.patterns) {
        expect(isPatternSafe(p), `${rule.id} : ${p}`).toBe(true);
        expect(() => new RegExp(p, "u")).not.toThrow();
      }
  });

  it("chaque motif reste rapide sur un texte hostile", () => {
    const hostile = "a".repeat(5000) + " " + "aaaa ".repeat(2000) + "!";
    for (const rule of bundle.rules)
      for (const p of rule.patterns) {
        const t = performance.now();
        new RegExp(p, "u").test(hostile);
        expect(performance.now() - t, `${rule.id} : ${p}`).toBeLessThan(50);
      }
  });

  it("ne contient aucune liste noire de numéros ou d'adresses e-mail", () => {
    const text = JSON.stringify(bundle);
    expect(text).not.toMatch(/blacklist|blocklist/i);
  });
});
