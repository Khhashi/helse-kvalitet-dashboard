import { describe, expect, it } from "vitest";
import { getAvailableYears, getIndicators } from "./data";
import { parseViewState, serializeViewState } from "./viewState";

const options = { indicators: getIndicators(), years: getAvailableYears() };

describe("visning i URL", () => {
  it("starter med siste år, første indikator og Helse Nord, med tom URL", () => {
    const view = parseViewState("", options);
    expect(view).toEqual({ indicatorId: "tonsille_reinnleggelse", year: 2025, showAll: false });
    expect(serializeViewState(view, options)).toBe("");
  });

  it("bevarer alle valg gjennom URL-en", () => {
    const view = { indicatorId: "tonsille_symptomfri", year: 2023, showAll: true };
    expect(parseViewState(serializeViewState(view, options), options)).toEqual(view);
  });

  it("ignorerer ukjente verdier", () => {
    expect(parseViewState("?indikator=x&aar=1999&vis=x", options)).toEqual(
      parseViewState("", options),
    );
  });
});
