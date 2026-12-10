import type { IndicatorMeta } from "@/types/hospital";

export type ViewState = {
  indicatorId: string;
  year: number | undefined;
  /** Viser bare Helse Nord når den er false. */
  showAll: boolean;
};

type Options = { indicators: IndicatorMeta[]; years: number[] };

/** Leser visningen fra URL-en. Ukjente verdier gir standardvalg i stedet for feil. */
export function parseViewState(query: string, { indicators, years }: Options): ViewState {
  const params = new URLSearchParams(query);
  const year = Number(params.get("aar"));

  return {
    indicatorId:
      indicators.find((item) => item.indicator_id === params.get("indikator"))?.indicator_id ??
      indicators[0].indicator_id,
    year: years.includes(year) ? year : years.length > 0 ? Math.max(...years) : undefined,
    showAll: params.get("vis") === "alle",
  };
}

/** Skriver bare det som avviker fra standardvisningen, så lenkene holder seg korte. */
export function serializeViewState(state: ViewState, { indicators, years }: Options): string {
  const params = new URLSearchParams();
  if (state.indicatorId !== indicators[0].indicator_id) params.set("indikator", state.indicatorId);
  if (state.year !== undefined && state.year !== Math.max(...years)) {
    params.set("aar", String(state.year));
  }
  if (state.showAll) params.set("vis", "alle");
  return params.toString();
}
