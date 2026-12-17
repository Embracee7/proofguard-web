/**
 * Réparation du texte lu par OCR sur une capture d'écran, avant analyse.
 * Recolle les adresses coupées en fin de ligne, rétablit les points et arobases perdus,
 * et retire le bruit de l'interface (barre d'état, champ de saisie).
 */
const TLDS =
  "com|fr|net|org|info|top|xyz|online|shop|click|site|vip|win|live|app|co|io|me|link|cc|icu|sbs|cfd|buzz|store|club|pro|biz|eu|be|ch|ca|uk|us|de|es|it|ru|cn|tk|ml|ga|cf|gq|work|support|help|services|gouv\\.fr";
const RISKY_SPACED = new RegExp(`\\b([a-z0-9]+(?:-[a-z0-9]+)+|[a-z]+\\d[a-z0-9]*|\\d+[a-z][a-z0-9]*) (${TLDS})(?=$|[\\s/),;:!?])`, "gim");
const UI_LINE =
  /^(?:\d{1,2}[:h.]\d{2}\b.*|(?:sms\/mms|imessage|message texte|text message|messages?|rcs|chat)\s*\)?|.*(?:aujourd'hui|today|hier|yesterday)\s+\d{1,2}[:h]\d{2}.*|[()|\s]*(?:sms\/mms|imessage|message|texte)[()|\s]*)$/i;

export function repairOcrText(raw: string): string {
  let t = raw.replace(/\r/g, "");
  // Lignes d'interface (heure, « SMS/MMS », « Aujourd'hui 14:31 »…).
  t = t
    .split("\n")
    .filter((l) => !UI_LINE.test(l.trim()))
    .join("\n");
  // Barres verticales et confusions dans les adresses.
  t = t.replace(/(?<=[a-z0-9.\/-])\|(?=[a-z0-9])/gi, "l");
  // Protocoles et arobases éclatés.
  t = t.replace(/\b(https?) ?: ?\/ ?\//gi, "$1://").replace(/\bwww ?\. ?/gi, "www.");
  t = t.replace(/([a-z0-9._%+-]+) ?@ ?([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi, "$1@$2");
  // Adresse coupée en fin de ligne : « espace-sante-\nmaj.com », « laposte.\nsuivi.info », « site.com/\nabc ».
  t = t.replace(/([a-z0-9]+(?:[.-][a-z0-9]+)*[-./])[ \t]*\n+[ \t]*(?=[a-z0-9-]+(?:\.[a-z0-9-]+)*(?:\.[a-z]{2,}|\/))/gi, (m, head: string) =>
    /[./]$/.test(head) && !/\.[a-z]{2,}/i.test(head) && !/^https?/i.test(head) && !/-/.test(head) ? m : head,
  );
  // Point perdu avant l'extension : « chrono-pay top » → « chrono-pay.top ».
  t = t.replace(RISKY_SPACED, "$1.$2");
  // Espaces autour des points dans une adresse : « ameli . fr », « ameli-secure. com ».
  t = t.replace(new RegExp(`\\b([a-z0-9-]{3,}) ?\\. (${TLDS})\\b`, "gi"), "$1.$2");
  return t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
