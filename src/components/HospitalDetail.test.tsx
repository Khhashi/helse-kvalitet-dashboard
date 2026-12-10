import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllData, getAvailableYears, getIndicators } from "@/lib/data";
import { HospitalDetail } from "./HospitalDetail";

function render(hospitalName: string) {
  return renderToStaticMarkup(
    <HospitalDetail
      hospitalName={hospitalName}
      allData={getAllData()}
      indicators={getIndicators()}
      years={getAvailableYears()}
    />,
  );
}

describe("HospitalDetail", () => {
  it("viser siste resultat med klarspråk", () => {
    const markup = render("Bergen HF");
    expect(markup).toContain("2,2 %");
    expect(markup).toContain("Omtrent 2 av 100 pasienter");
    expect(markup).not.toContain("Strek betyr ingen tall");
  });

  it("bruker siste år med tall og forklarer årene som mangler", () => {
    const markup = render("OUS HF");
    expect(markup).toContain("Oslo universitetssykehus HF");
    expect(markup).toContain("Strek betyr ingen tall");
    expect(markup).toContain("2025: ingen tall");
  });
});
