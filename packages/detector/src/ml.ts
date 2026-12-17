/**
 * Couche statistique : régression logistique sur des mots et paires de mots hachés.
 * Elle reconnaît la « façon d'écrire » des arnaques quand aucune règle précise ne s'applique.
 * Entraînée par eval/train.ts sur le corpus de développement uniquement.
 */
export interface TextModel {
  dim: number;
  bias: number;
  /** Poids non nuls : indice → poids. */
  weights: Record<string, number>;
}

function hash(s: string, dim: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % dim;
}

/** Texte replié → indices de traits (uniques). Les nombres sont réduits à leur forme. */
export function features(folded: string, dim: number): number[] {
  const words = folded
    .replace(/https?:\/\/\S+|www\.\S+/g, " _url_ ")
    .replace(/\b[a-z0-9-]+\.(?:[a-z]{2,6})(?:\/\S*)?\b/g, " _dom_ ")
    .replace(/\d+([.,]\d+)?/g, (m) => (m.includes(",") || m.includes(".") ? " _dec_ " : m.length >= 6 ? " _longnum_ " : " _num_ "))
    .replace(/[€$£]/g, " _cur_ ")
    .split(/[^a-z_']+/)
    .filter((w) => w.length > 1 || w === "a");
  const set = new Set<number>();
  for (let i = 0; i < words.length; i++) {
    set.add(hash("w:" + words[i], dim));
    if (i + 1 < words.length) set.add(hash("b:" + words[i] + " " + words[i + 1], dim));
  }
  return [...set];
}

export function predict(model: TextModel, folded: string): number {
  const f = features(folded, model.dim);
  if (f.length === 0) return 0;
  let z = model.bias;
  for (const i of f) z += model.weights[i] ?? 0;
  // Normalisation douce par la longueur : un long texte ne s'emballe pas.
  z = model.bias + (z - model.bias) / Math.sqrt(Math.max(1, f.length / 12));
  return 1 / (1 + Math.exp(-z));
}
