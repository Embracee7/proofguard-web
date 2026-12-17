import families from "../data/v1/families.json";
import rulesFile from "../data/v1/rules.json";
import scamTypes from "../data/v1/scam-types.json";
import brandsFile from "../data/v1/brands.json";
import lists from "../data/v1/lists.json";
import confusables from "../data/v1/confusables.json";
import phone from "../data/v1/phone.json";
import model from "../data/v1/model.json";
import type { RulesBundle } from "./schema";

export * from "./schema";

export const RULES_VERSION = "1.0.0";

/** Assemble les fichiers de données v1 en un seul paquet (non validé : voir scripts/build.ts et les tests). */
export function loadBundledRules(): RulesBundle {
  return {
    version: RULES_VERSION,
    families: families as RulesBundle["families"],
    rules: rulesFile.rules as RulesBundle["rules"],
    combos: rulesFile.combos,
    scamTypes: scamTypes as RulesBundle["scamTypes"],
    brands: brandsFile.brands as RulesBundle["brands"],
    officialSuffixes: brandsFile.officialSuffixes,
    shorteners: lists.shorteners.domains,
    riskyTlds: lists.riskyTlds.tlds,
    urlKeywords: lists.urlKeywords.words,
    freeMail: lists.freeMail.domains,
    confusables: confusables.map as Record<string, string>,
    skeletonPairs: confusables.skeleton.pairs as [string, string][],
    model: model as RulesBundle["model"],
    phone: {
      telemarketingPrefixesFR: phone.telemarketingPrefixesFR.prefixes,
      premiumPrefixesFR: phone.premiumPrefixesFR.prefixes,
      fictionRangesFR: phone.fictionRangesFR,
    },
  };
}
