/**
 * Alertes du moment : lit les flux officiels, garde ce qui concerne les arnaques visant le grand public,
 * et demande à Claude des fiches courtes en langage simple (FR + EN), fondées uniquement sur la source.
 * Écrit content/alerts.json (versionné). Lancé chaque jour par .github/workflows/alerts.yml.
 *
 * Deux moteurs possibles :
 *  - Ollama (gratuit, par défaut) : OLLAMA_HOST (http://127.0.0.1:11434), OLLAMA_MODEL (qwen3:4b)
 *      node scripts/update-alerts.mjs
 *  - Claude, si ANTHROPIC_API_KEY est défini (meilleure qualité, payant)
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const OUT = new URL("../content/alerts.json", import.meta.url);
const FEEDS = [
  { name: "Cybermalveillance.gouv.fr", url: "https://www.cybermalveillance.gouv.fr/feed/atom-flux-actualites" },
  { name: "DGCCRF", url: "https://www.economie.gouv.fr/dgccrf/rss" },
];
const MAX_AGE_DAYS = 60;
const KEEP = 40;
// Publications sans rapport avec les arnaques du quotidien, écartées sans appeler Claude.
const SKIP = /^(amende de|transaction pénale)|sanctionne la société|étiquet|lettres d.information|alertecyber|failles? de sécurité/i;
const UA = { "user-agent": "ProofGuard-alertes/1.0 (+https://www.proofguard.fr)" };

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&rsquo;|&#8217;/g, "’")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8230;/g, "…")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
const tag = (block, name) => block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? "";

function parseFeed(xml, source) {
  const blocks = [...xml.matchAll(/<(entry|item)>([\s\S]*?)<\/\1>/g)].map((m) => m[2]);
  return blocks.map((b) => {
    const link = b.match(/<link[^>]*href="([^"]+)"/)?.[1] ?? decode(tag(b, "link"));
    const date = new Date((decode(tag(b, "published")) || decode(tag(b, "pubDate")) || decode(tag(b, "updated"))).replace(" ", "T"));
    return { source, url: link.trim(), title: decode(tag(b, "title")), summary: decode(tag(b, "summary") || tag(b, "description")), date };
  });
}

async function get(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${url} : HTTP ${res.status}`);
  return res.text();
}
async function pageText(url) {
  try {
    const html = await get(url);
    const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? html;
    return decode(main.replace(/<(script|style|nav|footer|header)[\s\S]*?<\/\1>/g, " ")).slice(0, 7000);
  } catch {
    return "";
  }
}

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : { updated: null, items: [], seen: [] };
const seen = new Set(previous.seen ?? []);
const cutoff = Date.now() - MAX_AGE_DAYS * 86_400_000;

const candidates = [];
for (const f of FEEDS) {
  try {
    for (const it of parseFeed(await get(f.url), f.name)) {
      if (SKIP.test(it.title)) {
        seen.add(it.url);
        continue;
      }
      if (!it.url || seen.has(it.url) || Number.isNaN(it.date.getTime()) || it.date.getTime() < cutoff) continue;
      candidates.push(it);
    }
  } catch (e) {
    console.warn(`${f.name} indisponible :`, e.message);
  }
}
if (!candidates.length) {
  console.log("Aucune nouvelle publication.");
  process.exit(0);
}
for (const c of candidates) c.text = await pageText(c.url);
if (process.env.DRY_RUN) {
  for (const c of candidates) console.log(c.date.toISOString().slice(0, 10), c.source, "|", c.title, "|", c.text.length, "car.");
  process.exit(0);
}

const Alert = z.object({
  source_url: z.string(),
  relevant: z.boolean(),
  category: z.enum([
    "colis", "compte-bloque", "faux-conseiller-bancaire", "arnaque-au-proche", "organisme-officiel", "amende-peage",
    "faux-gain-remboursement", "faux-support-technique", "sextorsion", "faux-recrutement", "faux-site-vente",
    "faux-placement-crypto", "faux-acheteur-vendeur", "renovation-energetique", "autre",
  ]),
  title_fr: z.string(),
  title_en: z.string(),
  summary_fr: z.string(),
  summary_en: z.string(),
  signs_fr: z.array(z.string()),
  signs_en: z.array(z.string()),
  todo_fr: z.array(z.string()),
  todo_en: z.array(z.string()),
});
const Output = z.object({ alerts: z.array(Alert) });

const system = `Tu rédiges les « Alertes du moment » de ProofGuard, un site gratuit qui aide le grand public (souvent âgé ou peu à l'aise avec le numérique) à repérer les arnaques.
Pour chaque publication officielle fournie :
- relevant = true seulement si elle décrit une arnaque, une fraude ou une campagne d'hameçonnage qui vise des particuliers et contre laquelle on peut donner des réflexes concrets. Les sanctions contre des entreprises, les études, les lettres d'information et les sujets sans arnaque sont relevant = false (remplis quand même les autres champs, brièvement).
- N'utilise que les faits présents dans la source. N'invente ni chiffre, ni marque, ni numéro, ni date. Si la source est vague, reste général.
- Français : tutoiement obligatoire (« ton compte », « ne clique pas », jamais « vous »), phrases courtes, mots simples. Titre de 8 mots maximum qui dit ce qu'il faut craindre (ex. « Faux SMS de l'Assurance maladie sur la carte Vitale »). Résumé de 2 phrases maximum.
- signs : 2 à 4 indices pour reconnaître l'arnaque. todo : 2 à 4 gestes concrets (ne pas cliquer, appeler sa banque, signaler au 33700 ou sur internet-signalement.gouv.fr, etc.) cohérents avec la source.
- Anglais : traduction fidèle et naturelle des mêmes contenus.
- source_url : recopie exactement l'URL donnée.`;

const userText = (c, max) =>
  `URL : ${c.url}\nSource : ${c.source}\nDate : ${c.date.toISOString().slice(0, 10)}\nTitre : ${c.title}\nRésumé : ${c.summary}\nTexte de la page :\n${(c.text || "(indisponible)").slice(0, max)}`;

async function withClaude() {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(Output) },
    system,
    messages: [{ role: "user", content: candidates.map((c, i) => `### Publication ${i + 1}\n${userText(c, 7000)}`).join("\n\n") }],
  });
  if (response.stop_reason === "refusal" || !response.parsed_output) throw new Error(`réponse inexploitable (${response.stop_reason})`);
  return response.parsed_output.alerts;
}

// Petit modèle local : une publication à la fois, sortie contrainte par le schéma JSON.
async function withOllama() {
  const host = (process.env.OLLAMA_HOST ?? "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL ?? "qwen3:4b";
  const schema = z.toJSONSchema(Alert);
  const out = [];
  for (const c of candidates) {
    try {
      const res = await fetch(`${host}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          model,
          stream: false,
          think: false,
          format: schema,
          options: { temperature: 0.2, num_ctx: 8192 },
          messages: [
            { role: "system", content: system + "\nRéponds uniquement avec l'objet JSON demandé, pour cette seule publication." },
            { role: "user", content: userText(c, 4500) },
          ],
        }),
        signal: AbortSignal.timeout(20 * 60_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text()}`);
      const parsed = Alert.safeParse(JSON.parse((await res.json()).message.content));
      if (!parsed.success) throw new Error("JSON hors schéma");
      out.push({ ...parsed.data, source_url: c.url });
      console.log(`✓ ${c.title.slice(0, 70)} → ${parsed.data.relevant ? "alerte" : "écartée"}`);
    } catch (e) {
      console.warn(`✗ ${c.title.slice(0, 70)} : ${e.message}`);
    }
  }
  return out;
}

let generated;
try {
  generated = process.env.ANTHROPIC_API_KEY ? await withClaude() : await withOllama();
} catch (e) {
  console.error("Génération impossible :", e.message);
  process.exit(1);
}

const byUrl = new Map(candidates.map((c) => [c.url, c]));
const fresh = [];
for (const a of generated) {
  const c = byUrl.get(a.source_url);
  if (!c) continue;
  seen.add(c.url);
  if (!a.relevant) continue;
  const { source_url, relevant, ...fields } = a;
  fresh.push({
    id: createHash("sha256").update(c.url).digest("hex").slice(0, 12),
    date: c.date.toISOString().slice(0, 10),
    source: { name: c.source, url: c.url, title: c.title },
    ...fields,
  });
}

const items = [...fresh, ...previous.items].sort((x, y) => y.date.localeCompare(x.date)).slice(0, KEEP);
writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString(), items, seen: [...seen].slice(-500) }, null, 1) + "\n");
console.log(`${fresh.length} nouvelle(s) alerte(s) sur ${candidates.length} publication(s) lues ; ${items.length} au total.`);
