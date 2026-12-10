import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllData, getAvailableYears, getHospitalNames, getIndicators } from "@/lib/data";
import { HospitalOverview } from "./HospitalOverview";

describe("HospitalOverview", () => {
  it("viser alle sykehus med siste års tall i den statiske HTML-en", () => {
    const markup = renderToStaticMarkup(
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
        unitNames={getHospitalNames()}
      />,
    );
    expect(markup.match(/scope="row"/g)).toHaveLength(18);
    expect(markup).toContain('aria-sort="ascending"');
  });
});
