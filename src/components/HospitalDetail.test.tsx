import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllData, getAvailableYears, getHospitalNames, getIndicators } from "@/lib/data";
import { HospitalDetail } from "./HospitalDetail";

function render(hospitalName: string, initialComparisonName: string | null = null) {
  return renderToStaticMarkup(
    <HospitalDetail
      hospitalName={hospitalName}
      hospitalNames={getHospitalNames()}
      initialComparisonName={initialComparisonName}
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

  it("gjør diagramtall tilgjengelige før et år velges", () => {
    const markup = render("Helgeland HF");
    expect(markup).toContain('aria-label="2025: Helgelandssykehuset 1,0 %, Landssnitt 4,7 %"');
    expect(markup).toContain("Pek, trykk eller fokuser på et år. Verdiene vises her uten å dekke grafen.");
    expect(markup).toContain("Landssnitt");
    expect(markup).not.toContain('role="tooltip"');
  });

  it("sammenligner valgt sykehus med den valgte konkurrenten og landssnittet", () => {
    const markup = render("Helgeland HF", "Møre og Romsdal HF");
    expect(markup).toContain("Vis også tall for");
    expect(markup).toContain(">Helgelandssykehuset</span>");
    expect(markup).toContain(">Møre og Romsdal</span>");
    expect(markup).toContain(">1,9 %</strong>");
    expect(markup).toContain(">2,7 %</strong>");
    expect(markup).toContain('Gjennomsnitt <span class="whitespace-nowrap">2022–2025</span>');
    expect(markup).toContain("Møre og Romsdal HF");
    expect(markup).toContain("Landssnitt");
    expect(markup).toContain("Møre og Romsdal 1,7 %");
    expect(markup).toContain("2025: Helgelandssykehuset 1,0 %, Møre og Romsdal 1,7 %, Landssnitt 4,7 %");
    expect(markup).not.toMatch(/>1,7<\/text>/);
  });

  it("bruker siste år med tall og forklarer årene som mangler", () => {
    const markup = render("OUS HF");
    expect(markup).toContain("Oslo universitetssykehus</h1>");
    expect(markup).toContain("– betyr ingen tall");
    expect(markup).toContain("2025: Oslo universitetssykehus ingen tall");
  });
});
