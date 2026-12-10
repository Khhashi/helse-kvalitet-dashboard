"use client";

import { HospitalRow } from "@/components/HospitalRow";
import { IndicatorCards } from "@/components/IndicatorCards";
import { PageHeader } from "@/components/PageHeader";
import { AverageLabel } from "@/components/ResultBar";
import { ViewControls } from "@/components/ViewControls";
import {
  filterByIndicator,
  filterBySearch,
  filterByYear,
  getDefaultSortDescending,
  sortByScore,
} from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { compareToAverage, scaleMax, weightedAverage, type Comparison } from "@/lib/stats";
import { useQueryString } from "@/lib/useQueryString";
import { parseViewState, serializeViewState, type ViewState } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

function getHeadline(better: number, worse: number): string {
  if (better === 0 && worse === 0) return "Ingen skiller seg tydelig fra snittet";
  if (worse === 0)
    return `${better} helseforetak gjør det bedre enn snittet, ingen gjør det tydelig svakere`;
  if (better === 0)
    return `${worse} helseforetak gjør det svakere enn snittet, ingen gjør det tydelig bedre`;
  return `${better} helseforetak gjør det bedre enn snittet, ${worse} gjør det svakere`;
}

export function HospitalOverview({ allData, indicators, years }: Props) {
  const [query, setQuery] = useQueryString();
  const options = { data: allData, indicators, years };
  const view = parseViewState(query, options);
  const update = (change: Partial<ViewState>) =>
    setQuery(serializeViewState({ ...view, ...change }, options));

  const indicator = indicators.find((item) => item.indicator_id === view.indicatorId)!;
  const indicatorRows = filterByIndicator(allData, view.indicatorId);
  const yearRows = filterByYear(indicatorRows, String(view.year));
  const average = weightedAverage(yearRows) ?? 0;
  // Samme skala for alle årene, så stolpene kan sammenlignes når man bytter år.
  const max = scaleMax(indicatorRows);
  const countOf = (comparison: Comparison) =>
    yearRows.filter(
      (row) => compareToAverage(row, average, indicator.score_direction) === comparison,
    ).length;
  const sortDescending = view.sortDescending ?? getDefaultSortDescending(indicator);
  const rows = sortByScore(filterBySearch(yearRows, view.search), sortDescending);

  return (
    <>
      <PageHeader>
        <div className="mt-6 grid gap-5 sm:mt-10 lg:grid-cols-[2fr_1fr] lg:items-end">
          <h1 className="max-w-3xl text-[8vw] leading-none font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Hvordan går det etter mandeloperasjonen?
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted">
            Velg hva du lurer på, og se hvordan sykehusene gjør det sammenlignet med snittet.
          </p>
        </div>

        <IndicatorCards
          allData={allData}
          indicators={indicators}
          selectedId={view.indicatorId}
          year={view.year}
          onSelect={(indicatorId) => update({ indicatorId, sortDescending: null })}
        />
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-16">
        <div className="mb-8 max-w-3xl">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
            {yearRows.length === 0
              ? "Ingen tall for dette valget"
              : getHeadline(countOf("better"), countOf("worse"))}
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
            {indicator.plain_description}{" "}
            <strong className="font-semibold text-ink">
              {indicator.score_direction === "lower_is_better"
                ? "Et lavt tall er bra."
                : "Et høyt tall er bra."}
            </strong>
          </p>
        </div>

        <ViewControls
          years={years}
          selectedYear={view.year}
          search={view.search}
          onYearChange={(year) => update({ year })}
          onSearchChange={(search) => update({ search })}
        />

        <div className="overflow-hidden rounded-3xl bg-white">
          <div className="p-6">
            <p
              className="mb-3 text-sm text-gray-600"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              Viser {rows.length} treff
            </p>

            <div className="overflow-x-auto rounded-lg border border-gray-100">
              <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-ink text-sm">
                    <th scope="col" className="w-26 pb-1 align-bottom font-semibold sm:w-48">
                      Helseforetak
                    </th>
                    <th scope="col" className="px-1 align-bottom sm:px-5">
                      <span className="sr-only">Sammenlignet med snittet</span>
                      {yearRows.length > 0 && (
                        <AverageLabel
                          average={average}
                          max={max}
                          label={`Snitt ${formatScore(average)}`}
                        />
                      )}
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortDescending ? "descending" : "ascending"}
                      className="w-19 pb-1 text-right align-bottom font-semibold sm:w-26"
                    >
                      <button
                        type="button"
                        onClick={() => update({ sortDescending: !sortDescending })}
                        className="cursor-pointer"
                      >
                        Resultat {sortDescending ? "↓" : "↑"}
                      </button>
                    </th>
                    <th
                      scope="col"
                      className="hidden w-24 pb-1 text-right align-bottom font-semibold sm:table-cell"
                    >
                      Pasienter
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-muted">
                        Ingen helseforetak samsvarer med valgte søk og filtre.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <HospitalRow
                        key={row.unit_name}
                        row={row}
                        average={average}
                        max={max}
                        comparison={compareToAverage(row, average, indicator.score_direction)}
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
