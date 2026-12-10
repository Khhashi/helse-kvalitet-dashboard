import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export type Interval = { low: number; high: number };
export type Comparison = "better" | "worse" | "unclear";
export type Domain = [number, number];

export const FEW_PATIENTS = 50;

/** 95 % Wilson-intervall. Holder seg mellom 0 og 1 også når få pasienter gir 0 % eller 100 %. */
export function wilsonInterval(score: number, patients: number): Interval {
  if (patients === 0) return { low: 0, high: 1 };
  const z = 1.96;
  const z2 = z * z;
  const denominator = 1 + z2 / patients;
  const center = (score + z2 / (2 * patients)) / denominator;
  const margin =
    (z / denominator) *
    Math.sqrt((score * (1 - score)) / patients + z2 / (4 * patients * patients));
  return { low: Math.max(0, center - margin), high: Math.min(1, center + margin) };
}

/** Snitt vektet etter antall pasienter, så store og små helseforetak teller riktig. */
export function weightedAverage(rows: HospitalDataPoint[]): number | null {
  const patients = rows.reduce((sum, row) => sum + row.patients, 0);
  if (patients === 0) return null;
  return rows.reduce((sum, row) => sum + row.score * row.patients, 0) / patients;
}

/** Sier bare «bedre» eller «svakere» når hele intervallet ligger på én side av snittet. */
export function compareToAverage(
  row: HospitalDataPoint,
  average: number,
  direction: IndicatorMeta["score_direction"],
): Comparison {
  const { low, high } = wilsonInterval(row.score, row.patients);
  if (low <= average && high >= average) return "unclear";
  const isHigher = low > average;
  return isHigher === (direction === "higher_is_better") ? "better" : "worse";
}

/** Akse i hele 5 %-steg rundt verdiene, eller 10 %-steg når spennet er stort. */
export function niceDomain(values: number[]): Domain {
  if (values.length === 0) return [0, 1];
  const step = Math.max(...values) - Math.min(...values) > 0.15 ? 0.1 : 0.05;
  const low = Math.floor(Math.min(...values) / step + 1e-9) * step;
  const high = Math.ceil(Math.max(...values) / step - 1e-9) * step;
  const round = (value: number) => Math.round(value * 100) / 100;
  return [Math.max(0, round(low)), Math.min(1, round(Math.max(high, low + step)))];
}

/** Øverste verdi på en skala som starter på 0. */
export function scaleMax(rows: HospitalDataPoint[]): number {
  return niceDomain([0, ...rows.map((row) => row.score)])[1];
}

export function ticksFor([low, high]: Domain): number[] {
  const span = Math.round((high - low) * 100);
  const step = span <= 20 ? 5 : span <= 50 ? 10 : 20;
  const ticks: number[] = [];
  for (
    let t = Math.ceil(Math.round(low * 100) / step) * step;
    t <= Math.round(high * 100);
    t += step
  ) {
    ticks.push(t / 100);
  }
  return ticks;
}
