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

test("forsiden viser Helse Nord og kan vise hele landet", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("listitem")).toHaveCount(4);
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByRole("button", { name: "Vis hele landet" }).click();
  await expect(page.getByRole("link", { name: "Bergen" })).toBeVisible();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("valgene ligger i lenken og overlever omlasting og tilbakeknappen", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Smerter" }).click();
  await page.getByLabel("År").selectOption("2023");
  await expect(page).toHaveURL(/indikator=tonsille_smerter&aar=2023/);

  await page.reload();
  await expect(page.getByRole("button", { name: "Smerter" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("link", { name: "UNN" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Universitetssykehuset Nord-Norge HF",
  );
  await page.goBack();
  await expect(page.getByLabel("År")).toHaveValue("2023");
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

  await page.goto("/?indikator=%3Cscript%3E&aar=abc&vis=x");
  await expect(page.getByRole("button", { name: "Blødning" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("sikkerhetsheaderne er på plass", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
