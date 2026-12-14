import { describe, expect, it } from "vitest";
import { axisTicks } from "./YearBars";

const percent = (ticks: number[]) => ticks.map((tick) => Math.round(tick * 1000) / 10);

describe("axisTicks", () => {
  it("bruker runde steg i stedet for fem like deler", () => {
    expect(percent(axisTicks(0, 0.25).ticks)).toEqual([25, 20, 15, 10, 5, 0]);
    expect(percent(axisTicks(0, 0.1).ticks)).toEqual([10, 8, 6, 4, 2, 0]);
    expect(percent(axisTicks(0, 0.3).ticks)).toEqual([30, 20, 10, 0]);
  });

  it("utvider til nærmeste steg og går aldri over 100 %", () => {
    expect(axisTicks(0.82, 1)).toMatchObject({ min: 0.8, max: 1 });
    expect(percent(axisTicks(0.75, 1).ticks)).toEqual([100, 95, 90, 85, 80, 75]);
  });

  it("gir aldri flere enn seks linjer", () => {
    for (const [min, max] of [
      [0, 0.02],
      [0, 0.06],
      [0, 0.45],
      [0.5, 1],
    ]) {
      expect(axisTicks(min, max).ticks.length).toBeLessThanOrEqual(6);
    }
  });
});
