import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { places } from "../src/lib/places";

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

/** Velger et sykehus fra markørene eller navnene på kartet. */
async function clickMap(page: Page, unitName: string) {
  const map = page.getByRole("group", { name: "Sammenlign helseforetak på kartet" });
  await map
    .getByRole("button", { name: new RegExp(places[unitName].town) })
    .first()
    .click();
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

const rows = (page: Page) =>
  page.getByRole("table", { name: "Resultater for helseforetak" }).locator("tbody tr");

const comparisonRows = (page: Page) =>
  page.getByRole("region", { name: "Kvalitetsdata for valgte foretak" }).locator("tbody tr");

async function readScores(page: Page) {
  const texts = await rows(page).locator("td:nth-child(2)").allTextContents();
  return texts.map((text) => parseFloat(text.replace(",", ".")));
}

test("viser alle sykehus, også på den smaleste mobilen", async ({ page, isMobile }) => {
  await page.goto("/");
  if (!isMobile) {
    const heading = page.getByRole("heading", { name: "Kvalitetsdata for helseforetak" });
    await expect(heading).toHaveCSS("white-space", "nowrap");
    expect(await heading.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
  }
  await expect(rows(page)).toHaveCount(18);
  await expectAccessible(page);
  await page.setViewportSize({ width: 320, height: 700 });
  // Det lengste navnet har bare tall til og med 2023.
  await page.getByRole("combobox", { name: "År" }).selectOption("2023");
  await expect(rows(page)).toHaveCount(19);
  await expectNoSidewaysScroll(page);
});

test("søker på navn, filtrerer på år og åpner et sykehus", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "År" }).selectOption("2023");
  await page.getByLabel("Søk etter sykehus eller by").fill("oslo");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).locator("td:last-child")).toHaveText("2023");

  await page.getByLabel("Søk etter sykehus eller by").fill("xyz");
  await expect(page.getByText("Ingen treff")).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel("Søk etter sykehus eller by").fill("universitetssykehuset");
  const detailsLink = rows(page).getByRole("link", { name: /UNN/ });
  await expect(detailsLink).toContainText("UNN");
  await detailsLink.click();
  await expect(page).toHaveURL(/\/hospital\/UNN/);
  await page.goBack();
  await expect(page.getByRole("combobox", { name: "År" })).toHaveValue("2023");
});

test("zoomer kartet til byen når søket gir ett treff", async ({ page }) => {
  await page.goto("/");
  const map = page.getByTestId("kart");

  await page.getByLabel("Søk etter sykehus eller by").fill("bergen");
  await expect(rows(page)).toHaveCount(1);
  await expect.poll(() => map.getAttribute("style")).toContain("scale(1.6)");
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

test("skiller mellom ukjent søk og sykehus uten tall for valgt år", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Søk etter sykehus eller by").fill("Oslo");
  await expect(rows(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Ingen tall for «Oslo»");
  await expect(page.getByRole("status")).toContainText("2025");

  await page.getByLabel("Søk etter sykehus eller by").fill("xyz");
  await expect(rows(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText("Ingen treff for «xyz»");
});
test("bevarer filter, søk, sortering og sammenligning når siden refresher", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Kvitt plagene" }).click();
  await page.getByRole("combobox", { name: "År" }).selectOption("2023");
  await page.getByLabel("Søk etter sykehus eller by").fill("bergen");
  await expect(rows(page)).toHaveCount(1);
  await rows(page).getByRole("checkbox", { name: "Sammenlign Bergen" }).check();
  await page.getByRole("button", { name: "Resultat" }).click();
  expect(new URL(page.url()).searchParams.get("sok")).toBe("bergen");
  expect(new URL(page.url()).searchParams.get("sortering")).toBe("darligst");

  await page.reload();
  await expect(page.getByLabel("Søk etter sykehus eller by")).toHaveValue("bergen");
  await expect(page.getByRole("combobox", { name: "År" })).toHaveValue("2023");
  await expect(page.getByRole("button", { name: "Kvitt plagene" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(rows(page)).toHaveCount(1);
  await expect(comparisonRows(page)).toHaveCount(1);
  await expect(comparisonRows(page)).toContainText("Bergen");
  expect(new URL(page.url()).searchParams.get("sortering")).toBe("darligst");

  await rows(page)
    .getByRole("link", { name: /Bergen/ })
    .click();
  await expect(page).toHaveURL(/\/hospital\/Bergen/);
  await page.getByRole("link", { name: "Til oversikten" }).click();
  await expect(page.getByLabel("Søk etter sykehus eller by")).toHaveValue("bergen");
  await expect(comparisonRows(page)).toContainText("Bergen");
});

test("sammenligner sykehus ved å trykke på kartet", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Finnmark HF", "Nordland HF", "Bergen HF"]) await clickMap(page, name);
  await expect(page.getByRole("status")).toContainText("3 valgt");
  await expect(comparisonRows(page)).toHaveCount(3);
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  // Valget ligger i lenken, så det kan deles.
  await page.reload();
  await expect(comparisonRows(page)).toHaveCount(3);
  await clickMap(page, "Bergen HF");
  await expect(comparisonRows(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Vis alle" }).click();
  await expect(rows(page)).toHaveCount(18);
});

test("sammenligner helseforetak med avkrysningsbokser i tabellen", async ({ page, isMobile }) => {
  await page.goto("/");
  const comparison = page.getByRole("region", { name: "Kvalitetsdata for valgte foretak" });
  const unn = rows(page).getByRole("checkbox", { name: "Sammenlign UNN" });
  await unn.check();
  await expect(comparison).toContainText("UNN");
  await expect(unn).toBeChecked();
  await rows(page).getByRole("checkbox", { name: "Sammenlign Bergen" }).check();
  await expect(comparison).toContainText("Bergen");
  if (isMobile) {
    await expect(
      comparison.getByTestId("comparison-cards").getByText("Resultat", { exact: true }).first(),
    ).toBeVisible();
  } else {
    await expect(comparison.getByRole("columnheader", { name: "Resultat" })).toBeVisible();
  }
  await expect(page).toHaveURL(/sykehus=/);
  await expectAccessible(page);
  if (isMobile) await expectNoSidewaysScroll(page);

  await rows(page).getByRole("link", { name: /UNN/ }).click();
  await expect(page).toHaveURL(/returnTo=/);
  await page.getByRole("link", { name: "Til oversikten" }).click();
  await expect(comparisonRows(page)).toHaveCount(2);
  await expect(rows(page).getByRole("checkbox", { name: "Sammenlign UNN" })).toBeChecked();

  await unn.uncheck();
  await expect(comparison).not.toContainText("UNN");
  await page.getByRole("button", { name: "Vis alle" }).click();
  await expect(comparison).toHaveCount(0);
});

test("fjerner ett helseforetak og gir Vis alle plass på mobil", async ({ page, isMobile }) => {
  await page.goto("/");
  const comparison = page.getByRole("region", { name: "Kvalitetsdata for valgte foretak" });
  await rows(page).getByRole("checkbox", { name: "Sammenlign UNN" }).check();
  await rows(page).getByRole("checkbox", { name: "Sammenlign Bergen" }).check();
  await expect(comparisonRows(page)).toHaveCount(2);

  if (isMobile) {
    await page
      .getByTestId("comparison-cards")
      .locator("article")
      .filter({ hasText: "UNN" })
      .getByRole("button", { name: "Fjern UNN fra sammenligningen" })
      .click();
  } else {
    await comparisonRows(page)
      .filter({ hasText: "UNN" })
      .getByRole("button", { name: "Fjern UNN fra sammenligningen" })
      .click();
  }
  await expect(comparisonRows(page)).toHaveCount(1);
  await expect(comparison).not.toContainText("UNN");
  await expect(comparison).toContainText("Bergen");

  const showAllBox = await page.getByRole("button", { name: "Vis alle" }).boundingBox();
  const comparisonBox = await comparison.boundingBox();
  expect(showAllBox).not.toBeNull();
  expect(comparisonBox).not.toBeNull();
  expect(comparisonBox!.y).toBeGreaterThanOrEqual(showAllBox!.y + showAllBox!.height + 12);

  if (isMobile) {
    const status = await page.getByRole("status").boundingBox();
    const showAll = await page.getByRole("button", { name: "Vis alle" }).boundingBox();
    expect(status).not.toBeNull();
    expect(showAll).not.toBeNull();
    expect(showAll!.y).toBeGreaterThanOrEqual(status!.y + status!.height + 8);
  }
  await expectNoSidewaysScroll(page);
  await expectAccessible(page);
});

test("viser valgte helseforetak som kort på mobil", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await rows(page).getByRole("checkbox", { name: "Sammenlign UNN" }).check();
  await rows(page).getByRole("checkbox", { name: "Sammenlign Bergen" }).check();

  const cards = page.getByTestId("comparison-cards");
  await expect(cards).toBeVisible();
  await expect(cards.locator("article")).toHaveCount(2);
  await expect(cards.getByText("Resultat", { exact: true }).first()).toBeVisible();
  await expect(cards.getByText("Pasienter", { exact: true }).first()).toBeVisible();
  await expect(cards.getByRole("button", { name: "Fjern UNN fra sammenligningen" })).toBeVisible();
  await expect(page.getByTestId("comparison-table")).toBeHidden();
  await expectNoSidewaysScroll(page);
  await expectAccessible(page);
});
test("valg av helseforetak fungerer med tastatur", async ({ page }) => {
  await page.goto("/");
  const select = rows(page).getByRole("checkbox", { name: "Sammenlign UNN" });
  await select.focus();
  await select.press("Space");
  await expect(select).toBeChecked();
  await select.press("Space");
  await expect(page.getByRole("region", { name: "Kvalitetsdata for valgte foretak" })).toHaveCount(
    0,
  );
});

test("kartmarkører kan velges med tastatur, mens tomt kart ikke velger et sykehus", async ({
  page,
}) => {
  await page.goto("/");
  const mapGroup = page.getByRole("group", { name: "Sammenlign helseforetak på kartet" });
  const marker = mapGroup.getByRole("button", { name: /UNN, Tromsø/ }).first();
  await marker.focus();
  await marker.press("Enter");
  await expect(marker).toHaveAttribute("aria-pressed", "true");
  await expect(comparisonRows(page)).toHaveCount(1);

  await page.getByTestId("kart").click({ position: { x: 1, y: 1 } });
  await expect(comparisonRows(page)).toHaveCount(1);
  await expectAccessible(page);
});

test("kartet og tallene står stille i bildet når man sammenligner", async ({ page, isMobile }) => {
  test.skip(isMobile || page.viewportSize()!.width < 1000, "Tabellen står under kartet på mobil");
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const map = page.getByTestId("kart");
  const before = await map.evaluate((element) => (element as HTMLElement).style.transform);
  for (const name of ["Bergen HF", "Østfold HF"]) await clickMap(page, name);
  await expect(comparisonRows(page)).toHaveCount(2);
  // Hover zooms into a city, so leave the map before checking its resting view.
  await page.mouse.move(10, 10);
  await expect
    .poll(() => map.evaluate((element) => (element as HTMLElement).style.transform))
    .toBe(before);
  await expect(
    page.getByRole("region", { name: "Kvalitetsdata for valgte foretak" }),
  ).toContainText("Bergen");
});

test("zoomer kartet inn når man peker på en by", async ({ page, isMobile }) => {
  test.skip(isMobile, "Zoom styres av musepeker");
  await page.goto("/");
  const map = page.getByTestId("kart");
  const bergen = page
    .getByRole("group", { name: "Sammenlign helseforetak på kartet" })
    .getByRole("button", { name: /Legg til Bergen, Bergen/ })
    .first();

  await bergen.hover();
  await expect.poll(async () => map.getAttribute("style")).toContain("scale(1.6)");
  await page.getByRole("heading", { name: "Kvalitetsdata for helseforetak" }).hover();
  await expect.poll(async () => map.getAttribute("style")).toContain("scale(1)");
});

test("kartet går tilbake til oversikten når søket ikke lenger har treff", async ({ page }) => {
  await page.goto("/");
  const map = page.getByTestId("kart");
  await page.getByLabel("Søk etter sykehus eller by").fill("bergen");
  await expect.poll(async () => map.getAttribute("style")).toContain("scale(1.6)");
  await page.getByLabel("Søk etter sykehus eller by").fill("finnes-ikke");
  await expect(rows(page)).toHaveCount(0);
  await expect
    .poll(async () => (await map.getAttribute("style"))?.includes("scale(1);"))
    .toBe(true);
});

test("søk flytter kartet selv når et sykehus allerede er valgt", async ({ page }) => {
  await page.goto("/");
  await rows(page).getByRole("checkbox", { name: "Sammenlign UNN" }).check();
  const map = page.getByTestId("kart");
  const initial = (await map.getAttribute("style")) ?? "";
  await page.getByLabel("Søk etter sykehus eller by").fill("bergen");
  await expect(rows(page)).toHaveCount(1);
  await expect.poll(async () => map.getAttribute("style")).not.toBe(initial);
  await expect.poll(async () => map.getAttribute("style")).toContain("scale(1.6)");
});

test("kartet respekterer innstillingen for redusert bevegelse", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const map = page.getByTestId("kart");
  await page.getByRole("link", { name: /Bergen/ }).focus();
  await expect(map).toHaveCSS("transition-duration", "0s");
});
test("kartet glir til sykehuset man peker på eller søker opp", async ({ page }) => {
  await page.goto("/");
  const map = page.getByTestId("kart");
  const { width } = (await map.boundingBox())!;
  const mapWidth = async () => Math.round((10 * (await map.boundingBox())!.width) / width);

  await page.getByRole("link", { name: /Bergen/ }).focus();
  await expect.poll(mapWidth).toBe(16);
  await expectNoSidewaysScroll(page);
  await page.getByLabel("Søk etter sykehus eller by").focus();
  await expect.poll(mapWidth).toBe(10);
  await page.getByLabel("Søk etter sykehus eller by").fill("finnmark");
  await expect.poll(mapWidth).toBe(16);
});

test("Spør om tallene-knappen tar plass i innholdet på smal skjerm", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Spør om tallene" });
  await expect(launcher).toHaveCSS("position", "static");
  const launcherBox = await launcher.boundingBox();
  const mapBox = await page.getByTestId("kart").boundingBox();
  expect(launcherBox).not.toBeNull();
  expect(mapBox).not.toBeNull();
  expect(launcherBox!.y + launcherBox!.height).toBeLessThanOrEqual(mapBox!.y);
  await expectNoSidewaysScroll(page);

  await page.setViewportSize({ width: 768, height: 900 });
  await expect(launcher).toHaveCSS("position", "static");
  const tabletButtonBox = await launcher.boundingBox();
  const tabletMapBox = await page.getByTestId("kart").boundingBox();
  expect(tabletButtonBox).not.toBeNull();
  expect(tabletMapBox).not.toBeNull();
  expect(tabletButtonBox!.y + tabletButtonBox!.height).toBeLessThanOrEqual(tabletMapBox!.y);
});
test("svarer på spørsmål og viser sykehusene i tabellen", async ({ page }) => {
  // Ingen spørsmål skal sendes til serveren.
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Spør om tallene" }).click();
  await expect(page.getByLabel("Skriv et spørsmål")).toBeFocused();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Sammenlign UNN og Bergen" }).click();
  await expect(page.getByRole("log")).toContainText("Blødning i 2025: andelen som");
  await expect(page.getByRole("log").getByRole("listitem")).toHaveCount(2);
  await expect(comparisonRows(page)).toHaveCount(2);

  await page.getByLabel("Skriv et spørsmål").fill("Jeg blør, hva gjør jeg?");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("Ring 113");
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByLabel("Skriv et spørsmål").fill("Smerter i Tromsø i 2024");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("UNN: 23,7");
  await expect(page.getByRole("combobox", { name: "År" })).toHaveValue("2024");
  expect(posts).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Spør om tallene" })).toBeFocused();
});

test("detaljsiden er tilgjengelig, også med alle tallene åpne", async ({ page }) => {
  await page.goto("/hospital/UNN%20HF");
  const disclosure = page.getByText("Se alle år og tall").first();
  await expect(disclosure).toBeVisible();
  await expect(page.getByText("Resultat, usikkerhet og antall pasienter").first()).toBeVisible();
  await disclosure.click();
  await expect(page.getByRole("columnheader", { name: "Usikkerhet" }).first()).toBeVisible();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("viser gjennomsnittet i sammenligningen og beholder årsgrafene", async ({ page }) => {
  await page.goto("/hospital/Bergen%20HF");
  await page.getByLabel("Vis også tall for").selectOption({ value: "Møre og Romsdal HF" });
  const graphs = page.locator("figure");
  await expect(graphs).toHaveCount(3);
  await expect(page.getByText("4,3 %", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("2,7 %", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Gjennomsnitt 2022–2025").first()).toBeVisible();
  // Rutenettet står på runde tall, så antallet linjer avhenger av tallene (3–6).
  const gridLines = await graphs.nth(0).locator('svg line[x1="54"][x2="284"]').count();
  expect(gridLines).toBeGreaterThanOrEqual(3);
  expect(gridLines).toBeLessThanOrEqual(6);

  for (const graph of await graphs.all()) {
    await expect(graph.getByRole("button").first()).toHaveAccessibleName(/Landssnitt/);
  }
  await expect(graphs.nth(0).getByRole("button", { name: /^2022:/ })).toBeVisible();
  await expect(graphs.nth(0).getByRole("button", { name: /^2025:/ })).toBeVisible();

  await graphs
    .nth(0)
    .getByRole("button", { name: /^2022:/ })
    .click();
  const panel = graphs.nth(0).getByRole("tooltip");
  const firstPosition = await panel.boundingBox();
  await graphs
    .nth(0)
    .getByRole("button", { name: /^2025:/ })
    .click();
  const nextPosition = await panel.boundingBox();
  expect(firstPosition).not.toBeNull();
  expect(nextPosition).not.toBeNull();
  expect(nextPosition!.x).toBe(firstPosition!.x);
  expect(nextPosition!.y).toBe(firstPosition!.y);

  await graphs
    .nth(0)
    .getByRole("button", { name: /^2024:/ })
    .click();
  await expect(panel).toContainText("5,1 %");
  await graphs
    .nth(1)
    .getByRole("button", { name: /^2023:/ })
    .click();
  await expect(page.getByRole("tooltip")).toContainText("Smerter");
  await expect(page.getByRole("tooltip")).toContainText("16,0 %");
  await graphs
    .nth(2)
    .getByRole("button", { name: /^2025:/ })
    .click();
  await expect(page.getByRole("tooltip")).toContainText("Kvitt plagene");
  await expect(page.getByRole("tooltip")).toContainText("92,2 %");
});

test("bevarer valgt sammenligningssykehus når man refresher og åpner detaljsiden igjen", async ({
  page,
}) => {
  await page.goto("/hospital/Bergen%20HF");
  await page.getByLabel("Vis også tall for").selectOption({ value: "Møre og Romsdal HF" });
  await page.reload();
  await expect(page.getByLabel("Vis også tall for")).toHaveValue("Møre og Romsdal HF");

  await page.getByRole("link", { name: "Til oversikten" }).click();
  await rows(page)
    .getByRole("link", { name: /Bergen/ })
    .click();
  await expect(page.getByLabel("Vis også tall for")).toHaveValue("Møre og Romsdal HF");
});

test("detaljsiden står stille når man velger et sykehus å sammenligne med", async ({
  page,
  isMobile,
}) => {
  await page.goto("/hospital/Helgeland%20HF");
  const positions = () =>
    page.locator("main section").evaluateAll((sections) =>
      sections.map((section) => {
        const top = (selector: string) =>
          Math.round(section.querySelector(selector)!.getBoundingClientRect().top + window.scrollY);
        return [top("figure svg[role=group]"), top("details summary")];
      }),
    );
  const before = await positions();
  // På stor skjerm står kortene side om side, med grafen og «Se alle år og tall» på samme høyde.
  if (!isMobile) {
    expect(new Set(before.map((position) => position.join()))).toHaveProperty("size", 1);
  }

  for (const name of ["Nord-Trøndelag HF", "Oslo universitetssykehus HF"]) {
    await page.getByLabel("Vis også tall for").selectOption(name);
    await expect(page.getByRole("button", { name: "Fjern valgt foretak" })).toBeVisible();
    expect(await positions()).toEqual(before);
  }
  await page.getByRole("button", { name: "Fjern valgt foretak" }).click();
  expect(await positions()).toEqual(before);
});

test("viser diagramtall når et år velges", async ({ page }) => {
  await page.goto("/hospital/UNN%20HF");
  await page.getByLabel("Vis også tall for").selectOption({ value: "Bergen HF" });
  const year = page.getByRole("button", { name: /^2025: UNN/ }).first();
  await year.click();
  const tooltip = page.getByRole("tooltip").first();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toContainText("Bergen");
  await expect(tooltip).toContainText("Landssnitt");
  await expect(
    page.getByText("Grafene viser tall for UNN og Bergen. Landssnittet vises også."),
  ).toBeVisible();
  await expect(
    page
      .getByText("Pek, trykk eller fokuser på et år. Verdiene vises her uten å dekke grafen.")
      .first(),
  ).toBeVisible();
  await expectAccessible(page);
});

test("lukker diagramtall med et nytt trykk på mobil", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Testen bruker berøringsinput");
  await page.goto("/hospital/UNN%20HF");
  const year = page.getByRole("button", { name: /^2025: UNN/ }).first();
  await year.scrollIntoViewIfNeeded();
  const box = await year.boundingBox();
  expect(box).not.toBeNull();
  const x = box!.x + box!.width / 2;
  const y = box!.y + box!.height / 2;

  await page.touchscreen.tap(x, y);
  await expect(page.getByRole("tooltip").first()).toBeVisible();
  await page.touchscreen.tap(x, y);
  await expect(page.getByRole("tooltip").first()).toBeHidden();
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
