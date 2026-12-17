import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const FAKE_PARCEL = "La Poste : votre colis est en attente. Des frais de 1,99 € sont à régler sous 24h : https://laposte-suivi.info/r?id=88";
const FRIENDS = "Coucou ! On se retrouve toujours à 19h au resto ce soir ? Je prends le pain en passant";

test("faux SMS de colis : très probablement une arnaque, surlignages et explication", async ({ page }) => {
  await page.goto("/verifier");
  await page.getByLabel("Message à vérifier").fill(FAKE_PARCEL);
  await expect(page.getByRole("heading", { name: "Très probablement une arnaque" })).toBeVisible();
  await expect(page.locator("section[aria-labelledby=result-title]").getByText(/arnaque au faux colis/)).toBeVisible();
  expect(await page.locator("mark.pg-mark").count()).toBeGreaterThanOrEqual(3);
  // Le lien est désamorcé et jamais cliquable.
  await expect(page.locator('a[href*="laposte-suivi"]')).toHaveCount(0);
  await expect(page.getByText("laposte-suivi[.]info", { exact: false }).first()).toBeVisible();
});

test("message entre amis : aucun signal, aucun surlignage", async ({ page }) => {
  await page.goto("/verifier");
  await page.getByLabel("Message à vérifier").fill(FRIENDS);
  await expect(page.getByRole("heading", { name: "Aucun signal évident" })).toBeVisible();
  await expect(page.locator("mark.pg-mark")).toHaveCount(0);
});

test("aucune requête réseau pendant l'analyse", async ({ page }) => {
  await page.goto("/verifier");
  await page.waitForLoadState("networkidle");
  const requests: { url: string; method: string; body: string }[] = [];
  page.on("request", (r) => requests.push({ url: r.url(), method: r.method(), body: r.postData() ?? "" }));
  await page.getByLabel("Message à vérifier").fill(FAKE_PARCEL);
  await expect(page.getByRole("heading", { name: "Très probablement une arnaque" })).toBeVisible();
  await page.waitForTimeout(500);
  // Seuls des préchargements de pages (GET) sont tolérés ; aucun ne doit contenir le message.
  expect(requests.filter((r) => r.method !== "GET")).toEqual([]);
  const leaks = requests.filter((r) => /laposte|1,99|colis/i.test(decodeURIComponent(r.url) + r.body));
  expect(leaks).toEqual([]);
});

test("texte transmis par le fragment d'URL (raccourci iPhone)", async ({ page }) => {
  await page.goto(`/verifier#t=${encodeURIComponent(FAKE_PARCEL)}`);
  await expect(page.getByRole("heading", { name: "Très probablement une arnaque" })).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
});

test("exemple en un clic depuis l'accueil", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Faux conseiller bancaire/ }).click();
  await expect(page.getByRole("heading", { name: "Très probablement une arnaque" })).toBeVisible();
});

test("version anglaise", async ({ page }) => {
  await page.goto("/en/check");
  await page.getByLabel("Message to check").fill("Hi Mum this is my new number, my phone broke. Can you pay a bill for me today? I'll pay you back tomorrow");
  await expect(page.getByText(/Hi Mum/).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText(/Be careful|Very likely a scam/);
});

test("numéro réservé au démarchage", async ({ page }) => {
  await page.goto("/verifier/numero");
  await page.getByLabel("Numéro de téléphone").fill("01 62 12 34 56");
  await expect(page.getByText("Numéro de démarchage")).toBeVisible();
});

test("lien sosie", async ({ page }) => {
  await page.goto("/verifier/lien");
  await page.getByLabel("Lien ou adresse du site").fill("https://amaz0n-securite.top/login");
  await expect(page.getByText(/Domaine sosie|Marque dans une adresse/).first()).toBeVisible();
});

for (const path of ["/", "/verifier", "/verifier/lien", "/verifier/numero", "/en", "/en/check", "/a-propos", "/confidentialite", "/arnaques", "/arnaques/colis", "/urgence", "/jeu", "/reflexes", "/alertes", "/en/alerts", "/kit"]) {
  test(`accessibilité axe : ${path}`, async ({ page }) => {
    await page.goto(path);
    if (path.includes("verifier") || path.includes("check")) {
      const box = page.locator("textarea, input").first();
      await box.fill(FAKE_PARCEL);
      await page.locator("mark, h2").first().waitFor();
      await page.waitForTimeout(1200); // fin des animations
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
  });
}
