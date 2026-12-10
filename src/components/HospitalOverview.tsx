"use client";

import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ComparePanel, seriesColors } from "@/components/ComparePanel";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { PeopleDots } from "@/components/PeopleDots";
import { AverageLabel, ResultBar } from "@/components/ResultBar";
import {
  filterByIndicator,
  filterBySearch,
  filterByYear,
  getDefaultSortDescending,
  getUniqueHospitalNames,
  sortByName,
  sortByPatients,
  sortByScore,
} from "@/lib/filters";
import { formatChange, formatOutOf100, formatScore } from "@/lib/format";
import { getFullName } from "@/lib/hospitals";
import {
  compareToAverage,
  FEW_PATIENTS,
  scaleMax,
  weightedAverage,
  type Comparison,
} from "@/lib/stats";
import { useQueryString } from "@/lib/useQueryString";
import {
  MAX_COMPARED,
  parseViewState,
  serializeViewState,
  toggleCompared,
  type SortKey,
  type ViewState,
} from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

const sorters = { name: sortByName, score: sortByScore, patients: sortByPatients };
const groupOrder: Comparison[] = ["better", "unclear", "worse"];
const groupNotes: Record<Comparison, string> = {
  better: "Forskjellen er trolig ikke tilfeldig.",
  unclear: "Forskjellen fra snittet kan være tilfeldig.",
  worse: "Forskjellen er trolig ikke tilfeldig.",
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
  const compare = (row: HospitalDataPoint) =>
    compareToAverage(row, average, indicator.score_direction);

  const defaultDescending: Record<SortKey, boolean> = {
    name: false,
    score: getDefaultSortDescending(indicator),
    patients: true,
  };
  const descending = view.sortDescending ?? defaultDescending[view.sortKey];
  const rows = sorters[view.sortKey](filterBySearch(yearRows, view.search), descending);

  const countOf = (comparison: Comparison) =>
    yearRows.filter((row) => compare(row) === comparison).length;
  const isReversed = view.sortKey === "score" && descending !== defaultDescending.score;
  const groups = (isReversed ? [...groupOrder].reverse() : groupOrder)
    .map((comparison) => ({
      comparison,
      rows: rows.filter((row) => compare(row) === comparison),
    }))
    .filter((group) => group.rows.length > 0);
  const namesThisYear = new Set(yearRows.map((row) => row.unit_name));
  const missing = getUniqueHospitalNames(indicatorRows).filter((name) => !namesThisYear.has(name));
  const comparedCount = view.compared.filter(Boolean).length;
  const isFull = comparedCount === MAX_COMPARED;

  function sortHeader(key: SortKey, label: string, className = "") {
    const isActive = view.sortKey === key;
    return (
      <th
        scope="col"
        aria-sort={isActive ? (descending ? "descending" : "ascending") : undefined}
        className={`pb-1 align-bottom font-semibold ${className}`}
      >
        <button
          type="button"
          onClick={() => update({ sortKey: key, sortDescending: isActive ? !descending : null })}
          className="min-h-8 cursor-pointer whitespace-nowrap hover:underline"
        >
          {label}
          <span aria-hidden="true" className="inline-block w-4 text-center">
            {isActive ? (descending ? "↓" : "↑") : ""}
          </span>
        </button>
      </th>
    );
  }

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

        <div
          role="group"
          aria-label="Velg hva du vil se"
          className="mt-8 grid gap-2 sm:mt-12 md:grid-cols-3 md:gap-3"
        >
          {indicators.map((item) => {
            const itemRows = filterByIndicator(allData, item.indicator_id);
            const averageIn = (year: number | undefined) =>
              weightedAverage(filterByYear(itemRows, String(year)));
            const current = averageIn(view.year);
            const previous = view.year === undefined ? null : averageIn(view.year - 1);
            const isSelected = item.indicator_id === view.indicatorId;

            return (
              <button
                key={item.indicator_id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => update({ indicatorId: item.indicator_id, sortDescending: null })}
                className={`grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 rounded-2xl px-4 py-3 text-left motion-safe:transition-colors md:grid-cols-1 md:grid-rows-[1fr_auto_auto_auto] md:items-start md:rounded-3xl md:p-6 ${
                  isSelected ? "bg-brand-deep text-white" : "bg-white text-ink hover:bg-brand-soft"
                }`}
              >
                <span className="font-medium md:text-lg">{item.plain_title}</span>
                <span className="row-span-2 text-2xl font-semibold tracking-tight md:row-span-1 md:mt-3 md:text-5xl">
                  {current === null ? "–" : formatScore(current)}
                </span>
                <span className={`text-sm md:mt-2 ${isSelected ? "text-white/85" : "text-muted"}`}>
                  {current !== null && (
                    <span className="block md:text-base">{formatOutOf100(current)}</span>
                  )}
                  {current !== null && previous !== null && view.year !== undefined && (
                    <span className="hidden md:block">
                      {formatChange(current, previous, view.year - 1)}
                    </span>
                  )}
                </span>
                {current !== null && (
                  <span
                    className={`col-span-2 mt-3 md:col-span-1 md:mt-5 md:block ${
                      isSelected ? "block text-white" : "hidden text-brand"
                    }`}
                  >
                    <PeopleDots count={Math.round(current * 100)} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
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

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <fieldset>
            <legend className="sr-only">År</legend>
            <div className="flex rounded-full bg-white p-1">
              {years.map((year) => (
                <label
                  key={year}
                  className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-3 sm:px-5 font-medium text-muted hover:text-ink has-checked:bg-brand-deep has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand motion-safe:transition-colors"
                >
                  <input
                    type="radio"
                    name="year"
                    value={year}
                    checked={year === view.year}
                    onChange={() => update({ year })}
                    className="sr-only"
                  />
                  {year}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="relative block sm:w-72">
            <span className="sr-only">Søk etter helseforetak</span>
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted"
            >
              <path
                d="M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3Zm4.5 10.5L17 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              placeholder="Søk etter helseforetak"
              value={view.search}
              onChange={(event) => update({ search: event.target.value })}
              className="h-13 w-full rounded-full bg-white pr-4 pl-12 text-base placeholder:text-muted"
            />
          </label>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <div
            className={`lg:sticky lg:top-6 lg:order-2 ${comparedCount === 0 ? "hidden lg:block" : ""}`}
          >
            <ComparePanel
              rows={indicatorRows}
              indicator={indicator}
              years={years}
              compared={view.compared}
              onRemove={(name) => update({ compared: toggleCompared(view.compared, name) })}
            />
          </div>

          <div className="min-w-0 rounded-3xl bg-white px-3 py-4 sm:p-8">
            <div className="mb-6 text-sm leading-relaxed text-muted">
              <p className="text-base text-ink">
                Jo lengre stolpe, jo større andel av pasientene. Den loddrette streken er snittet.
              </p>
              <p role="status" aria-live="polite" aria-atomic="true">
                Viser {rows.length} treff. Huk av opptil {MAX_COMPARED} for å se utviklingen år for
                år.
              </p>
            </div>

            <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">
              <caption className="sr-only">
                {indicator.plain_title} per helseforetak, {view.year}
              </caption>
              <thead>
                <tr className="border-b border-ink text-sm">
                  <th scope="col" className="w-9 sm:w-11">
                    <span className="sr-only">Sammenlign</span>
                  </th>
                  {sortHeader("name", "Helseforetak", "w-26 sm:w-48")}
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
                  {sortHeader("score", "Resultat", "w-19 text-right sm:w-26")}
                  {sortHeader("patients", "Pasienter", "hidden w-24 text-right sm:table-cell")}
                </tr>
              </thead>
              {rows.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-muted">
                      <p>Ingen helseforetak samsvarer med valgte søk og filtre.</p>
                      {view.search && (
                        <button
                          type="button"
                          onClick={() => update({ search: "" })}
                          className="mt-2 min-h-11 cursor-pointer font-medium text-brand underline underline-offset-2"
                        >
                          Nullstill søket
                        </button>
                      )}
                    </td>
                  </tr>
                </tbody>
              ) : (
                groups.map((group) => (
                  <tbody key={group.comparison}>
                    <tr>
                      <th
                        scope="rowgroup"
                        colSpan={4}
                        className="border-b border-line pt-8 pb-3 font-normal"
                      >
                        <span className="flex items-center gap-2 text-lg font-semibold">
                          <ComparisonMark comparison={group.comparison} />
                          {comparisonLabels[group.comparison]} ({group.rows.length})
                        </span>
                        <span className="text-sm text-muted">{groupNotes[group.comparison]}</span>
                      </th>
                      <td className="hidden border-b border-line sm:table-cell" />
                    </tr>
                    {group.rows.map((row) => {
                      const slot = view.compared.indexOf(row.unit_name);
                      const isCompared = slot !== -1;
                      const hasFewPatients = row.patients < FEW_PATIENTS;
                      return (
                        <tr key={row.unit_name} className="border-b border-line hover:bg-mist">
                          <td>
                            <label className="relative flex h-13 cursor-pointer items-center">
                              <input
                                type="checkbox"
                                checked={isCompared}
                                disabled={isFull && !isCompared}
                                onChange={() =>
                                  update({ compared: toggleCompared(view.compared, row.unit_name) })
                                }
                                aria-label={`Sammenlign ${row.unit_name}`}
                                style={
                                  isCompared
                                    ? {
                                        background: seriesColors[slot],
                                        borderColor: "transparent",
                                      }
                                    : undefined
                                }
                                className="size-6 cursor-pointer appearance-none rounded-full border-2 border-unclear disabled:cursor-not-allowed disabled:opacity-35"
                              />
                              {isCompared && (
                                <svg
                                  viewBox="0 0 24 24"
                                  aria-hidden="true"
                                  className="pointer-events-none absolute left-0 size-6"
                                >
                                  <path
                                    d="m7 12.5 3.5 3.5L17 9"
                                    fill="none"
                                    stroke="white"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              )}
                            </label>
                          </td>
                          <th scope="row" className="py-1 font-medium">
                            <Link
                              href={`/hospital/${encodeURIComponent(row.unit_name)}`}
                              title={getFullName(row.unit_name)}
                              className="underline decoration-line decoration-2 underline-offset-4 hover:text-brand hover:decoration-brand"
                            >
                              {row.unit_name}
                            </Link>
                            {hasFewPatients && (
                              <span className="block text-xs font-normal text-muted">
                                Få pasienter ({row.patients})
                              </span>
                            )}
                          </th>
                          <td className="relative h-13">
                            <ResultBar
                              score={row.score}
                              average={average}
                              max={max}
                              comparison={group.comparison}
                            />
                          </td>
                          <td className="pr-4 text-right font-semibold whitespace-nowrap">
                            {formatScore(row.score)}
                          </td>
                          <td className="hidden pr-4 text-right text-muted sm:table-cell">
                            {row.patients}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                ))
              )}
            </table>
            {missing.length > 0 && yearRows.length > 0 && (
              <p className="mt-4 text-sm text-muted">
                Uten tall for {view.year}:{" "}
                {missing.map((name, index) => (
                  <span key={name}>
                    {index > 0 && ", "}
                    <Link
                      href={`/hospital/${encodeURIComponent(name)}`}
                      className="text-brand underline underline-offset-2"
                    >
                      {getFullName(name)}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>

      {comparedCount > 0 && (
        <div className="sticky bottom-3 z-20 flex justify-center px-4 pb-3 lg:hidden">
          <a
            href="#sammenligning"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("sammenligning")?.scrollIntoView();
            }}
            className="flex min-h-12 items-center rounded-full bg-brand-deep px-6 font-medium text-white shadow-lg"
          >
            Se sammenligningen ({comparedCount})
          </a>
        </div>
      )}
    </>
  );
}
