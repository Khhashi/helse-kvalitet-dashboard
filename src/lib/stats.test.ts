import { describe, expect, it } from "vitest";
import type { HospitalDataPoint } from "@/types/hospital";
import {
  formatChange,
  formatDevelopment,
  formatInterval,
  formatOutOf100,
  formatScore,
} from "./format";
import {
  compareToAverage,
  niceDomain,
  scaleMax,
  ticksFor,
  weightedAverage,
  wilsonInterval,
} from "./stats";

function point(score: number, patients: number): HospitalDataPoint {
  return { id: 1, indicator_name: "a", unit_name: "Oslo HF", year: 2025, patients, score };
}

describe("wilsonInterval", () => {
  it("gir kjent resultat for 10 av 100", () => {
    const { low, high } = wilsonInterval(0.1, 100);
    expect(low).toBeCloseTo(0.0552, 3);
    expect(high).toBeCloseTo(0.1744, 3);
  });

  it("viser usikkerhet også ved 0 % og 100 %", () => {
    expect(wilsonInterval(0, 20).low).toBeCloseTo(0, 10);
    expect(wilsonInterval(0, 20).high).toBeGreaterThan(0.1);
    expect(wilsonInterval(1, 20).low).toBeLessThan(0.9);
    expect(wilsonInterval(1, 20).high).toBeCloseTo(1, 10);
  });

  it("tåler null pasienter", () => {
    expect(wilsonInterval(0, 0)).toEqual({ low: 0, high: 1 });
  });
});

describe("weightedAverage", () => {
  it("vekter etter antall pasienter", () => {
    expect(weightedAverage([point(0.1, 300), point(0.5, 100)])).toBeCloseTo(0.2);
  });

  it("gir null uten data", () => {
    expect(weightedAverage([])).toBeNull();
  });
});

describe("compareToAverage", () => {
  it("tar hensyn til hvilken retning som er best", () => {
    expect(compareToAverage(point(0.3, 500), 0.1, "lower_is_better")).toBe("worse");
    expect(compareToAverage(point(0.3, 500), 0.1, "higher_is_better")).toBe("better");
    expect(compareToAverage(point(0.02, 500), 0.1, "lower_is_better")).toBe("better");
  });

  it("konkluderer ikke når snittet er innenfor usikkerheten", () => {
    expect(compareToAverage(point(1, 20), 0.9, "higher_is_better")).toBe("unclear");
  });
});

describe("akser", () => {
  it("runder ut til hele steg", () => {
    expect(niceDomain([0.0065, 0.1282])).toEqual([0, 0.15]);
    expect(niceDomain([0.7966, 1])).toEqual([0.7, 1]);
  });

  it("starter stolpene på 0 og får plass til den høyeste", () => {
    expect(scaleMax([point(0.05, 100), point(0.128, 100)])).toBe(0.15);
    expect(scaleMax([point(0.8, 100), point(0.96, 100)])).toBe(1);
  });

  it("lager merker innenfor aksen", () => {
    expect(ticksFor([0, 0.15])).toEqual([0, 0.05, 0.1, 0.15]);
    expect(ticksFor([0.75, 1])).toEqual([0.8, 0.9, 1]);
  });
});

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
