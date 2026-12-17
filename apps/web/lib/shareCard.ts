import type { AnalysisResult } from "@proofguard/shared";

/** Carte image « demander l'avis d'un proche » : score, verdict et passages repérés (le reste du message n'apparaît pas). */
export async function makeShareCard(result: AnalysisResult, levelLabel: string): Promise<Blob> {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  await document.fonts.ready;
  const display = getComputedStyle(document.body).getPropertyValue("--font-space-grotesk") || "sans-serif";
  const sans = getComputedStyle(document.body).getPropertyValue("--font-inter") || "sans-serif";
  x.fillStyle = "#0b0f2a"; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W * 0.85, 120, 0, W * 0.85, 120, 700);
  g.addColorStop(0, "rgba(255,45,111,0.35)"); g.addColorStop(1, "rgba(255,45,111,0)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);

  const wrap = (t: string, max: number, font: string) => {
    x.font = font;
    const out: string[] = []; let line = "";
    for (const w of t.split(/\s+/)) { const tr = line ? `${line} ${w}` : w; if (x.measureText(tr).width > max && line) { out.push(line); line = w; } else line = tr; }
    if (line) out.push(line);
    return out;
  };

  x.fillStyle = "#ff2d6f"; x.font = `700 44px ${display}`; x.fillText("ProofGuard", 80, 120);
  x.fillStyle = "#c4cbec"; x.font = `500 30px ${sans}`; x.fillText("Tu en penses quoi ? Voici l'analyse de ce message :", 80, 180);

  // Jauge
  const cx = 230, cy = 400, r = 130;
  x.lineWidth = 28; x.strokeStyle = "#2a3270"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = result.score >= 35 ? "#ff2d6f" : "#6c8cff"; x.lineCap = "round";
  x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * result.score) / 100); x.stroke();
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `700 96px ${display}`; x.fillText(String(result.score), cx, cy + 32);
  x.textAlign = "left";
  let y = 330;
  for (const l of wrap(levelLabel, 560, `700 56px ${display}`)) { x.fillText(l, 420, y); y += 66; }

  y = 620;
  x.fillStyle = "#fff";
  for (const l of wrap(result.headline, W - 160, `500 38px ${sans}`).slice(0, 5)) { x.fillText(l, 80, y); y += 54; }

  const excerpts = [...new Set(result.signals.map((s) => s.excerpt).filter(Boolean) as string[])].slice(0, 4);
  if (excerpts.length) {
    y += 30; x.fillStyle = "#6c8cff"; x.font = `600 28px ${sans}`; x.fillText("PASSAGES SUSPECTS", 80, y); y += 30;
    for (const e of excerpts) {
      const lines = wrap(`« ${e.slice(0, 90)} »`, W - 200, `600 32px ${sans}`).slice(0, 2);
      const h = lines.length * 44 + 28;
      x.fillStyle = "#ff2d6f"; x.beginPath(); x.roundRect(80, y, W - 160, h, 18); x.fill();
      x.fillStyle = "#0b0f2a"; let ly = y + 50; for (const l of lines) { x.fillText(l, 104, ly); ly += 44; }
      y += h + 16;
      if (y > H - 200) break;
    }
  }
  x.fillStyle = "#c4cbec"; x.font = `500 28px ${sans}`;
  x.fillText("Vérifie toi aussi un message, gratuitement et sans rien envoyer :", 80, H - 110);
  x.fillStyle = "#fff"; x.font = `700 36px ${display}`; x.fillText(window.location.host, 80, H - 60);
  return new Promise((res) => c.toBlob((b) => res(b!), "image/png"));
}
