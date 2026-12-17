import { describe, expect, it } from "vitest";
import { defang } from "@proofguard/shared";
import { loadBundledRules, RulesBundleSchema, validateBundle } from "@proofguard/rules";
import { editDistance, getDefaultDetector, verifyRulesHash } from "../src/index";

const d = getDefaultDetector();
const fr = (t: string) => d.analyze(t, { locale: "fr" });
const en = (t: string) => d.analyze(t, { locale: "en" });

describe("règles", () => {
  it("le paquet est valide et sans motif dangereux", () => {
    const bundle = RulesBundleSchema.parse(loadBundledRules());
    expect(validateBundle(bundle)).toEqual([]);
  });

  it("aucun motif ne s'emballe sur un texte piège (anti-ReDoS)", () => {
    const bundle = loadBundledRules();
    const evil = ("a".repeat(30) + " ").repeat(600) + "!".repeat(2000);
    for (const r of bundle.rules)
      for (const p of r.patterns) {
        const t = performance.now();
        evil.match(new RegExp(p, "g"));
        expect(performance.now() - t, `${r.id} : ${p}`).toBeLessThan(50);
      }
  });

  it("vérifie l'empreinte d'un paquet téléchargé", async () => {
    const json = JSON.stringify({ a: 1 });
    expect(await verifyRulesHash(json, "015abd7f5cc57a2dd94b7590f04ad8084273905ee33ec5cebeae62276a97f862")).toBe(true);
    expect(await verifyRulesHash(json, "00")).toBe(false);
  });
});

describe("critères de réussite du brief", () => {
  it("faux SMS de colis : score ≥ 60, explication, fiche liée", () => {
    const r = fr("La Poste : votre colis est en attente, des frais de 1,99 € sont à régler sous 24h : https://laposte-suivi.info/r?id=88");
    expect(r.score).toBeGreaterThanOrEqual(60);
    expect(r.level).toBe("scam");
    expect(r.scamType).toBe("colis");
    expect(r.headline).toContain("1,99 €");
    expect(r.headline).toContain("La Poste");
    expect(r.highlights.length).toBeGreaterThan(2);
    expect(r.durationMs).toBeLessThan(100);
  });

  it("message normal entre amis : score < 15 et aucun surlignage", () => {
    const r = fr("Coucou ! On se retrouve toujours à 19h au resto ce soir ? Je prends le pain en passant 😊");
    expect(r.score).toBeLessThan(15);
    expect(r.highlights).toEqual([]);
    expect(r.level).toBe("none");
  });

  it("code 2FA légitime : pas d'alerte", () => {
    expect(fr("Votre code de connexion est 482913. Ne le communiquez à personne.").score).toBeLessThan(15);
    expect(en("Your verification code is 482913. Never share this code with anyone.").score).toBeLessThan(15);
  });

  it("faux conseiller bancaire par téléphone", () => {
    const r = fr("Bonjour, service fraude de votre banque. Une opération suspecte est en cours. Ne raccrochez pas, lisez-moi le code que vous allez recevoir pour l'annuler.");
    expect(r.score).toBeGreaterThanOrEqual(60);
    expect(r.scamType).toBe("faux-conseiller-bancaire");
  });

  it("arnaque au proche en anglais", () => {
    const r = en("Hi Mum, this is my new number, my phone broke. Can you pay a bill for me today? I'll pay you back tomorrow x");
    expect(r.score).toBeGreaterThanOrEqual(35);
    expect(r.scamType).toBe("arnaque-au-proche");
  });
});

describe("liens", () => {
  it("désamorce l'affichage", () => {
    expect(defang("https://laposte-suivi.info/r?id=1")).toBe("laposte-suivi[.]info/r?id=1");
  });

  it("repère un domaine sosie", () => {
    const r = d.analyze("https://amaz0n.fr/login", { locale: "fr", kind: "url" });
    expect(r.signals.map((s) => s.id)).toContain("url_lookalike");
    expect(r.score).toBeGreaterThanOrEqual(35);
  });

  it("repère un faux début d'adresse", () => {
    const r = d.analyze("http://laposte.fr.suivi-colis.top/a", { locale: "fr", kind: "url" });
    expect(r.signals.map((s) => s.id)).toContain("url_subdomain_cascade");
  });

  it("repère des lettres cyrilliques", () => {
    const r = d.analyze("https://pаypal.com/verify", { locale: "en", kind: "url" });
    expect(r.signals.map((s) => s.id)).toContain("url_homoglyph");
  });

  it("repère le @ trompeur", () => {
    const r = d.analyze("http://paypal.com@evil-site.xyz/", { locale: "en", kind: "url" });
    expect(r.signals.map((s) => s.id)).toContain("url_at_sign");
  });

  it("ne signale pas le vrai site", () => {
    const r = d.analyze("https://www.laposte.fr/outils/suivre-vos-envois", { locale: "fr", kind: "url" });
    expect(r.score).toBeLessThan(15);
  });

  it("ne prend pas un nom de fichier pour un lien", () => {
    const r = fr("Je t'envoie le fichier rapport.pdf et la photo IMG_2034.jpg demain");
    expect(r.entities.filter((e) => e.kind === "url")).toEqual([]);
  });

  it("distance d'édition", () => {
    expect(editDistance("paypa1", "paypal")).toBe(1);
    expect(editDistance("amzaon", "amazon")).toBe(1);
  });
});

describe("numéros et entités", () => {
  it("numéro de démarchage Arcep", () => {
    const r = d.analyze("0162 12 34 56", { locale: "fr", kind: "phone" });
    expect(r.signals.map((s) => s.id)).toContain("phone_telemarketing");
  });

  it("numéro surtaxé", () => {
    const r = d.analyze("08 99 23 45 67", { locale: "fr", kind: "phone" });
    expect(r.signals.map((s) => s.id)).toContain("phone_premium");
  });

  it("IBAN valide masqué à l'affichage", () => {
    const r = fr("Merci de faire le virement sur FR76 3000 6000 0112 3456 7890 189");
    const iban = r.entities.find((e) => e.kind === "iban");
    expect(iban?.display).toBe("FR76 •••• 0189");
  });

  it("surlignages reportés sur le texte d'origine malgré accents et espaces", () => {
    const text = "Votre   compte   a été  BLOQUÉ !";
    const r = fr(text);
    const h = r.highlights[0]!;
    expect(text.slice(h.start, h.end).toLowerCase()).toContain("bloqu");
  });
});

import { repairOcrText } from "../src/ocr";

describe("captures d'écran (OCR)", () => {
  it("recolle une adresse coupée et retire l'interface", () => {
    const t = repairOcrText("14:32 lll 4G\nSMS/MMS\nAujourd'hui 14:31\nMettez à jour vos informations: espace-sante-\nmaj.com\nSMS/MMS");
    expect(t).toContain("espace-sante-maj.com");
    expect(t).not.toMatch(/SMS\/MMS|14:31/);
  });
  it("rétablit le point et l'arobase perdus", () => {
    expect(repairOcrText("Confirmez ici : chrono-pay top")).toContain("chrono-pay.top");
    expect(repairOcrText("De : <noreply @notif-service.com>")).toContain("noreply@notif-service.com");
    expect(repairOcrText("Le prix est 12 com")).toBe("Le prix est 12 com");
  });
});

describe("arnaques sans lien visible (mails en capture)", () => {
  const d = getDefaultDetector();
  it.each([
    "Apple\nVotre identifiant Apple a été verrouillé pour des raisons de sécurité\nUne connexion inhabituelle a été détectée. Pour déverrouiller votre compte, vérifiez votre identité.\nVérifier maintenant",
    "Netflix\nVotre abonnement est suspendu\nNous n'avons pas pu valider vos informations de facturation, nous suspendrons donc votre abonnement si nous ne recevons pas de réponse dans les 48 heures.\nMETTRE À JOUR LE PAIEMENT",
    "Bonjour, l'article est toujours disponible ? Je vous paie via Leboncoin livraison, vous recevrez un lien pour encaisser l'argent, il faudra entrer votre carte bancaire",
  ])("%s", (text) => {
    expect(d.analyze(text, { locale: "fr" }).score).toBeGreaterThanOrEqual(35);
  });
  it("un expéditeur sans rapport avec la marque est signalé", () => {
    const r = d.analyze("PayPal\nDe : service <noreply@notif-service-client.com>\nYour account has been limited.", { locale: "en" });
    expect(r.signals.map((s) => s.family)).toContain("email_sender_mismatch");
  });
});

import { buildThreatList, makeThreatChecker } from "../src/threats";

describe("liste locale de sites d'hameçonnage", () => {
  it("reconnaît un site listé, ignore les autres et les sites officiels", () => {
    const check = makeThreatChecker(buildThreatList(["ameli-remboursement-carte.com", "www.chrono-pay.top", "laposte.fr"]));
    expect(check("chrono-pay.top")).toBe(true);
    expect(check("lemonde.fr")).toBe(false);
    const d = getDefaultDetector();
    d.setThreatChecker(check, "17/12/2026");
    const r = d.analyze("Voici le lien https://ameli-remboursement-carte.com/x", { locale: "fr" });
    expect(r.signals.map((s) => s.family)).toContain("url_known_phish");
    const ok = d.analyze("Suivi sur https://www.laposte.fr/outils", { locale: "fr" });
    expect(ok.signals.map((s) => s.family)).not.toContain("url_known_phish");
    d.setThreatChecker(null);
  });
});
