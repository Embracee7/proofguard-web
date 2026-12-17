/**
 * Prépare une capture pour l'OCR : texte agrandi (largeur ramenée entre 1100 et 2000 px),
 * niveaux de gris, mode sombre inversé, contraste étiré. Tesseract lit bien mieux du texte
 * noir sur fond clair d'au moins 20 px de haut.
 * Gardé en une seule fonction autonome : eval/screens.ts l'exécute aussi dans Chromium.
 */
export function prepareForOcr(img: CanvasImageSource & { width: number; height: number }): HTMLCanvasElement {
  const w0 = img.width;
  const h0 = img.height;
  let scale = w0 < 1100 ? Math.min(3, 1100 / w0) : w0 > 2000 ? 2000 / w0 : 1;
  if (h0 * scale > 9000) scale = 9000 / h0;
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w0 * scale));
  c.height = Math.max(1, Math.round(h0 * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!);
    d[i] = y;
    hist[y]!++;
  }
  const n = d.length / 4;
  let acc = 0, mean = 0, lo = 0, hi = 255;
  for (let v = 0; v < 256; v++) mean += v * hist[v]!;
  mean /= n;
  for (let v = 0; v < 256; v++) { acc += hist[v]!; if (acc >= n * 0.001) { lo = v; break; } }
  acc = 0;
  for (let v = 255; v >= 0; v--) { acc += hist[v]!; if (acc >= n * 0.001) { hi = v; break; } }
  const invert = mean < 110; // mode sombre
  const span = Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    let y = Math.min(255, Math.max(0, ((d[i]! - lo) * 255) / span));
    if (invert) y = 255 - y;
    d[i] = d[i + 1] = d[i + 2] = y;
    d[i + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  return c;
}
