"use client";

import Link from "next/link";
import { IndicatorCards } from "@/components/IndicatorCards";
import { PageHeader } from "@/components/PageHeader";
import { ViewControls } from "@/components/ViewControls";
import {
  filterByIndicator,
  filterBySearch,
  filterByYear,
  getDefaultSortDescending,
  sortByScore,
} from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { compareToAverage, weightedAverage, type Comparison } from "@/lib/stats";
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
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-[#81A9E1] bg-[#F7F9FD] text-left">
                    <th className="p-3 font-semibold text-[#003283]">Helseforetak</th>
                    <th
                      aria-sort={sortDescending ? "descending" : "ascending"}
                      className="p-3 font-semibold text-[#003283]"
                    >
                      <button
                        onClick={() => update({ sortDescending: !sortDescending })}
                        className="flex items-center gap-1"
                      >
                        Kvalitetsscore {sortDescending ? "↓" : "↑"}
                      </button>
                    </th>
                    <th className="p-3 font-semibold text-[#003283]">Pasienter</th>
                    <th className="p-3 font-semibold text-[#003283]">År</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-gray-600">
                        Ingen helseforetak samsvarer med valgte søk og filtre.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-gray-100 last:border-0 hover:bg-[#F0F3FA]"
                      >
                        <td className="p-3">
                          <Link
                            href={`/hospital/${encodeURIComponent(row.unit_name)}`}
                            className="font-medium text-[#003283] hover:underline"
                          >
                            {row.unit_name}
                          </Link>
                        </td>
                        <td className="p-3 font-semibold text-[#003283]">
                          {formatScore(row.score)}
                        </td>
                        <td className="p-3 text-gray-700">{row.patients}</td>
                        <td className="p-3 text-gray-700">{row.year}</td>
                      </tr>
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
