/**
 * Repli du texte pour la détection : minuscules, sans accents, confusables remplacés,
 * caractères invisibles supprimés, espaces fusionnés, apostrophes et tirets unifiés.
 * `map[i]` donne l'indice, dans le texte d'origine, du caractère qui a produit `folded[i]` :
 * les surlignages sont ainsi reportés exactement sur ce que l'utilisateur a collé.
 */
export interface Folded {
  folded: string;
  map: number[];
}

const INVISIBLE = /[­͏؜ᅟᅠ឴឵᠋-᠎​-‏‪-‮⁠-⁯︀-️﻿]/;
const APOSTROPHES = /[‘’‛′ʼ`´]/;
const DASHES = /[‐-―−]/;
const QUOTES = /[“”«»„]/;
const SPACE = /\s/;

export function foldText(input: string, confusables: Record<string, string>): Folded {
  let folded = "";
  const map: number[] = [];
  let lastWasSpace = true; // supprime les espaces de tête
  let i = 0;
  for (const ch of input) {
    const index = i;
    i += ch.length;
    if (INVISIBLE.test(ch)) continue;
    if (SPACE.test(ch)) {
      if (!lastWasSpace) {
        folded += " ";
        map.push(index);
        lastWasSpace = true;
      }
      continue;
    }
    lastWasSpace = false;
    let out: string;
    if (APOSTROPHES.test(ch)) out = "'";
    else if (DASHES.test(ch)) out = "-";
    else if (QUOTES.test(ch)) out = '"';
    else {
      const lower = ch.toLowerCase();
      out = confusables[lower] ?? lower.normalize("NFKD").replace(/[̀-ͯ]/g, "");
      if (out === "œ") out = "oe";
      else if (out === "æ") out = "ae";
      else if (out === "ß") out = "ss";
    }
    for (const c of out) {
      folded += c;
      map.push(index);
    }
  }
  if (folded.endsWith(" ")) {
    folded = folded.slice(0, -1);
    map.pop();
  }
  return { folded, map };
}

/** Reporte un intervalle [start, end) du texte replié vers le texte d'origine. */
export function toOriginalSpan(f: Folded, start: number, end: number, original: string): { start: number; end: number } {
  const s = f.map[start] ?? 0;
  const lastIdx = f.map[Math.max(start, end - 1)] ?? s;
  const cp = original.codePointAt(lastIdx) ?? 0;
  return { start: s, end: lastIdx + (cp > 0xffff ? 2 : 1) };
}
