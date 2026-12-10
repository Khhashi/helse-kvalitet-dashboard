import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllData } from "@/lib/data";
import { HospitalTable } from "./HospitalTable";

describe("HospitalTable", () => {
  const row = getAllData().find((item) => item.unit_name === "UNN HF" && item.year === 2025)!;
  const render = (selected: string[]) =>
    renderToStaticMarkup(
      <HospitalTable
        rows={[row]}
        comparisons={{ [row.unit_name]: "unclear" }}
        selected={selected}
        returnTo="/?resultat=blodning&aar=2025&sykehus=UNN+HF"
        isDescending={false}
        onSort={() => {}}
        onFocus={() => {}}
        onToggle={() => {}}
      />,
    );

  it("viser sykehusnavnet som detaljlenke og en egen avkrysningsboks", () => {
    const markup = render([]);

    expect(markup).toContain('type="checkbox" aria-label="Sammenlign UNN"');
    expect(markup).toContain('href="/hospital/UNN%20HF?returnTo=%2F%3Fresultat%3Dblodning%26aar%3D2025%26sykehus%3DUNN%2BHF"');
    expect(markup).toContain("UNN");
  });

  it("viser valgt tilstand og en egen lenke til detaljene", () => {
    const markup = render([row.unit_name]);

    expect(markup).toContain('checked=""');
    expect(markup).toContain('href="/hospital/UNN%20HF"');
    expect(markup).toContain('UNN');
  });
});
