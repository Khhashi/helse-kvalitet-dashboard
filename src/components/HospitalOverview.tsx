"use client";

import { ComparePanel } from "@/components/ComparePanel";
import { HospitalTable } from "@/components/HospitalTable";
import { IndicatorCards } from "@/components/IndicatorCards";
import { PageHeader } from "@/components/PageHeader";
import { ViewControls } from "@/components/ViewControls";
import { filterByIndicator, filterByYear } from "@/lib/filters";
import { compareToAverage, weightedAverage, type Comparison } from "@/lib/stats";
import { useQueryString } from "@/lib/useQueryString";
import {
  parseViewState,
  serializeViewState,
  toggleCompared,
  type ViewState,
} from "@/lib/viewState";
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
  const comparedCount = view.compared.filter(Boolean).length;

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

          <HospitalTable
            indicator={indicator}
            indicatorRows={indicatorRows}
            view={view}
            onChange={update}
          />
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
