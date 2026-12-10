"use client";

import { PageHeader } from "@/components/PageHeader";
import { ResultList } from "@/components/ResultList";
import {
  filterByIndicator,
  filterByYear,
  getDefaultSortDescending,
  sortByScore,
} from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { isHelseNord } from "@/lib/hospitals";
import { scaleMax, weightedAverage } from "@/lib/stats";
import { useQueryString } from "@/lib/useQueryString";
import { parseViewState, serializeViewState, type ViewState } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

export function HospitalOverview({ allData, indicators, years }: Props) {
  const [query, setQuery] = useQueryString();
  const options = { indicators, years };
  const view = parseViewState(query, options);
  const update = (change: Partial<ViewState>) =>
    setQuery(serializeViewState({ ...view, ...change }, options));

  const indicator = indicators.find((item) => item.indicator_id === view.indicatorId)!;
  const indicatorRows = filterByIndicator(allData, view.indicatorId);
  const yearRows = filterByYear(indicatorRows, view.year);
  const northRows = yearRows.filter((row) => isHelseNord(row.unit_name));
  const average = weightedAverage(yearRows);
  const northAverage = weightedAverage(northRows);
  const rows = sortByScore(
    view.showAll ? yearRows : northRows,
    getDefaultSortDescending(indicator),
  );

  return (
    <>
      <PageHeader>
        <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight sm:mt-8 sm:text-6xl">
          Etter mandeloperasjon
        </h1>
        <div role="group" aria-label="Velg tema" className="mt-8 flex flex-wrap gap-2">
          {indicators.map((item) => (
            <button
              key={item.indicator_id}
              type="button"
              aria-pressed={item.indicator_id === view.indicatorId}
              onClick={() => update({ indicatorId: item.indicator_id })}
              className="min-h-12 cursor-pointer rounded-full bg-white px-5 text-lg font-medium hover:bg-ground aria-pressed:bg-brand aria-pressed:text-white sm:px-7"
            >
              {item.plain_title}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
        {average === null || northAverage === null ? (
          <p className="text-xl">Ingen tall for dette valget</p>
        ) : (
          <>
            <p aria-live="polite">
              <strong className="block text-7xl font-semibold tracking-tight text-brand sm:text-8xl">
                {formatScore(northAverage)}
              </strong>
              <span className="mt-4 block text-xl leading-relaxed sm:text-2xl">
                av pasientene i Helse Nord {indicator.plain_result}. Snittet for alle helseforetak
                er {formatScore(average)}.
              </span>
            </p>

            <div className="mt-12 mb-8 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight">
                {indicator.score_direction === "lower_is_better" ? "Lavest" : "Høyest"} er best
              </h2>
              <label>
                <span className="sr-only">År</span>
                <select
                  value={view.year}
                  onChange={(event) => update({ year: Number(event.target.value) })}
                  className="min-h-12 cursor-pointer rounded-full border-r-12 border-transparent bg-brand-soft pl-5 text-lg font-medium text-brand"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <ResultList
              rows={rows}
              average={average}
              max={scaleMax(indicatorRows)}
              direction={indicator.score_direction}
            />

            <button
              type="button"
              onClick={() => update({ showAll: !view.showAll })}
              className="mt-10 min-h-12 w-full cursor-pointer rounded-full bg-brand-soft px-6 text-lg font-medium text-brand hover:bg-brand hover:text-white"
            >
              {view.showAll ? "Vis bare Helse Nord" : "Vis hele landet"}
            </button>
          </>
        )}
      </div>
    </>
  );
}
