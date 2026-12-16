import { expect, test } from "@playwright/test";

test("fonctionne en mode avion après une première visite", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "service worker testé sur Chromium");
  await page.goto("/verifier");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Laisse le temps au service worker de mettre en cache les ressources transmises.
  await page.waitForTimeout(1500);
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(800);

  await context.setOffline(true);
  await page.reload();
  await page.getByLabel("Message à vérifier").fill("La Poste : votre colis est bloqué, réglez 1,99 € de frais sous 24h : laposte-suivi.info/r");
  await expect(page.getByRole("heading", { name: "Très probablement une arnaque" })).toBeVisible();
  await expect(page.getByText("Hors connexion : l'analyse fonctionne quand même")).toBeVisible();
  await context.setOffline(false);
});
