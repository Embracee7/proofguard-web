import type { Brand, RulesBundle } from "@proofguard/rules";
import type { UrlEntity } from "./extract";

export interface Hit {
  family: string;
  weight: number;
  spans: { start: number; end: number }[];
  ctx?: Record<string, string>;
  ruleId: string;
}

/** Distance de Damerau-Levenshtein (variante OSA). */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

export class UrlAnalyzer {
  private readonly shorteners: Set<string>;
  private readonly riskyTlds: Set<string>;
  private readonly keywords: string[];
  private readonly labels: { label: string; skel: string; brand: Brand }[];
  private readonly dottedOfficial: { domain: string; brand: Brand }[];

  constructor(private readonly bundle: RulesBundle) {
    this.shorteners = new Set(bundle.shorteners);
    this.riskyTlds = new Set(bundle.riskyTlds);
    this.keywords = bundle.urlKeywords;
    this.labels = bundle.brands.flatMap((brand) =>
      brand.labels.map((label) => ({ label, skel: this.skeleton(label), brand })),
    );
    this.dottedOfficial = bundle.brands.flatMap((brand) =>
      brand.domains.filter((d) => d.includes(".") && d.length >= 6).map((domain) => ({ domain, brand })),
    );
  }

  skeleton(s: string): string {
    let out = "";
    for (const ch of s.toLowerCase()) out += this.bundle.confusables[ch] ?? ch;
    out = out.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/-/g, "");
    for (const [from, to] of this.bundle.skeletonPairs) out = out.split(from).join(to);
    return out;
  }

  officialBrand(host: string): Brand | "gov" | null {
    for (const brand of this.bundle.brands) {
      for (const d of brand.domains) if (host === d || host.endsWith(`.${d}`)) return brand;
    }
    for (const s of this.bundle.officialSuffixes) if (host === s || host.endsWith(`.${s}`)) return "gov";
    return null;
  }

  analyze(url: UrlEntity, mentionedBrands: Brand[]): Hit[] {
    const hits: Hit[] = [];
    const spans = [{ start: url.start, end: url.end }];
    const domain = url.registrable ?? url.host;
    const add = (family: string, weight: number, ruleId: string, ctx: Record<string, string> = {}) =>
      hits.push({ family, weight, spans, ruleId, ctx: { domain, ...ctx } });

    add("url_present", 4, "url.present");

    if (url.hasAt) add("url_at_sign", 25, "url.at", { domain: url.host });
    if (url.isIp) {
      add("url_ip", 25, "url.ip");
      return hits;
    }

    const official = this.officialBrand(url.host);
    if (official) {
      // Rassurant seulement si le message parle bien de cette marque (un lien wa.me dans une fausse offre d'emploi ne l'est pas).
      const coherent = official === "gov" ? mentionedBrands.some((b) => b.kind === "gov") : mentionedBrands.includes(official);
      if (!url.hasAt && coherent) add("url_official", -10, "url.official", { brand: official === "gov" ? domain : official.name });
      return hits;
    }

    // Lettres d'autres alphabets ou punycode.
    const nonAscii = /[^\x00-\x7f]/.test(url.rawHost);
    if (nonAscii || url.host.includes("xn--")) {
      const skel = this.skeleton(url.rawHost.split(".").slice(0, -1).join(""));
      const target = this.labels.find((l) => l.skel.length >= 4 && skel.includes(l.skel));
      if (nonAscii && target) add("url_homoglyph", 30, "url.homoglyph", { domain: url.rawHost, official: target.brand.domains[0]! });
      else add("url_punycode", 20, "url.punycode", { domain: url.rawHost });
    }

    if (this.shorteners.has(url.host) || (url.registrable && this.shorteners.has(url.registrable))) {
      add("url_shortener", 15, "url.shortener", { domain: url.host });
    }

    const lastTld = (url.tld ?? "").split(".").pop() ?? "";
    if (this.riskyTlds.has(lastTld) || this.riskyTlds.has(url.tld ?? "")) add("url_risky_tld", 8, "url.tld", { tld: url.tld ?? lastTld });

    // Faux début d'adresse : laposte.fr.suivi-colis.top
    const sub = url.subdomain;
    const cascade = sub ? this.dottedOfficial.find((o) => `.${sub}.`.includes(`.${o.domain}.`) || sub.includes(o.domain)) : undefined;
    if (cascade) add("url_subdomain_cascade", 30, "url.cascade", { fake: cascade.domain, brand: cascade.brand.name, official: cascade.brand.domains[0]! });
    else if (sub && sub.split(".").length >= 3) add("url_subdomain_cascade", 10, "url.deep", { fake: sub });

    const hostNoTld = url.host.slice(0, url.host.length - (url.tld?.length ?? 0)).replace(/\.$/, "");
    const tokens = hostNoTld.split(/[.-]/).filter(Boolean);
    const joined = hostNoTld.replace(/[.]/g, "-");

    // Marque dans un domaine qui n'est pas le sien / domaine sosie.
    let brandFound: Brand | null = null;
    for (const { label, brand } of this.labels) {
      const exact = tokens.includes(label) || (label.includes("-") && joined.includes(label));
      const inside = label.length >= 5 && tokens.some((t) => t !== label && t.includes(label));
      if (exact || inside) {
        brandFound = brand;
        if (!cascade) add("url_brand_mismatch", 25, "url.brand", { brand: brand.name, official: brand.domains[0]! });
        break;
      }
    }
    if (!brandFound) {
      const candidates = [...new Set([url.label ?? "", ...tokens])].filter((t) => t.length >= 4);
      outer: for (const t of candidates) {
        const st = this.skeleton(t);
        for (const { label, skel, brand } of this.labels) {
          if (label.length < 4 || t === label) continue;
          const dist = editDistance(st, skel);
          const limit = skel.length >= 8 ? 2 : skel.length >= 5 ? 1 : 0;
          if (st === skel || (limit > 0 && dist <= limit && Math.abs(st.length - skel.length) <= limit)) {
            brandFound = brand;
            add("url_lookalike", 35, "url.lookalike", { domain: url.host, official: brand.domains[0]!, brand: brand.name });
            break outer;
          }
        }
      }
    }

    // Mots louches.
    const kw = new Set<string>();
    for (const k of this.keywords) {
      if (tokens.includes(k) || (k.length >= 6 && tokens.some((t) => t.includes(k)))) kw.add(k);
    }
    if (kw.size) add("url_keywords", Math.min(18, 6 + 4 * kw.size), "url.keywords", { keywords: [...kw].slice(0, 3).join(", ") });

    // Le texte se réclame d'une marque mais le lien va ailleurs.
    const claimed = mentionedBrands.find((b) => b !== brandFound);
    if (claimed && !brandFound) {
      // Sans autre indice (domaine propre, extension courante), c'est souvent un vrai partenaire : poids réduit.
      const otherSigns = hits.some((h) => h.weight > 0 && h.family !== "url_present");
      add("url_text_mismatch", otherSigns ? 22 : 8, "url.text", { brand: claimed.name, official: claimed.domains[0]! });
    } else if (claimed && brandFound && claimed !== brandFound) {
      add("url_text_mismatch", 22, "url.text", { brand: claimed.name, official: claimed.domains[0]! });
    }
    return hits;
  }
}
