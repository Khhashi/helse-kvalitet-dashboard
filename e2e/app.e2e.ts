import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

// Fanger også ressurser som Content Security Policy blokkerer.
const errors: string[] = [];

test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) errors.push(message.text());
  });
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

const rows = (page: Page) => page.locator("tbody tr");

async function readScores(page: Page) {
  const texts = await rows(page).locator("td:nth-child(2)").allTextContents();
  return texts.map((text) => parseFloat(text.replace(",", ".")));
}

test("viser alle sykehus, også på den smaleste mobilen", async ({ page }) => {
  await page.goto("/");
  await expect(rows(page)).toHaveCount(18);
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 700 });
  // Det lengste navnet har bare tall til og med 2023.
  await page.getByLabel("År").selectOption("2023");
  await expect(rows(page)).toHaveCount(19);
  await expectNoSidewaysScroll(page);
});

test("søker på navn, filtrerer på år og åpner et sykehus", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("År").selectOption("2023");
  await page.getByLabel("Søk etter sykehus eller by").fill("oslo");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).locator("td:last-child")).toHaveText("2023");

  await page.getByLabel("Søk etter sykehus eller by").fill("xyz");
  await expect(page.getByText("Ingen treff")).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel("Søk etter sykehus eller by").fill("universitetssykehuset");
  await rows(page).getByRole("link", { name: "UNN" }).click();
  await expect(page).toHaveURL(/\/hospital\/UNN/);
  await page.goBack();
  await expect(page.getByLabel("År")).toHaveValue("2023");
});

test("sorterer på resultat, med det beste først", async ({ page }) => {
  await page.goto("/");
  let scores = await readScores(page);
  expect(scores).toEqual(scores.toSorted((a, b) => a - b));
  await page.getByRole("button", { name: "Resultat" }).click();
  scores = await readScores(page);
  expect(scores).toEqual(scores.toSorted((a, b) => b - a));

  // Her er høy andel bra, så rekkefølgen snus.
  await page.goto("/");
  await page.getByRole("button", { name: "Kvitt plagene" }).click();
  scores = await readScores(page);
  expect(scores).toEqual(scores.toSorted((a, b) => b - a));
});

test("detaljsiden er tilgjengelig, også med alle tallene åpne", async ({ page }) => {
  await page.goto("/hospital/UNN%20HF");
  await page.getByText("Flere tall").first().click();
  await expect(page.getByRole("columnheader", { name: "Usikkerhet" }).first()).toBeVisible();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("ukjente adresser gir 404, og ukjente valg gir standardvisningen", async ({ page }) => {
  expect((await page.goto("/hospital/finnes-ikke"))?.status()).toBe(404);

  await page.goto("/?sykehus=%3Cscript%3E");
  await expect(rows(page)).toHaveCount(18);
});

test("sikkerhetsheaderne er på plass", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
