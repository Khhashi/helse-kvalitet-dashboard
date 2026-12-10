import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllData, getAvailableYears, getIndicators } from "@/lib/data";
import { HospitalOverview } from "./HospitalOverview";

describe("HospitalOverview", () => {
  it("starts with the four hospital trusts in Helse Nord, best result first", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
      />,
    );
    const positions = [
      "Helgelandssykehuset",
      "Nordlandssykehuset",
      "UNN",
      "Finnmarkssykehuset",
    ].map((name) => markup.indexOf(name));

    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(markup).not.toContain("Bergen");
  });

  it("only labels differences that are unlikely to be random", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
      />,
    );

    expect(markup.match(/Svakere enn snittet/g)).toHaveLength(1);
    expect(markup).not.toContain("Bedre enn snittet");
  });

  it("shows a message when there is no data", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview allData={[]} indicators={getIndicators()} years={[]} />,
    );

    expect(markup).toContain("Ingen tall for dette valget");
  });
});
