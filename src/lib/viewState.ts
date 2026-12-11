import type { IndicatorMeta } from "@/types/hospital";

export type ViewState = {
  indicatorId: string;
  year: number;
  /** Helseforetakene som sammenlignes. Tom liste betyr at alle vises. */
  selected: string[];
  search?: string;
  bestFirst?: boolean;
};

type Options = { indicators: IndicatorMeta[]; years: number[]; unitNames: string[] };

/** Leser valgene fra URL-en. Ukjente verdier gir standardvisningen. */
export function parseViewState(
  query: string,
  { indicators, years, unitNames }: Options,
): ViewState {
  const params = new URLSearchParams(query);
  const ids = indicators.map((indicator) => indicator.indicator_id);
  return {
    indicatorId: ids.find((id) => id === params.get("resultat")) ?? ids[0],
    year: years.find((year) => String(year) === params.get("aar")) ?? Math.max(...years),
    selected: unitNames.filter((name) => params.getAll("sykehus").includes(name)),
    search: (params.get("sok") ?? "").slice(0, 100),
    bestFirst: params.get("sortering") !== "darligst",
  };
}

export function serializeViewState(view: ViewState): string {
  const { indicatorId, year, selected } = view;
  const params = new URLSearchParams({ resultat: indicatorId, aar: String(year) });
  for (const name of selected) params.append("sykehus", name);
  if (view.search) params.set("sok", view.search);
  if (!view.bestFirst) params.set("sortering", "darligst");
  return params.toString();
}
