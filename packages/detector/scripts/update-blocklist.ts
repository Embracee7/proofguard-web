/**
 * Télécharge les listes publiques de sites d'hameçonnage actifs et produit apps/web/public/threats/hosts.bin
 * (empreintes triées, voir src/threats.ts) et hosts.json (date, nombre, sources).
 * Lancé à chaque déploiement ; un échec réseau ne bloque jamais le build (liste vide).
 *
 * Sources (licences libres) :
 *  - phishunt.io, CC0 1.0 (agrège OpenPhish, PhishTank, Google Safe Browsing, urlscan…)
 *  - Phishing.Database (github.com/Phishing-Database), MIT — filtrée sur les marques et mots-clés suivis par ProofGuard
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadBundledRules } from "@proofguard/rules";
import { buildThreatList, normalizeHost } from "../src/threats";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../../apps/web/public/threats");
const bundle = loadBundledRules();

// Hébergeurs partagés : leur nom d'hôte sert tout le monde, on ne le bloque jamais en entier.
const SHARED = new Set([
  "sites.google.com", "docs.google.com", "drive.google.com", "forms.gle", "storage.googleapis.com", "firebasestorage.googleapis.com",
  "github.com", "raw.githubusercontent.com", "gist.github.com", "dropbox.com", "dl.dropboxusercontent.com", "ipfs.io", "t.me", "wa.me",
  "onedrive.live.com", "1drv.ms", "sharepoint.com", "notion.so", "canva.com", "linktr.ee", "bit.ly", "tinyurl.com", "web.app",
  "vercel.app", "netlify.app", "pages.dev", "workers.dev", "github.io", "weebly.com", "wixsite.com", "webflow.io", "glitch.me", "repl.co",
]);
const official = (h: string) =>
  bundle.brands.some((b) => b.domains.some((d) => h === d || h.endsWith(`.${d}`))) ||
  bundle.officialSuffixes.some((s) => h === s || h.endsWith(`.${s}`));

const labels = [...new Set(bundle.brands.flatMap((b) => b.labels).map((l) => l.replace(/-/g, "")).filter((l) => l.length >= 4))];
const words = bundle.urlKeywords.filter((w) => w.length >= 5);
const relevant = new RegExp(labels.concat(words).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"));

async function text(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "user-agent": "ProofGuard-blocklist/1.0 (+https://www.proofguard.fr)" }, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${url} : HTTP ${res.status}`);
  return res.text();
}
const lines = (t: string) => t.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));

const hosts = new Set<string>();
const sources: { name: string; url: string; licence: string; count: number }[] = [];
const add = (name: string, url: string, licence: string, list: string[]) => {
  let n = 0;
  for (const raw of list) {
    const h = normalizeHost(raw.replace(/^0\.0\.0\.0\s+|^127\.0\.0\.1\s+/, "").replace(/^https?:\/\//, "").split(/[/\s]/)[0] ?? "");
    if (!h || !h.includes(".") || SHARED.has(h) || official(h)) continue;
    hosts.add(h);
    n++;
  }
  sources.push({ name, url, licence, count: n });
};

try {
  add("phishunt.io", "https://phishunt.io", "CC0 1.0", lines(await text("https://phishunt.io/blocklist/hosts.txt")));
} catch (e) {
  console.warn("phishunt indisponible :", (e as Error).message);
}
try {
  const all = lines(await text("https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt"));
  add("Phishing.Database", "https://github.com/Phishing-Database/Phishing.Database", "MIT", all.filter((d) => relevant.test(d.toLowerCase().replace(/-/g, ""))));
} catch (e) {
  console.warn("Phishing.Database indisponible :", (e as Error).message);
}

const bin = buildThreatList(hosts);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "hosts.bin"), bin);
writeFileSync(join(out, "hosts.json"), JSON.stringify({ updated: new Date().toISOString(), count: bin.length / 5, sources }, null, 1) + "\n");
console.log(`Liste anti-hameçonnage : ${bin.length / 5} sites (${(bin.length / 1024).toFixed(0)} Ko) →`, out);
