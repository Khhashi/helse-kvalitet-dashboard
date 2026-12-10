import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HospitalOverview } from "./HospitalOverview";
import { getAllData, getAvailableYears, getIndicators } from "@/lib/data";

describe("HospitalOverview empty state", () => {
  it("shows a message when no rows match", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview allData={[]} indicators={getIndicators()} years={[]} />
    );

    expect(markup).toContain(
      "Ingen helseforetak samsvarer med valgte søk og filtre."
    );
  });

  it("shows data without the empty-state message when rows match", () => {
    const [firstRow] = getAllData();
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={[firstRow]}
        indicators={getIndicators()}
        years={[firstRow.year]}
      />
    );

    expect(markup).toContain(firstRow.unit_name);
    expect(markup).not.toContain(
      "Ingen helseforetak samsvarer med valgte søk og filtre."
    );
  });
});

describe("HospitalOverview result count", () => {
  it("shows the number of results for the latest year in a polite live region", () => {
    const data = getAllData();
    const selectedIndicator = getIndicators()[0];
    const visibleRows = data.filter(
      (row) => row.indicator_name === selectedIndicator.indicator_id && row.year === 2025
    );
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={data}
        indicators={getIndicators()}
        years={[...new Set(data.map((row) => row.year))]}
      />
    );

    expect(markup).toContain(`Viser ${visibleRows.length} treff`);
    expect(markup).toContain('role="status"');
    expect(markup).toContain('aria-live="polite"');
  });

  it("shows zero when there are no results", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview allData={[]} indicators={getIndicators()} years={[]} />
    );

    expect(markup).toContain("Viser 0 treff");
  });
});

describe("HospitalOverview sorting accessibility", () => {
  it("announces the current sort direction on the score column", () => {
    const indicators = getIndicators();
    const allData = getAllData();
    const years = [...new Set(allData.map((row) => row.year))];
    const ascendingMarkup = renderToStaticMarkup(
      <HospitalOverview allData={allData} indicators={indicators} years={years} />
    );
    const descendingMarkup = renderToStaticMarkup(
      <HospitalOverview
        allData={allData}
        indicators={[indicators[2], indicators[0], indicators[1]]}
        years={years}
      />
    );

    expect(ascendingMarkup).toMatch(/<th[^>]*aria-sort="ascending"/);
    expect(descendingMarkup).toMatch(/<th[^>]*aria-sort="descending"/);
  });
});

describe("HospitalOverview groups", () => {
  it("groups the latest year by how each unit compares to the average", () => {
    const data = getAllData();
    const markup = renderToStaticMarkup(
      <HospitalOverview allData={data} indicators={getIndicators()} years={getAvailableYears()} />,
    );

    const positions = ["Bedre enn snittet", "Ingen sikker forskjell", "Svakere enn snittet"].map(
      (label) => markup.indexOf(label),
    );
    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(markup).toContain("2 helseforetak gjør det bedre enn snittet, 5 gjør det svakere");
  });

  it("lists units without data for the selected year", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
      />,
    );

    expect(markup).toContain("Oslo universitetssykehus HF");
  });
});
