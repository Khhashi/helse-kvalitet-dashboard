import { describe, expect, it } from "vitest";
import norway from "@/data/norway.json";
import { getHospitalNames } from "./data";
import { getMapView, places } from "./places";

describe("kartet", () => {
  it("har alle helseforetakene i dataene, innenfor rammen", () => {
    expect(Object.keys(places).sort()).toEqual([...getHospitalNames()].sort());
    for (const { x, y } of Object.values(places)) {
      expect(x > 0 && x < norway.width && y > 0 && y < norway.height).toBe(true);
    }
  });

  it("viser hele landet, eller zoomer inn uten å gå utenfor kanten", () => {
    expect(getMapView(null)).toEqual({ x: 0, y: 0, scale: 1 });
    for (const unitName of getHospitalNames()) {
      const { x, y, scale } = getMapView(unitName);
      for (const offset of [x, y]) {
        expect(offset).toBeLessThanOrEqual(0);
        expect(offset).toBeGreaterThanOrEqual(100 - 100 * scale);
      }
    }
  });
});
