import { test, expect } from "@playwright/test";

test("jeu : une partie complète donne un score", async ({ page }) => {
  await page.goto("/jeu");
  await page.getByRole("button", { name: /Partie rapide/ }).click();
  for (let i = 0; i < 10; i++) {
    await page.getByRole("button", { name: "Arnaque", exact: true }).click();
    await page.getByRole("button", { name: /Message suivant|Voir mon score/ }).click();
  }
  await expect(page.getByText(/\/10/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Défier mes proches/ })).toBeVisible();
});

test("urgence : un virement donne l'action de rappel des fonds", async ({ page }) => {
  await page.goto("/urgence");
  await page.getByRole("button", { name: /J'ai fait un virement/ }).click();
  await page.getByRole("button", { name: /Voir quoi faire/ }).click();
  await expect(page.getByText("Demande le rappel du virement")).toBeVisible();
  await page.getByRole("button", { name: /Préparer mon dossier/ }).click();
  await expect(page.getByText("Contestation auprès de ma banque")).toBeVisible();
});

test("fiche : le bouton de test ouvre le vérificateur avec l'exemple", async ({ page }) => {
  await page.goto("/arnaques/colis");
  await page.getByRole("link", { name: /Tester dans le vérificateur/ }).click();
  await expect(page).toHaveURL(/\/verifier/);
  await expect(page.locator("textarea").first()).toHaveValue(/colis/);
});
