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
        isDescending={false}
        onSort={() => {}}
        onFocus={() => {}}
        onToggle={() => {}}
      />,
    );

  it("gjør sykehusnavnet til et valg for sammenligning", () => {
    const markup = render([]);

    expect(markup).toContain('aria-pressed="false"');
    expect(markup).toContain("UNN");
  });

  it("viser valgt tilstand og en egen lenke til detaljene", () => {
    const markup = render([row.unit_name]);

    expect(markup).toContain('aria-pressed="true"');
    expect(markup).toContain('href="/hospital/UNN%20HF"');
    expect(markup).toContain('aria-label="Se detaljer for UNN"');
  });
});
