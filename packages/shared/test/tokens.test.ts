import { describe, expect, it } from "vitest";
import { colors, contrast, usedPairs } from "../src/tokens";

describe("contrastes WCAG 2.2 AA", () => {
  for (const p of usedPairs) {
    it(`${p.use} (${p.fg} / ${p.bg})`, () => {
      expect(contrast(colors[p.fg], colors[p.bg])).toBeGreaterThanOrEqual(p.min);
    });
  }
  it("pas de texte rose sur gris clair : contraste insuffisant", () => {
    expect(contrast(colors.pinkInk, colors.mist)).toBeLessThan(4.5);
  });
  it("le blanc sur le rose vif n'est pas assez contrasté (d'où pinkInk)", () => {
    expect(contrast(colors.white, colors.pink)).toBeLessThan(4.5);
  });
});
