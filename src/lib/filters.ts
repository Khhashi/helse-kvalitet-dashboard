import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export function getDefaultSortDescending(indicator: IndicatorMeta): boolean {
  return indicator.score_direction === "higher_is_better";
}

export function filterByIndicator(
  data: HospitalDataPoint[],
  indicatorId: string
): HospitalDataPoint[] {
  return data.filter((d) => d.indicator_name === indicatorId);
}

export function filterByYear(
  data: HospitalDataPoint[],
  year: number | undefined
): HospitalDataPoint[] {
  return data.filter((d) => d.year === year);
}

export function sortByScore(
  data: HospitalDataPoint[],
  descending: boolean
): HospitalDataPoint[] {
  return [...data].sort((a, b) =>
    descending ? b.score - a.score : a.score - b.score
  );
}

export function getUniqueHospitalNames(data: HospitalDataPoint[]): string[] {
  return [...new Set(data.map((d) => d.unit_name))].sort((a, b) =>
    a.localeCompare(b, "nb")
  );
}
