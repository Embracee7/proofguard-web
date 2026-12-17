import {
  defang,
  levelFromScore,
  type AnalysisResult,
  type Entity,
  type Highlight,
  type InputKind,
  type Level,
  type Locale,
  type Signal,
  type Span,
} from "@proofguard/shared";
import type { Brand, Family, RulesBundle } from "@proofguard/rules";
import type { CountryCode } from "libphonenumber-js/max";
import { foldText, toOriginalSpan } from "./normalize";
import { extractAmounts, extractEmails, extractIbans, extractPhones, extractUrls, type PhoneEntity } from "./extract";
import { UrlAnalyzer, type Hit } from "./url";
import { parse as parseDomain } from "tldts";
import { predict } from "./ml";
import { normalizeHost } from "./threats";

export interface AnalyzeOptions {
  kind?: InputKind;
  locale: Locale;
}

interface CompiledRule {
  id: string;
  family: string;
  weight: number;
  negationGuard: boolean;
  regexes: RegExp[];
}

const NEGATION = /(^|[^a-z])(ne|n'|jamais|never|not|don't|do not|dont|aucun|aucune|won't|will never|pas|rien|no|nothing)( |$)[^.!?]*$/;

const GENERIC: Record<Level, Record<Locale, string>> = {
  none: {
    fr: "Je n'ai repéré aucun signal d'arnaque évident. Ça ne garantit pas que le message est sûr : en cas de doute, contacte l'organisme par un moyen que tu connais déjà.",
    en: "I didn't find any obvious scam signs. That doesn't guarantee the message is safe: if in doubt, contact the organisation through a channel you already know.",
  },
  check: {
    fr: "Quelques éléments de ce message méritent une vérification avant de répondre ou de cliquer.",
    en: "A few things in this message are worth checking before you reply or click.",
  },
  caution: {
    fr: "Ce message réunit plusieurs signaux qu'on retrouve souvent dans les arnaques. Prudence.",
    en: "This message combines several signs often found in scams. Be careful.",
  },
  scam: {
    fr: "Ce message réunit de nombreux signaux typiques d'une arnaque. Ne clique pas, ne réponds pas, ne rappelle pas.",
    en: "This message shows many typical scam signs. Don't click, reply or call back.",
  },
};

const DEFAULT_ADVICE: Record<Locale, string[]> = {
  fr: [
    "En cas de doute, contacte l'organisme toi-même, avec le numéro ou le site que tu connais déjà.",
    "Ne donne jamais un code reçu par SMS, ni tes identifiants ou tes numéros de carte.",
  ],
  en: [
    "If in doubt, contact the organisation yourself using a number or website you already know.",
    "Never share a code received by text, your passwords or your card details.",
  ],
};

const FR_WORDS = /\b(le|la|les|de|des|du|un|une|et|est|vous|votre|tu|ton|ta|pour|pas|que|qui|sur|avec|merci|bonjour)\b/g;
const EN_WORDS = /\b(the|and|is|are|you|your|to|for|with|this|that|please|hi|hello|thanks|of|on|my)\b/g;

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function fill(template: string, ctx: Record<string, string>): string {
  const withOptional = template.replace(/\[([^\]|]*)(?:\|([^\]]*))?\]/g, (_, main: string, alt?: string) => {
    const ok = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].every((m) => ctx[m[1]!]);
    if (ok(main)) return main;
    if (alt !== undefined && ok(alt)) return alt;
    return "";
  });
  return withOptional.replace(/\{(\w+)\}/g, (_, k: string) => ctx[k] ?? "").replace(/ {2,}/g, " ").trim();
}

export class Detector {
  private readonly rules: CompiledRule[];
  private readonly families: Map<string, Family>;
  private readonly brandRes: { brand: Brand; re: RegExp }[];
  private readonly urls: UrlAnalyzer;

  constructor(private readonly bundle: RulesBundle) {
    this.families = new Map(bundle.families.map((f) => [f.id, f]));
    this.rules = bundle.rules.map((r) => ({
      id: r.id,
      family: r.family,
      weight: r.weight,
      negationGuard: Boolean(r.negationGuard),
      regexes: r.patterns.map((p) => new RegExp(p, "g")),
    }));
    this.brandRes = bundle.brands.flatMap((brand) => {
      const kws = [...(brand.keywords.fr ?? []), ...(brand.keywords.en ?? [])];
      if (!kws.length) return [];
      const alt = [...new Set(kws)].map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
      return [{ brand, re: new RegExp(`(?<![a-z0-9])(?:${alt})(?![a-z0-9])`, "g") }];
    });
    this.urls = new UrlAnalyzer(bundle);
  }

  private threatChecker: ((host: string) => boolean) | null = null;
  private threatUpdated = "";

  /** Branche la liste locale de sites d'hameçonnage connus (voir threats.ts). */
  setThreatChecker(check: ((host: string) => boolean) | null, updated = ""): void {
    this.threatChecker = check;
    this.threatUpdated = updated;
  }

  get version(): string {
    return this.bundle.version;
  }

  analyze(text: string, opts: AnalyzeOptions): AnalysisResult {
    const t0 = now();
    const locale = opts.locale;
    const kind = opts.kind ?? "text";
    const input = text.slice(0, 20_000);
    const f = foldText(input, this.bundle.confusables);
    const hits: Hit[] = [];

    // 1. Règles de texte.
    if (kind === "text") {
      for (const rule of this.rules) {
        const spans: Span[] = [];
        let distinct = 0;
        for (const re of rule.regexes) {
          re.lastIndex = 0;
          let matched = false;
          for (const m of f.folded.matchAll(re)) {
            if (m[0].length === 0) continue;
            if (rule.negationGuard) {
              const before = f.folded.slice(Math.max(0, m.index - 30), m.index);
              if (NEGATION.test(before)) continue;
            }
            matched = true;
            spans.push(toOriginalSpan(f, m.index, m.index + m[0].length, input));
          }
          if (matched) distinct++;
        }
        // Plusieurs indices indépendants d'une même règle renforcent le signal (+50 % par motif distinct en plus).
        const weight = rule.weight > 0 ? Math.round(rule.weight * (1 + 0.5 * Math.min(2, distinct - 1))) : rule.weight;
        if (spans.length) hits.push({ family: rule.family, weight, spans, ruleId: rule.id });
      }
    }

    // 2. Entités.
    const brandEntities: Entity[] = [];
    const mentioned: Brand[] = [];
    const emails = kind === "phone" ? [] : extractEmails(input);
    const urlEntities = kind === "phone" ? [] : extractUrls(input, emails);
    // Une marque lue dans une adresse (« …@gmail.com », « ameli-securite.org ») n'est pas une marque citée par le message.
    const inAddress = (sp: Span) => [...emails, ...urlEntities].some((e) => sp.start < e.end && sp.end > e.start);
    if (kind === "text") {
      for (const { brand, re } of this.brandRes) {
        re.lastIndex = 0;
        let span: Span | null = null;
        for (const m of f.folded.matchAll(re)) {
          const sp = toOriginalSpan(f, m.index, m.index + m[0].length, input);
          if (!inAddress(sp)) {
            span = sp;
            break;
          }
        }
        if (!span) continue;
        mentioned.push(brand);
        brandEntities.push({ kind: "brand", raw: input.slice(span.start, span.end), value: brand.id, display: brand.name, ...span });
      }
    }
    const lang = this.guessLang(f.folded, locale);
    const countries: CountryCode[] = lang === "fr" ? ["FR"] : ["GB", "US"];
    const phones = kind === "url" ? [] : extractPhones(input, kind === "phone" ? ["FR", "GB", "US"] : countries);
    const ibans = kind === "text" ? extractIbans(input) : [];
    const amounts = kind === "text" ? extractAmounts(input) : [];

    // 3. Liens.
    for (const u of urlEntities) {
      hits.push(...this.urls.analyze(u, mentioned));
      if (this.threatChecker && !this.urls.officialBrand(u.host) && this.threatChecker(normalizeHost(u.host))) {
        hits.push({
          family: "url_known_phish",
          weight: 60,
          spans: [{ start: u.start, end: u.end }],
          ruleId: "url.known_phish",
          ctx: { domain: defang(u.host), updated: this.threatUpdated },
        });
      }
    }

    // 3 ter. Couche statistique : renforce (ou modère) les règles, sans pouvoir conclure seule.
    if (kind === "text" && this.bundle.model && f.folded.length >= 40) {
      const p = predict(this.bundle.model, f.folded);
      const w = p >= 0.95 ? 25 : p >= 0.85 ? 20 : p >= 0.7 ? 15 : p <= 0.05 ? -8 : 0;
      if (w > 0) hits.push({ family: "ml_similarity", weight: w, spans: [], ruleId: "ml.similarity", ctx: { p: p.toFixed(2) } });
      else if (w < 0) hits.push({ family: "ml_legit", weight: w, spans: [], ruleId: "ml.legit" });
    }

    // 3 bis. Expéditeur de mail qui ne correspond pas à la marque citée (fréquent sur les captures de mails).
    if (kind === "text" && mentioned.length) {
      for (const e of emails) {
        const host = e.value.split("@")[1] ?? "";
        const reg = parseDomain(host).domain ?? host;
        if (!reg || this.urls.officialBrand(host)) continue;
        const claimed = mentioned.find((b) => b.kind !== "platform" || !["gmail.com", "outlook.com", "hotmail.com", "yahoo.com"].includes(reg)) ?? mentioned[0]!;
        hits.push({
          family: "email_sender_mismatch",
          weight: 25,
          spans: [{ start: e.start, end: e.end }],
          ruleId: "email.sender_mismatch",
          ctx: { brand: claimed.name, domain: reg, official: claimed.domains[0] ?? "" },
        });
        break;
      }
    }

    // 4. Petite somme.
    const small = amounts.find((a) => {
      const v = Number(a.meta?.amount);
      return v > 0 && v <= 5;
    });
    if (small) hits.push({ family: "small_amount", weight: 6, spans: [{ start: small.start, end: small.end }], ruleId: "amount.small", ctx: { amount: small.display } });

    // 5. Numéros.
    const textFamilies = new Set(hits.map((h) => h.family));
    const claimsOfficial =
      textFamilies.has("official_impersonation") || textFamilies.has("bank_advisor") || mentioned.some((b) => b.kind === "gov" || b.kind === "bank");
    for (const p of phones) hits.push(...this.phoneHits(p, lang, claimsOfficial, kind === "phone"));

    // 6. Agrégation par famille.
    const totals = new Map<string, number>();
    const byFamily = new Map<string, Hit[]>();
    for (const h of hits) {
      const fam = this.families.get(h.family);
      if (!fam) continue;
      byFamily.set(h.family, [...(byFamily.get(h.family) ?? []), h]);
      const sum = (totals.get(h.family) ?? 0) + h.weight;
      totals.set(h.family, fam.cap >= 0 ? Math.min(fam.cap, sum) : Math.max(fam.cap, sum));
    }
    const present = new Set([...totals].filter(([, v]) => v > 0).map(([k]) => k));
    if (urlEntities.length) present.add("@link");
    // Une marque citée n'est un indice que si aucun lien officiel cohérent ne la confirme.
    if (mentioned.length && !(totals.get("url_official") ?? 0)) present.add("@brand");
    if ([...present].some((p) => p.startsWith("url_") && p !== "url_present")) present.add("@url-suspicious");

    let score = [...totals.values()].reduce((a, b) => a + b, 0);
    for (const c of this.bundle.combos) if (c.all.every((x) => present.has(x))) score += c.bonus;
    score = Math.max(0, Math.min(100, Math.round(score)));
    const level = levelFromScore(score);

    // 7. Type d'arnaque et phrase d'explication.
    const scamType = level === "none" ? null : this.pickScamType(present, totals);
    const firstCtx = (fam: string) => byFamily.get(fam)?.find((h) => h.ctx)?.ctx ?? {};
    const suspiciousUrl = urlEntities.find((u) => hits.some((h) => h.family.startsWith("url_") && h.family !== "url_present" && h.weight > 0 && h.spans[0]?.start === u.start));
    const brandFromUrl = ["url_text_mismatch", "url_brand_mismatch", "url_lookalike", "url_subdomain_cascade", "url_homoglyph"]
      .map((fam) => firstCtx(fam).brand)
      .find(Boolean);
    const headlineCtx: Record<string, string> = {
      amount: (small ?? amounts[0])?.display ?? "",
      brand: brandFromUrl ?? mentioned[0]?.name ?? "",
      domain: suspiciousUrl ? defang(suspiciousUrl.registrable ?? suspiciousUrl.host) : "",
    };
    const type = scamType ? this.bundle.scamTypes.find((t) => t.id === scamType) : undefined;
    const headline = type ? fill(type.headline[locale], headlineCtx) : GENERIC[level][locale];

    // 8. Signaux lisibles.
    const signals: Signal[] = [...totals]
      .filter(([fam, v]) => v > 0 && fam !== "url_present")
      .sort((a, b) => b[1] - a[1])
      .map(([fam, v]) => {
        const def = this.families.get(fam)!;
        const famHits = byFamily.get(fam) ?? [];
        const ctx = { ...headlineCtx, ...firstCtx(fam) };
        if (ctx.domain && !ctx.domain.includes("[.]")) ctx.domain = defang(ctx.domain);
        if (ctx.official) ctx.official = defang(ctx.official);
        if (ctx.fake) ctx.fake = defang(ctx.fake);
        const spans = famHits.flatMap((h) => h.spans);
        const first = spans[0];
        const excerpt = first ? input.slice(first.start, first.end).slice(0, 120) : undefined;
        return {
          id: fam,
          family: fam,
          weight: v,
          title: fill(def.title[locale], ctx),
          explanation: fill(def.explanation[locale], ctx),
          advice: fill(def.advice[locale], ctx),
          ...(excerpt ? { excerpt } : {}),
          spans,
        };
      });

    // 9. Surlignages sans chevauchement.
    const candidates: Highlight[] = signals
      .filter((s) => s.family !== "small_amount" || signals.length > 1)
      .flatMap((s) => s.spans.map((sp) => ({ ...sp, signalId: s.id, family: s.family })))
      .sort((a, b) => a.start - b.start || b.end - a.end);
    const highlights: Highlight[] = [];
    for (const c of candidates) {
      const last = highlights[highlights.length - 1];
      if (last && c.start < last.end) continue;
      highlights.push(c);
    }

    // 10. Conseils.
    const advice = [...new Set(signals.map((s) => s.advice).filter(Boolean))].slice(0, 4);
    for (const a of DEFAULT_ADVICE[locale]) if (advice.length < 3 && !advice.includes(a)) advice.push(a);

    const entities: Entity[] = [
      ...urlEntities.map(({ kind: k, raw, value, display, start, end, host, registrable }) => ({
        kind: k,
        raw,
        value,
        display,
        start,
        end,
        meta: { host, registrable: registrable ?? host },
      })),
      ...phones.map(({ phone: _p, ...rest }) => rest),
      ...emails,
      ...ibans,
      ...amounts,
      ...brandEntities,
    ].sort((a, b) => a.start - b.start);

    return {
      score,
      level,
      headline,
      scamType: scamType === "faux-lien" ? null : scamType,
      signals,
      highlights,
      entities,
      advice,
      rulesVersion: this.bundle.version,
      durationMs: Math.round((now() - t0) * 100) / 100,
    };
  }

  private guessLang(folded: string, fallback: Locale): Locale {
    const fr = folded.match(FR_WORDS)?.length ?? 0;
    const en = folded.match(EN_WORDS)?.length ?? 0;
    if (fr === en) return fallback;
    return fr > en ? "fr" : "en";
  }

  private phoneHits(p: PhoneEntity, lang: Locale, claimsOfficial: boolean, standalone: boolean): Hit[] {
    const hits: Hit[] = [];
    const spans = [{ start: p.start, end: p.end }];
    const e164 = p.value;
    const type = p.phone.getType();
    const country = p.phone.country ?? "";
    const ctx = { number: p.display, country };
    const isFiction = this.bundle.phone.fictionRangesFR.some((pre) => e164.startsWith(pre));
    if (type === "PREMIUM_RATE" || this.bundle.phone.premiumPrefixesFR.some((pre) => e164.startsWith(pre))) {
      hits.push({ family: "phone_premium", weight: 25, spans, ctx, ruleId: "phone.premium" });
    }
    if (this.bundle.phone.telemarketingPrefixesFR.some((pre) => e164.startsWith(pre))) {
      hits.push({ family: "phone_telemarketing", weight: 10, spans, ctx, ruleId: "phone.telemarketing" });
    }
    const expected = lang === "fr" ? ["FR"] : ["GB", "US", "CA", "IE", "AU"];
    if (!isFiction && country && !expected.includes(country) && !(standalone && country === "FR")) {
      hits.push({ family: "phone_foreign", weight: 6, spans, ctx, ruleId: "phone.foreign" });
    }
    if (claimsOfficial && (type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE") && !standalone) {
      hits.push({ family: "phone_mobile_official", weight: 20, spans, ctx, ruleId: "phone.mobile_official" });
    }
    return hits;
  }

  private pickScamType(present: Set<string>, totals: Map<string, number>): string | null {
    let best: { id: string; score: number } | null = null;
    for (const t of this.bundle.scamTypes) {
      if (t.all && !t.all.every((x) => present.has(x))) continue;
      if (t.any && !t.any.some((x) => present.has(x))) continue;
      const boosts = (t.boost ?? []).filter((x) => present.has(x));
      if (t.minBoost && boosts.length < t.minBoost) continue;
      if (t.minFamilyWeight && !(t.all ?? t.any ?? []).every((x) => (totals.get(x) ?? 0) >= t.minFamilyWeight!)) continue;
      const fams = [...(t.all ?? []), ...(t.any ?? [])];
      const weightOf = (x: string) => totals.get(x) ?? (present.has(x) ? 10 : 0);
      const s = fams.reduce((a, x) => a + weightOf(x), 0) + boosts.reduce((a, x) => a + weightOf(x) / 2, 0) + (t.all ? 5 : 0);
      if (!best || s > best.score) best = { id: t.id, score: s };
    }
    return best?.id ?? null;
  }
}
