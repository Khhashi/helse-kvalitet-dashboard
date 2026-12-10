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
    const { year, selected } = parseViewState("", options);
    expect(year).toBe(Math.max(...options.years));
    expect(selected).toEqual([]);
  });

  it("bevarer valgene gjennom URL-en", () => {
    const view = {
      indicatorId: "tonsille_smerter",
      year: 2023,
      selected: ["Møre og Romsdal HF", "St. Olavs HF"],
    };
    expect(parseViewState(serializeViewState(view), options)).toEqual(view);
  });

  it("ignorerer ukjente verdier", () => {
    expect(parseViewState("?sykehus=%3Cscript%3E&aar=1&resultat=x", options)).toEqual(
      parseViewState("", options),
    );
  });
});
