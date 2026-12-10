import { describe, expect, it } from "vitest";
import { getAllData, getAvailableYears, getIndicators } from "./data";
import { filterBySearch } from "./filters";
import { parseViewState, serializeViewState, toggleCompared } from "./viewState";

const options = { data: getAllData(), indicators: getIndicators(), years: getAvailableYears() };

describe("visning i URL", () => {
  it("bruker siste år og første indikator som standard, med tom URL", () => {
    const view = parseViewState("", options);
    expect(view.year).toBe(2025);
    expect(view.indicatorId).toBe("tonsille_reinnleggelse");
    expect(serializeViewState(view, options)).toBe("");
  });

  it("bevarer alle valg gjennom URL-en", () => {
    const view = {
      indicatorId: "tonsille_symptomfri",
      year: 2023,
      search: "møre og",
      sortKey: "patients" as const,
      sortDescending: false,
      compared: ["Møre og Romsdal HF", null, "St. Olavs HF"],
    };
    expect(parseViewState(serializeViewState(view, options), options)).toEqual(view);
  });

  it("ignorerer ukjente verdier og duplikater", () => {
    const view = parseViewState(
      "?indikator=x&aar=1999&sorter=x&sammenlign=Bergen HF,Bergen HF,Finnes ikke",
      options,
    );
    expect(view).toEqual({
      ...parseViewState("", options),
      compared: ["Bergen HF", null, null],
    });
  });
});

describe("toggleCompared", () => {
  it("lar de andre beholde plassen når én fjernes", () => {
    expect(toggleCompared(["A", "B", "C"], "A")).toEqual([null, "B", "C"]);
    expect(toggleCompared([null, "B", "C"], "D")).toEqual(["D", "B", "C"]);
  });

  it("legger ikke til flere enn det er plass til", () => {
    expect(toggleCompared(["A", "B", "C"], "D")).toEqual(["A", "B", "C"]);
  });
});

describe("søk på fullt navn", () => {
  it("finner OUS HF når man søker på Oslo", () => {
    expect(filterBySearch(getAllData(), "oslo").every((row) => row.unit_name === "OUS HF")).toBe(
      true,
    );
    expect(filterBySearch(getAllData(), "oslo").length).toBeGreaterThan(0);
  });
});
