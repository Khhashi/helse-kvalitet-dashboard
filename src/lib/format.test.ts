import { describe, expect, it } from "vitest";
import { getAllData } from "./data";
import { filterBySearch } from "./filters";
import {
  formatChange,
  formatDevelopment,
  formatInterval,
  formatOutOf100,
  formatScore,
} from "./format";

describe("norsk tallformat", () => {
  it("bruker desimalkomma og hardt mellomrom", () => {
    expect(formatScore(0.0884)).toBe("8,8 %");
    expect(formatInterval(0.02, 0.1)).toBe("2,0–10,0 %");
  });

  it("beskriver endring fra året før", () => {
    expect(formatChange(0.047, 0.0511, 2024)).toBe("Ned fra 5,1\u00a0% i 2024");
    expect(formatChange(0.2, 0.18, 2024)).toBe("Opp fra 18,0\u00a0% i 2024");
    expect(formatChange(0.2001, 0.2, 2024)).toBe("Samme som i 2024");
  });

  it("gjør andeler om til antall av 100", () => {
    expect(formatOutOf100(0.047)).toBe("Omtrent 5 av 100 pasienter");
    expect(formatOutOf100(0)).toBe("Ingen pasienter");
    expect(formatOutOf100(0.003)).toBe("Færre enn 1 av 100 pasienter");
    expect(formatOutOf100(0.998)).toBe("Nesten alle pasientene");
    expect(formatOutOf100(1)).toBe("Alle pasientene");
  });

  it("beskriver utviklingen med ord", () => {
    const first = { year: 2022, score: 0.069 };
    const last = { year: 2025, score: 0.022 };
    expect(formatDevelopment([first, last])).toBe("Fra 6,9\u00a0% i 2022 til 2,2\u00a0% i 2025");
    expect(formatDevelopment([first])).toBe("6,9\u00a0% i 2022");
    expect(formatDevelopment([])).toBe("Ingen tall");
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
