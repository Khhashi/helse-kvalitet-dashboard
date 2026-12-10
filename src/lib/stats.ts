import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export type Interval = { low: number; high: number };
export type Comparison = "better" | "worse" | "unclear";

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

/** Høyeste verdi, rundet opp til nærmeste 5 %. Skalaen starter på 0 og er lik for alle årene. */
export function scaleMax(rows: HospitalDataPoint[]): number {
  const highest = Math.max(0, ...rows.map((row) => row.score));
  return Math.max(5, Math.ceil(highest * 20 - 1e-9) * 5) / 100;
}

/** Hvordan hvert helseforetak ligger mot snittet av alle radene. */
export function compareAll(
  rows: HospitalDataPoint[],
  direction: IndicatorMeta["score_direction"],
): Record<string, Comparison> {
  const average = weightedAverage(rows) ?? 0;
  return Object.fromEntries(
    rows.map((row) => [row.unit_name, compareToAverage(row, average, direction)]),
  );
}
