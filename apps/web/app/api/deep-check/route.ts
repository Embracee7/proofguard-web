/**
 * Vérification approfondie, facultative : le navigateur n'appelle cette route que si la personne clique
 * sur le bouton. Les adresses sont transmises à Google Safe Browsing et à URLhaus (abuse.ch), puis oubliées :
 * rien n'est enregistré ni journalisé ici.
 * Variables d'environnement : GOOGLE_SAFE_BROWSING_API_KEY, URLHAUS_AUTH_KEY (l'une ou l'autre suffit).
 */
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GOOGLE_KEY = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
const URLHAUS_KEY = process.env.URLHAUS_AUTH_KEY;
const MAX_URLS = 5;

// Limite simple par adresse IP (au mieux, par instance) : 20 vérifications / 10 min.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

function normalize(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length > 2048) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  try {
    const u = new URL(withScheme);
    if (!["http:", "https:"].includes(u.protocol) || !u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

async function google(urls: string[]): Promise<Map<string, string[]> | null> {
  if (!GOOGLE_KEY) return null;
  const res = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(GOOGLE_KEY)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      client: { clientId: "proofguard", clientVersion: "1.0" },
      threatInfo: {
        threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
        platformTypes: ["ANY_PLATFORM"],
        threatEntryTypes: ["URL"],
        threatEntries: urls.map((url) => ({ url })),
      },
    }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`google ${res.status}`);
  const data = (await res.json()) as { matches?: { threat: { url: string }; threatType: string }[] };
  const out = new Map<string, string[]>();
  for (const m of data.matches ?? []) out.set(m.threat.url, [...(out.get(m.threat.url) ?? []), m.threatType]);
  return out;
}

async function urlhaus(url: string): Promise<{ status: string; threat: string | null } | null> {
  if (!URLHAUS_KEY) return null;
  const res = await fetch("https://urlhaus-api.abuse.ch/v1/url/", {
    method: "POST",
    headers: { "Auth-Key": URLHAUS_KEY, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ url }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`urlhaus ${res.status}`);
  const data = (await res.json()) as { query_status: string; url_status?: string; threat?: string };
  if (data.query_status !== "ok") return { status: "unknown", threat: null };
  return { status: data.url_status ?? "unknown", threat: data.threat ?? null };
}

export function GET() {
  return NextResponse.json({ enabled: Boolean(GOOGLE_KEY || URLHAUS_KEY), google: Boolean(GOOGLE_KEY), urlhaus: Boolean(URLHAUS_KEY) });
}

export async function POST(req: Request) {
  if (!GOOGLE_KEY && !URLHAUS_KEY) return NextResponse.json({ error: "disabled" }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = (await req.json().catch(() => null)) as { urls?: unknown } | null;
  const urls = [...new Set((Array.isArray(body?.urls) ? body!.urls : []).map(normalize).filter((u): u is string => Boolean(u)))].slice(0, MAX_URLS);
  if (!urls.length) return NextResponse.json({ error: "no_url" }, { status: 400 });

  const [g, ...uh] = await Promise.allSettled([google(urls), ...urls.map(urlhaus)]);
  const gm = g.status === "fulfilled" ? g.value : null;
  const results = urls.map((url, i) => {
    const u = uh[i];
    return {
      url,
      google: gm ? (gm.get(url) ?? []) : null,
      urlhaus: u?.status === "fulfilled" ? u.value : null,
    };
  });
  return NextResponse.json(
    { checkedAt: new Date().toISOString(), sources: { google: gm !== null, urlhaus: uh.some((x) => x.status === "fulfilled" && x.value) }, results },
    { headers: { "cache-control": "no-store" } },
  );
}
