import { test, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";
const fx = (f: string) => fileURLToPath(new URL(`./fixtures/${f}`, import.meta.url));

test("QR code : l'adresse est lue et analysée", async ({ page }) => {
  await page.goto("/verifier");
  await page.locator('input[type="file"]').setInputFiles(fx("qr.png"));
  await expect(page.locator("textarea")).toHaveValue(/colis-fr\.top/);
  await expect(page.getByText(/QR code lu/)).toBeVisible();
});

test("mail .eml : en-têtes contrôlés", async ({ page }) => {
  await page.goto("/verifier");
  await page.locator('input[type="file"]').setInputFiles(fx("faux.eml"));
  await expect(page.getByText(/adresse de réponse/)).toBeVisible();
  await expect(page.getByText(/SPF échoué/)).toBeVisible();
  await expect(page.locator("textarea")).toHaveValue(/suspendu/);
});

test("capture d'écran : le texte est lu par l'OCR", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/verifier");
  const png = await page.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 900; c.height = 260;
    const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, 900, 260);
    x.fillStyle = "#000"; x.font = "34px Arial";
    x.fillText("Votre colis est en attente.", 30, 80); x.fillText("Payez 1,99 euros de frais sous 24h", 30, 140); x.fillText("sur suivi-colis-fr.top", 30, 200);
    return c.toDataURL("image/png").split(",")[1];
  });
  await page.locator('input[type="file"]').setInputFiles({ name: "capture.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(page.locator("textarea")).toHaveValue(/colis/i, { timeout: 60_000 });
});

test("widget : sans en-tête et intégrable", async ({ page, request }) => {
  const r = await request.get("/widget");
  expect(r.headers()["content-security-policy"]).toContain("frame-ancestors *");
  expect(r.headers()["x-frame-options"]).toBeUndefined();
  const home = await request.get("/");
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  await page.goto("/widget");
  await expect(page.locator("header")).toBeHidden();
});
