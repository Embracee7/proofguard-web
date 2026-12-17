/** Lecture locale des fichiers déposés : QR code, capture d'écran (OCR), mail .eml. Rien n'est envoyé. */
import { repairOcrText } from "@proofguard/detector/ocr";
import { prepareForOcr } from "./ocrPrep";

export type Imported = { text: string; source: "qr" | "ocr" | "eml"; notes: string[] };

async function toImageData(file: Blob) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return { data: ctx.getImageData(0, 0, c.width, c.height), canvas: c };
}

export async function readImage(file: Blob, onProgress?: (p: number) => void): Promise<Imported> {
  const { data } = await toImageData(file);
  const jsQR = (await import("jsqr")).default;
  const qr = jsQR(data.data, data.width, data.height);
  if (qr?.data) return { text: qr.data, source: "qr", notes: ["QR code lu sur ton appareil. Voici l'adresse ou le texte qu'il contient."] };
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(["fra", "eng"], 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr/",
    langPath: "/ocr/",
    workerBlobURL: false,
    logger: (m) => m.status === "recognizing text" && onProgress?.(m.progress),
  });
  try {
    const bmp = await createImageBitmap(file);
    const { data: r } = await worker.recognize(prepareForOcr(bmp));
    bmp.close();
    const text = repairOcrText(r.text);
    return { text, source: "ocr", notes: ["Texte lu sur la capture par ton appareil. Vérifie qu'il n'y a pas d'erreur de lecture."] };
  } finally {
    await worker.terminate();
  }
}

const domainOf = (addr?: string) => addr?.split("@")[1]?.toLowerCase().trim();

export async function readEml(file: Blob): Promise<Imported> {
  const PostalMime = (await import("postal-mime")).default;
  const mail = await PostalMime.parse(await file.arrayBuffer());
  const notes: string[] = [];
  const from = mail.from;
  const fromDomain = domainOf(from?.address);
  const reply = mail.replyTo?.[0]?.address;
  if (reply && domainOf(reply) !== fromDomain) notes.push(`L'adresse de réponse (${reply}) n'est pas celle de l'expéditeur (${from?.address}) : signe fréquent d'arnaque.`);
  const auth = mail.headers.filter((h) => h.key === "authentication-results").map((h) => h.value.toLowerCase()).join(" ");
  for (const k of ["spf", "dkim", "dmarc"]) if (new RegExp(`${k}=(fail|softfail|none)`).test(auth)) notes.push(`Contrôle ${k.toUpperCase()} échoué : l'expéditeur n'est peut-être pas celui qu'il prétend.`);
  if (from?.name && fromDomain && /@|\.(com|fr|net)/i.test(from.name) && !from.name.toLowerCase().includes(fromDomain)) notes.push(`Le nom affiché « ${from.name} » ne correspond pas à l'adresse réelle (${from.address}).`);
  const links = [...(mail.html ?? "").matchAll(/href=["'](https?:[^"']+)["']/gi)].map((m) => m[1]!).slice(0, 10);
  const body = (mail.text ?? (mail.html ?? "").replace(/<[^>]+>/g, " ")).replace(/\s{3,}/g, "\n\n").trim();
  const text = [`De : ${from?.name ?? ""} <${from?.address ?? ""}>`, mail.subject ? `Objet : ${mail.subject}` : "", "", body, links.length ? `\nLiens du mail :\n${[...new Set(links)].join("\n")}` : ""].join("\n").trim();
  if (!notes.length) notes.push("Mail lu sur ton appareil. Aucun problème repéré dans les en-têtes.");
  return { text, source: "eml", notes };
}
