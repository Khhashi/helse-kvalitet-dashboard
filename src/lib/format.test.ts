import { describe, expect, it } from "vitest";
import { formatInterval, formatScore } from "./format";
import { getShortName, isHelseNord } from "./hospitals";

describe("norsk tallformat", () => {
  it("bruker desimalkomma og hardt mellomrom", () => {
    expect(formatScore(0.0884)).toBe("8,8 %");
    expect(formatInterval(0.02, 0.1)).toBe("2,0–10,0 %");
  });
});

describe("korte navn", () => {
  it("bruker sykehusenes egne navn i Helse Nord", () => {
    expect(getShortName("Bergen HF")).toBe("Bergen");
    expect(getShortName("Nordland HF")).toBe("Nordlandssykehuset");
    expect(isHelseNord("Nordland HF")).toBe(true);
    expect(isHelseNord("Bergen HF")).toBe(false);
  });
});
