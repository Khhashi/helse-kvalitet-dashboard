import { describe, expect, it } from "vitest";
import { getAvailableYears, getHospitalNames, getIndicators } from "./data";
import { parseViewState, serializeViewState } from "./viewState";

const options = {
  indicators: getIndicators(),
  years: getAvailableYears(),
  unitNames: getHospitalNames(),
};

describe("valg i URL", () => {
  it("starter med siste år og alle sykehus", () => {
    const { year, selected, search, bestFirst } = parseViewState("", options);
    expect(year).toBe(Math.max(...options.years));
    expect(selected).toEqual([]);
    expect(search).toBe("");
    expect(bestFirst).toBe(true);
  });

  it("bevarer valgene gjennom URL-en", () => {
    const view = {
      indicatorId: "tonsille_smerter",
      year: 2023,
      selected: ["Møre og Romsdal HF", "St. Olavs HF"],
      search: "bergen",
      bestFirst: false,
    };
    expect(parseViewState(serializeViewState(view), options)).toEqual(view);
  });

  it("begrenser søket og bruker trygg sortering for ukjente URL-verdier", () => {
    const state = parseViewState(`?sok=${"a".repeat(150)}&sortering=ukjent`, options);
    expect(state.search).toHaveLength(100);
    expect(state.bestFirst).toBe(true);
  });

  it("ignorerer ukjente verdier", () => {
    expect(parseViewState("?sykehus=%3Cscript%3E&aar=1&resultat=x", options)).toEqual(
      parseViewState("", options),
    );
  });
});
