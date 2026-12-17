/// <reference lib="dom" />
/**
 * Banc d'essai « captures d'écran » : chaque message du jeu wild est rendu comme une vraie capture
 * (bulle SMS iPhone clair/sombre, ou mail), réduite comme dans le navigateur, lue par Tesseract,
 * puis analysée. Compare au score du texte brut pour isoler les pertes dues à l'OCR.
 *   pnpm --filter @proofguard/detector exec tsx eval/screens.ts [--mode light|dark|mail] [--pipeline old|new] [--show]
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getDefaultDetector } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "../../../apps/web");
const req = createRequire(join(web, "package.json"));
const { chromium } = req("@playwright/test");
const { createWorker } = req("tesseract.js");
const args = process.argv.slice(2);
const arg = (k: string, d: string) => (args.includes(k) ? args[args.indexOf(k) + 1]! : d);
const modes = arg("--mode", "light,dark,mail").split(",");
const pipelineFile = arg("--pipeline", "");
const show = args.includes("--show");
const items = readFileSync(join(here, "../corpus/wild/wild.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");

function html(text: string, mode: string) {
  const dark = mode === "dark";
  const bg = dark ? "#000" : "#fff", bubble = dark ? "#262629" : "#e9e9eb", fg = dark ? "#fff" : "#000";
  if (mode === "mail")
    return `<body style="margin:0;font-family:-apple-system,Helvetica;background:#fff;color:#222;padding:24px 18px">
<div style="font-size:13px;color:#888">9:41 &nbsp; ●●●● 5G</div><h2 style="font-size:20px">${esc(text.split("\n")[0]!)}</h2>
<div style="font-size:14px;color:#555">De : service &lt;noreply@notif-service-client.com&gt;</div><hr>
<div style="font-size:15px;line-height:1.45">${esc(text.split("\n").slice(1).join("\n") || text)}</div>
<div style="margin-top:20px;background:#0a66c2;color:#fff;padding:12px;border-radius:6px;text-align:center;font-weight:600">Continuer</div></body>`;
  return `<body style="margin:0;font-family:-apple-system,Helvetica;background:${bg};color:${fg}">
<div style="display:flex;justify-content:space-between;padding:14px 26px;font-weight:600;font-size:15px"><span>14:32</span><span>▂▄▆ 4G 🔋</span></div>
<div style="text-align:center;font-size:12px;color:#888;margin-top:8px">◯<br>+33 6 39 98 12 34 &gt;</div>
<div style="text-align:center;font-size:11px;color:#888;margin:18px 0 6px">SMS/MMS<br>Aujourd'hui 14:31</div>
<div style="margin:0 60px 0 12px;background:${bubble};border-radius:18px;padding:9px 13px;font-size:16px;line-height:1.3">${esc(text).replace(/(https?:\/\/\S+|\b[\w.-]+\.(?:com|fr|info|top|org|click|co|shop|vip|win|online|xyz)(?:\/\S*)?)/g, '<u style="color:#0a84ff">$1</u>')}</div>
<div style="position:absolute;bottom:30px;left:12px;right:12px;border:1px solid #888;border-radius:18px;padding:8px 14px;color:#888">SMS/MMS</div></body>`;
}

const pipeline = pipelineFile ? await import(join(here, `pipeline-${pipelineFile}.ts`)) : null;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const worker = await createWorker(["fra", "eng"], 1, { langPath: join(web, "public/ocr"), gzip: true });
if (pipeline?.configure) await pipeline.configure(worker);
const det = getDefaultDetector();
const out = join(here, "reports/screens");
mkdirSync(out, { recursive: true });
const level = (s: number) => (s >= 60 ? "scam" : s >= 35 ? "caution" : s >= 15 ? "check" : "none");

for (const mode of modes) {
  let tp = 0, fn = 0, fp = 0, n = 0, rawTp = 0;
  for (const it of items) {
    if (mode === "mail" && it.channel !== "email") continue;
    await page.setContent(html(it.text, mode));
    const png: Buffer = await page.screenshot();
    // Même préparation que le site (ou la nouvelle, si --pipeline).
    const dataUrl: string = pipeline?.prepareInPage
      ? await page.evaluate(`(${pipeline.prepareInPage})(${JSON.stringify(png.toString("base64"))})`)
      : await page.evaluate(async (b64: string) => {
          const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
          const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
          const c = document.createElement("canvas"); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/png");
        }, png.toString("base64"));
    const buf = Buffer.from(dataUrl.split(",")[1]!, "base64");
    let { data } = await worker.recognize(buf);
    let text: string = data.text;
    if (pipeline?.cleanup) text = pipeline.cleanup(text);
    const r = det.analyze(text, { locale: it.lang, kind: "text" });
    const raw = det.analyze(it.text, { locale: it.lang, kind: "text" });
    n++;
    const flagged = r.score >= 35;
    if (it.label === "scam") { if (flagged) tp++; else fn++; if (raw.score >= 35) rawTp++; }
    else if (flagged) fp++;
    if (show && (it.label === "scam" ? !flagged : flagged)) {
      console.log(`\n✗ ${mode} ${it.id} ocr=${r.score}(${level(r.score)}) brut=${raw.score} [${r.signals.map((s) => s.family).join(",")}]\n  OCR: ${text.replace(/\n/g, " ⏎ ").slice(0, 400)}`);
    }
    writeFileSync(join(out, `${it.id}-${mode}.png`), buf);
  }
  const scams = tp + fn;
  console.log(`\n[${mode}] ${n} captures — détectées ${tp}/${scams} (${((tp / scams) * 100).toFixed(1)} %), texte brut ${rawTp}/${scams}, faux positifs ${fp}/${n - scams}`);
}
await worker.terminate();
await browser.close();
