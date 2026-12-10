import { getUniqueHospitalNames } from "@/lib/filters";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export const MAX_COMPARED = 3;
export type SortKey = "name" | "score" | "patients";

/** Faste plasser, så et helseforetak beholder fargen sin når et annet fjernes. */
export type ComparedSlots = (string | null)[];

export type ViewState = {
  indicatorId: string;
  year: number | undefined;
  search: string;
  sortKey: SortKey;
  /** null betyr standardretningen for kolonnen. */
  sortDescending: boolean | null;
  compared: ComparedSlots;
};

type Options = {
  data: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

const sortKeys: SortKey[] = ["name", "score", "patients"];

/** Leser visningen fra URL-en. Ukjente verdier gir standardvalg i stedet for feil. */
export function parseViewState(query: string, { data, indicators, years }: Options): ViewState {
  const params = new URLSearchParams(query);
  const year = Number(params.get("aar"));
  const names = new Set(getUniqueHospitalNames(data));
  const requested = (params.get("sammenlign") ?? "").split(",").slice(0, MAX_COMPARED);
  const direction = params.get("retning");

  return {
    indicatorId:
      indicators.find((item) => item.indicator_id === params.get("indikator"))?.indicator_id ??
      indicators[0].indicator_id,
    year: years.includes(year) ? year : years.length > 0 ? Math.max(...years) : undefined,
    search: params.get("sok") ?? "",
    sortKey: sortKeys.find((key) => key === params.get("sorter")) ?? "score",
    sortDescending: direction === "ned" ? true : direction === "opp" ? false : null,
    compared: Array.from({ length: MAX_COMPARED }, (_, index) => {
      const name = requested[index];
      return name && names.has(name) && requested.indexOf(name) === index ? name : null;
    }),
  };
}

/** Skriver bare det som avviker fra standardvisningen, så lenkene holder seg korte. */
export function serializeViewState(state: ViewState, { indicators, years }: Options): string {
  const params = new URLSearchParams();
  if (state.indicatorId !== indicators[0].indicator_id) params.set("indikator", state.indicatorId);
  if (state.year !== undefined && state.year !== Math.max(...years)) {
    params.set("aar", String(state.year));
  }
  if (state.search) params.set("sok", state.search);
  if (state.sortKey !== "score") params.set("sorter", state.sortKey);
  if (state.sortDescending !== null) params.set("retning", state.sortDescending ? "ned" : "opp");
  if (state.compared.some(Boolean)) {
    params.set("sammenlign", state.compared.map((name) => name ?? "").join(","));
  }
  return params.toString();
}

export function toggleCompared(slots: ComparedSlots, name: string): ComparedSlots {
  if (slots.includes(name)) return slots.map((slot) => (slot === name ? null : slot));
  const free = slots.indexOf(null);
  return free === -1 ? slots : slots.map((slot, index) => (index === free ? name : slot));
}
