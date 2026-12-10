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
      returnTo="/"
    />,
  );
}

describe("HospitalDetail", () => {
  it("viser siste resultat med klarspråk", () => {
    const markup = render("Bergen HF");
    expect(markup).toContain("Ingen sikker forskjell");
    expect(markup).not.toContain("– betyr ingen tall");
  });

  it("gjør det tydelig hvilke tall som kan åpnes under grafen", () => {
    const markup = render("Bergen HF");
    expect(markup).toContain("Se alle år og tall");
    expect(markup).toContain("Resultat, usikkerhet og antall pasienter");
    expect(markup).toContain("Skjul år og tall");
  });

  it("viser verktøytips med sykehusets tall og landssnittet", () => {
    const markup = render("Helgeland HF");
    expect(markup).toContain('role="tooltip"');
    expect(markup).toContain("2025 · Blødning");
    expect(markup).toContain("Landssnitt");
  });

  it("bruker siste år med tall og forklarer årene som mangler", () => {
    const markup = render("OUS HF");
    expect(markup).toContain("Oslo universitetssykehus</h1>");
    expect(markup).toContain("– betyr ingen tall");
    expect(markup).toContain("2025: ingen tall");
  });
});
