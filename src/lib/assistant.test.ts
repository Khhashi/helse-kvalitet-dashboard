import { describe, expect, it } from "vitest";
import { answerQuestion } from "./assistant";
import { getAllData, getIndicators } from "./data";

const view = { indicatorId: "tonsille_reinnleggelse", year: 2025, selected: [] };
const ask = (question: string) =>
  answerQuestion(question, { allData: getAllData(), indicators: getIndicators(), view });

describe("answerQuestion", () => {
  it("svarer om ett sykehus, også når man spør med bynavn", () => {
    for (const question of ["Hvordan går det med UNN?", "blødning i Tromsø"]) {
      const { text, view: shown } = ask(question);
      expect(text).toContain("UNN: 6,9");
      expect(text).toContain("202 pasienter");
      expect(shown?.selected).toEqual(["UNN HF"]);
    }
  });

  it("finner bare hele navn", () => {
    expect(ask("Hvordan går det på St. Olavs?").view?.selected).toEqual(["St. Olavs HF"]);
    expect(ask("Bergens tall").view?.selected).toEqual(["Bergen HF"]);
    expect(ask("Nord-Trøndelag").view?.selected).toEqual(["Nord-Trøndelag HF"]);
    expect(ask("bergenser").view).toBeUndefined();
  });

  it("sammenligner flere sykehus for valgt år og resultat", () => {
    const { text, view: shown } = ask("Sammenlign smerter i Bergen og Ahus i 2024");
    expect(text).toMatch(/^Smerter i 2024: /);
    expect(shown).toEqual({
      indicatorId: "tonsille_smerter",
      year: 2024,
      selected: ["Akershus HF", "Bergen HF"],
    });
  });

  it("finner dem som er svakere enn snittet, og hele Helse Nord", () => {
    expect(ask("Hvem er svakest på blødning?").view?.selected).toHaveLength(5);
    expect(ask("Vis Helse Nord").view?.selected).toHaveLength(4);
  });

  it("svarer for alle tre temaene når spørsmålet ikke nevner tema", () => {
    const { text } = ask("Hvem er svakere enn snittet?");
    for (const title of ["Blødning (snitt", "Smerter (snitt", "Kvitt plagene (snitt"]) {
      expect(text).toContain(title);
    }
    expect(text).toMatch(/^- .+: \d+,\d\s%\s\(\d+ pasienter\)$/m);
    expect(text).toContain("Tallene sier ikke hvorfor");
    expect(text).toContain("Antall sykehus som var svakere enn snittet i 2025: blødning 5");
    expect(text).toContain("- og 2 til");
    expect(text).toContain("«svakere på blødning»");
  });

  it("viser hele lista når spørsmålet nevner tema", () => {
    const { text } = ask("Hvem er svakest på blødning?");
    expect(text).toMatch(/^Blødning i 2025: 5 sykehus var svakere enn snittet\./);
    expect(text.match(/^- /gm)).toHaveLength(5);
    expect(text).not.toContain("og 2 til");
  });

  it("tar med de andre resultatene for ett sykehus", () => {
    const { text } = ask("Hvordan går det med UNN?");
    expect(text).toContain("Andre resultater i 2025:");
    expect(text).toMatch(/^- Smerter: /m);
  });

  it("viser utviklingen over tid", () => {
    expect(ask("Utvikling for Finnmark").text).toMatch(/2022: .*2025: 9,4/);
  });

  it("sier fra når tallene mangler", () => {
    expect(ask("Oslo i 2025").text).toContain("har ikke tall for 2025");
    expect(ask("Bergen i 2010").text).toContain("bare tall fra 2022 til 2025");
  });

  it("gir ikke medisinske råd", () => {
    for (const question of [
      "Jeg blør etter operasjonen, hva gjør jeg?",
      "det blør mye",
      "Datteren min har vondt",
    ]) {
      expect(ask(question)).toMatchObject({ isFixed: true, text: expect.stringContaining("113") });
    }
    expect(ask("Hvor mange blør i Bergen?").text).toContain("Bergen: 2,2");
  });

  it("forklarer ikke årsaker som ikke står i tallene", () => {
    expect(ask("Hvorfor er Telemark svakere?").text).toContain("Tallene sier ikke hvorfor");
  });

  it("gjetter ikke når spørsmålet er ukjent", () => {
    expect(ask("Hva blir været i morgen?").text).toContain("Det fant jeg ikke ut av");
    expect(ask("<script>alert(1)</script>").view).toBeUndefined();
  });
});
