import { parse as parseDomain } from "tldts";
import { findPhoneNumbersInText, type CountryCode, type PhoneNumber } from "libphonenumber-js/max";
import { defang, type Entity } from "@proofguard/shared";

export interface UrlEntity extends Entity {
  kind: "url";
  /** Hôte tel qu'écrit (Unicode éventuel). */
  rawHost: string;
  /** Hôte ASCII (punycode) en minuscules. */
  host: string;
  /** Domaine enregistrable (ex. laposte.fr). */
  registrable: string | null;
  label: string | null;
  subdomain: string;
  tld: string | null;
  isIp: boolean;
  hasAt: boolean;
}

export interface PhoneEntity extends Entity {
  kind: "phone";
  phone: PhoneNumber;
}

const TRAILING = /[.,;:!?)\]}'"»”’…]+$/;
const URL_RE =
  /(?:\bhttps?:\/\/|\bwww\.)[^\s<>"'«»“”]+|\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\/[^\s<>"'«»“”]*|(?<![@\p{L}\p{N}._-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+\p{L}[\p{L}\p{N}-]{1,62}(?::\d{2,5})?(?:\/[^\s<>"'«»“”]*)?/gu;
const EMAIL_RE = /[\p{L}\p{N}._%+-]+@(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}/gu;
const IBAN_RE = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/gi;
const AMOUNT_RES: { re: RegExp; num: number; cur: number }[] = [
  { re: /(\d{1,3}(?:[   .]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?) ?(€|eur\b|euros?\b)/gi, num: 1, cur: 2 },
  { re: /(€|\$|£) ?(\d{1,3}(?:[,  ]\d{3})*(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)/g, num: 2, cur: 1 },
  { re: /(\d+(?:[.,]\d{1,2})?) ?(usd|gbp|dollars?|pounds?)\b/gi, num: 1, cur: 2 },
];

function overlaps(a: { start: number; end: number }, list: { start: number; end: number }[]): boolean {
  return list.some((b) => a.start < b.end && b.start < a.end);
}

export function extractEmails(text: string): Entity[] {
  const out: Entity[] = [];
  for (const m of text.matchAll(EMAIL_RE)) {
    const raw = m[0];
    // « http://paypal.com@site.xyz » est un lien piégé, pas une adresse mail.
    if (/[a-z]+:\/\/$/i.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;
    out.push({ kind: "email", raw, value: raw.toLowerCase(), display: raw, start: m.index, end: m.index + raw.length });
  }
  return out;
}

export function extractUrls(text: string, exclude: { start: number; end: number }[]): UrlEntity[] {
  const out: UrlEntity[] = [];
  for (const m of text.matchAll(URL_RE)) {
    let raw = m[0].replace(TRAILING, "");
    // Parenthèse fermante appartenant à l'URL : on la garde seulement si une ouvrante existe.
    if (raw.length < 4) continue;
    const span = { start: m.index, end: m.index + raw.length };
    if (overlaps(span, exclude)) continue;
    const hasScheme = /^https?:\/\//i.test(raw);
    const withScheme = hasScheme ? raw : `http://${raw}`;
    let parsed: URL;
    try {
      parsed = new URL(withScheme);
    } catch {
      continue;
    }
    const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
    const authority = withScheme.replace(/^https?:\/\//i, "").split(/[/?#]/)[0] ?? "";
    const rawHost = (authority.includes("@") ? authority.slice(authority.lastIndexOf("@") + 1) : authority).replace(/:\d+$/, "");
    const info = parseDomain(host, { allowPrivateDomains: false });
    if (!hasScheme && !raw.toLowerCase().startsWith("www.") && !info.isIp) {
      // Domaine nu : on exige une extension reconnue pour éviter « M.Dupont » ou « fichier.pdf ».
      if (!info.domain || !info.isIcann) continue;
    }
    out.push({
      kind: "url",
      raw,
      value: parsed.href,
      display: defang(raw),
      start: span.start,
      end: span.end,
      rawHost,
      host,
      registrable: info.domain,
      label: info.domainWithoutSuffix,
      subdomain: info.subdomain ?? "",
      tld: info.publicSuffix,
      isIp: Boolean(info.isIp),
      hasAt: authority.includes("@"),
    });
  }
  return out;
}

export function extractPhones(text: string, countries: CountryCode[]): PhoneEntity[] {
  const out: PhoneEntity[] = [];
  const seen: { start: number; end: number }[] = [];
  for (const country of countries) {
    for (const found of findPhoneNumbersInText(text, { defaultCountry: country, v2: true })) {
      const span = { start: found.startsAt, end: found.endsAt };
      if (overlaps(span, seen)) continue;
      if (!found.number.isPossible()) continue;
      seen.push(span);
      out.push({
        kind: "phone",
        raw: text.slice(span.start, span.end),
        value: found.number.number,
        display: found.number.formatInternational(),
        start: span.start,
        end: span.end,
        phone: found.number,
        meta: { country: found.number.country ?? "", type: found.number.getType() ?? "" },
      });
    }
  }
  return out;
}

function ibanValid(iban: string): boolean {
  const s = iban.replace(/ /g, "").toUpperCase();
  if (s.length < 15 || s.length > 34) return false;
  const rearranged = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const ch of rearranged) {
    const v = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem === 1;
}

export function extractIbans(text: string): Entity[] {
  const out: Entity[] = [];
  for (const m of text.matchAll(IBAN_RE)) {
    const compact = m[0].replace(/ /g, "").toUpperCase();
    if (!ibanValid(compact)) continue;
    out.push({
      kind: "iban",
      raw: m[0],
      value: compact,
      display: `${compact.slice(0, 4)} •••• ${compact.slice(-4)}`,
      start: m.index,
      end: m.index + m[0].length,
    });
  }
  return out;
}

function parseNumber(s: string): number {
  let t = s.replace(/[\s  ]/g, "");
  const lastSep = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
  if (lastSep !== -1 && t.length - lastSep - 1 <= 2) {
    t = t.slice(0, lastSep).replace(/[.,]/g, "") + "." + t.slice(lastSep + 1);
  } else {
    t = t.replace(/[.,]/g, "");
  }
  return Number(t);
}

const CURRENCY: Record<string, string> = { "€": "EUR", eur: "EUR", euro: "EUR", euros: "EUR", $: "USD", usd: "USD", dollar: "USD", dollars: "USD", "£": "GBP", gbp: "GBP", pound: "GBP", pounds: "GBP" };

export function extractAmounts(text: string): Entity[] {
  const out: Entity[] = [];
  for (const { re, num, cur } of AMOUNT_RES) {
    for (const m of text.matchAll(re)) {
      const span = { start: m.index, end: m.index + m[0].length };
      if (overlaps(span, out)) continue;
      const value = parseNumber(m[num] ?? "");
      if (!Number.isFinite(value)) continue;
      const currency = CURRENCY[(m[cur] ?? "").toLowerCase()] ?? "EUR";
      out.push({ kind: "amount", raw: m[0], value: String(value), display: m[0].trim(), ...span, meta: { currency, amount: value } });
    }
  }
  return out;
}
