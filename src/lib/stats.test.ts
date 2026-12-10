import { describe, expect, it } from "vitest";
import type { HospitalDataPoint } from "@/types/hospital";
import { compareAll, compareToAverage, scaleMax, weightedAverage, wilsonInterval } from "./stats";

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

describe("scaleMax", () => {
  it("runder opp til nærmeste 5 %", () => {
    expect(scaleMax([point(0.05, 100), point(0.128, 100)])).toBe(0.15);
    expect(scaleMax([point(0.15, 100)])).toBe(0.15);
    expect(scaleMax([point(1, 100)])).toBe(1);
  });

  it("gir aldri 0, så stolpene kan regnes ut", () => {
    expect(scaleMax([])).toBe(0.05);
    expect(scaleMax([point(0, 100)])).toBe(0.05);
  });
});

describe("compareAll", () => {
  it("skiller ut dem som sikkert er bedre eller svakere enn snittet", () => {
    const rows = [
      { ...point(0.3, 400), unit_name: "Høy" },
      { ...point(0.1, 400), unit_name: "Lav" },
      { ...point(0.2, 20), unit_name: "Liten" },
    ];
    const expected = { Høy: "worse", Lav: "better", Liten: "unclear" };
    expect(compareAll(rows, "lower_is_better")).toEqual(expected);
    expect(compareAll([], "lower_is_better")).toEqual({});
  });
});
