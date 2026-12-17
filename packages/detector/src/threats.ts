/**
 * Liste locale de sites d'hameçonnage connus. Chaque hôte est réduit à une empreinte de 5 octets
 * (deux FNV-1a 32 bits) : la liste reste petite et se vérifie dans le navigateur, sans rien envoyer.
 * Probabilité de fausse alerte par hôte vérifié : environ 1 sur 16 millions par tranche de 60 000 entrées.
 */
export const THREAT_BYTES = 5;

function fnv(s: string, seed: number): number {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function normalizeHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
}

/** Empreinte d'un hôte, 5 octets. */
export function threatKey(host: string): Uint8Array {
  const h = normalizeHost(host);
  const a = fnv(h, 0x811c9dc5);
  const b = fnv(h, 0x9e3779b9);
  return new Uint8Array([a >>> 24, (a >>> 16) & 255, (a >>> 8) & 255, a & 255, b & 255]);
}

function cmp(buf: Uint8Array, i: number, key: Uint8Array): number {
  for (let k = 0; k < THREAT_BYTES; k++) {
    const d = buf[i * THREAT_BYTES + k]! - key[k]!;
    if (d) return d;
  }
  return 0;
}

/** Recherche dichotomique dans une liste triée d'empreintes. */
export function makeThreatChecker(sorted: Uint8Array): (host: string) => boolean {
  const n = Math.floor(sorted.length / THREAT_BYTES);
  return (host) => {
    const key = threatKey(host);
    let lo = 0, hi = n - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const c = cmp(sorted, mid, key);
      if (c === 0) return true;
      if (c < 0) lo = mid + 1;
      else hi = mid - 1;
    }
    return false;
  };
}

/** Construit la liste binaire triée (utilisé au déploiement). */
export function buildThreatList(hosts: Iterable<string>): Uint8Array {
  const keys = new Map<string, Uint8Array>();
  for (const h of hosts) {
    const k = threatKey(h);
    keys.set(Array.from(k).join(","), k);
  }
  const arr = [...keys.values()].sort((x, y) => {
    for (let i = 0; i < THREAT_BYTES; i++) if (x[i] !== y[i]) return x[i]! - y[i]!;
    return 0;
  });
  const out = new Uint8Array(arr.length * THREAT_BYTES);
  arr.forEach((k, i) => out.set(k, i * THREAT_BYTES));
  return out;
}
