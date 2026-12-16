/** Couleurs de la charte ProofGuard (brief, section 3). */
export const colors = {
  night: "#0b0f2a",
  panel: "#151b44",
  border: "#2a3270",
  pink: "#ff2d6f",
  /** Rose foncé : texte rose sur fond clair et fond des boutons avec texte blanc. */
  pinkInk: "#e0115f",
  blue: "#6c8cff",
  /** Bleu foncé : texte bleu sur fond clair (le bleu de la charte n'y est pas assez contrasté). */
  blueInk: "#3a56d4",
  white: "#ffffff",
  mist: "#f2f3fb",
  mutedOnDark: "#c4cbec",
  mutedOnLight: "#4b5275",
} as const;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Couples texte / fond utilisés dans l'interface, avec le minimum WCAG 2.2 AA exigé. */
export const usedPairs: { fg: keyof typeof colors; bg: keyof typeof colors; min: number; use: string }[] = [
  { fg: "white", bg: "night", min: 4.5, use: "texte principal sur nuit" },
  { fg: "mutedOnDark", bg: "night", min: 4.5, use: "texte secondaire sur nuit" },
  { fg: "mutedOnDark", bg: "panel", min: 4.5, use: "texte secondaire sur panneau" },
  { fg: "pink", bg: "night", min: 4.5, use: "texte rose sur nuit" },
  { fg: "pink", bg: "panel", min: 4.5, use: "texte rose sur panneau" },
  { fg: "blue", bg: "night", min: 4.5, use: "texte bleu sur nuit" },
  { fg: "blue", bg: "panel", min: 4.5, use: "texte bleu sur panneau" },
  { fg: "night", bg: "white", min: 4.5, use: "texte sur blanc" },
  { fg: "mutedOnLight", bg: "white", min: 4.5, use: "texte secondaire sur blanc" },
  { fg: "mutedOnLight", bg: "mist", min: 4.5, use: "texte secondaire sur gris clair" },
  { fg: "pinkInk", bg: "white", min: 4.5, use: "texte rose sur blanc" },
  { fg: "blueInk", bg: "white", min: 4.5, use: "texte bleu sur blanc" },
  { fg: "white", bg: "pinkInk", min: 4.5, use: "bouton principal" },
  { fg: "night", bg: "pink", min: 4.5, use: "texte sur bloc rose" },
  { fg: "night", bg: "blue", min: 4.5, use: "texte sur bloc bleu" },
  { fg: "border", bg: "night", min: 1, use: "bordure décorative" },
];
