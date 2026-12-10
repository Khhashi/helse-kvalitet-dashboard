"use client";

import Link from "next/link";
import { ViewControls } from "@/components/ViewControls";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";
import {
  filterByIndicator,
  filterBySearch,
  filterByYear,
  getDefaultSortDescending,
  sortByScore,
} from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { useQueryString } from "@/lib/useQueryString";
import { parseViewState, serializeViewState, type ViewState } from "@/lib/viewState";

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

export function HospitalOverview({ allData, indicators, years }: Props) {
  const [query, setQuery] = useQueryString();
  const options = { data: allData, indicators, years };
  const view = parseViewState(query, options);
  const update = (change: Partial<ViewState>) =>
    setQuery(serializeViewState({ ...view, ...change }, options));

  const indicator = indicators.find((item) => item.indicator_id === view.indicatorId)!;
  const indicatorRows = filterByIndicator(allData, view.indicatorId);
  const yearRows = filterByYear(indicatorRows, String(view.year));
  const sortDescending = view.sortDescending ?? getDefaultSortDescending(indicator);
  const rows = sortByScore(filterBySearch(yearRows, view.search), sortDescending);

  return (
    <>
      <ViewControls
        years={years}
        selectedYear={view.year}
        search={view.search}
        onYearChange={(year) => update({ year })}
        onSearchChange={(search) => update({ search })}
      />
      <div className="overflow-hidden rounded-3xl bg-white">
        <div className="p-6">
          <label className="mb-4 block text-sm font-medium">
            <span className="sr-only">Velg kvalitetsindikator</span>
            <select
              value={view.indicatorId}
              onChange={(event) =>
                update({ indicatorId: event.target.value, sortDescending: null })
              }
              className="h-11 w-full rounded-full bg-mist px-4 text-base"
            >
              {indicators.map((item) => (
                <option key={item.indicator_id} value={item.indicator_id}>
                  {item.plain_title}
                </option>
              ))}
            </select>
          </label>

          <p
            className="mb-3 text-sm text-gray-600"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Viser {rows.length} treff
          </p>

          <p className="mb-4 rounded-lg bg-[#F0F3FA] px-3 py-2 text-sm text-gray-700">
            {indicator.plain_description}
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
                      <td className="p-3 font-semibold text-[#003283]">{formatScore(row.score)}</td>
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
    </>
  );
}
