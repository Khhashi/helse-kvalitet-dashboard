"use client";

import { useState } from "react";
import { Assistant } from "@/components/Assistant";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { HospitalTable } from "@/components/HospitalTable";
import { NorwayMap } from "@/components/NorwayMap";
import { answerQuestion } from "@/lib/assistant";
import { filterByIndicator, filterByName, filterByYear, sortByScore } from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { getShortName } from "@/lib/hospitals";
import { compareAll, weightedAverage, type Comparison } from "@/lib/stats";
import { useQueryString } from "@/lib/useQueryString";
import { parseViewState, serializeViewState, type ViewState } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

const legend: Comparison[] = ["worse", "better", "unclear"];

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
  unitNames: string[];
};

/** Ett valg øverst styrer både tabellen og kartet. */
export function HospitalOverview({ allData, indicators, years, unitNames }: Props) {
  const [query, setQuery] = useQueryString();
  const [pointedAt, setPointedAt] = useState<string | null>(null);

  const view = parseViewState(query, { indicators, years, unitNames });
  const update = (change: Partial<ViewState>) =>
    setQuery(serializeViewState({ ...view, ...change }));

  const indicator = indicators.find((item) => item.indicator_id === view.indicatorId)!;
  const search = view.search ?? "";
  const bestFirst = view.bestFirst ?? true;
  const isDescending = bestFirst === (indicator.score_direction === "higher_is_better");

  // Snittet regnes av alle, også når tabellen bare viser noen få.
  const yearRows = filterByYear(filterByIndicator(allData, view.indicatorId), view.year);
  const average = weightedAverage(yearRows);
  const comparisons = compareAll(yearRows, indicator.score_direction);
  const selectedRows = yearRows.filter((row) => view.selected.includes(row.unit_name));
  const visibleRows = filterByName(yearRows, search);
  const matchesAcrossData = search.trim() ? filterByName(allData, search) : [];

  // Kartet følger raden man peker på, eller det ene treffet i et søk.
  const onlyMatch = search && visibleRows.length === 1 ? visibleRows[0].unit_name : null;
  const focused = yearRows.find((row) => row.unit_name === pointedAt)?.unit_name ?? onlyMatch;

  function toggle(unitName: string) {
    update({
      selected: view.selected.includes(unitName)
        ? view.selected.filter((name) => name !== unitName)
        : [...view.selected, unitName],
    });
  }

  function ask(question: string) {
    const answer = answerQuestion(question, { allData, indicators, view });
    if (answer.view) {
      update(answer.view);
    }
    return answer;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-col items-center gap-y-5 px-1 pt-6 pb-2 text-center lg:pt-12 lg:pb-4">
        <div>
          <h1 className="text-[min(2.6rem,11.5vw)] leading-none font-semibold tracking-tighter text-brand sm:text-6xl lg:whitespace-nowrap lg:text-5xl xl:text-6xl">
            Kvalitetsdata for helseforetak
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-balance text-muted sm:text-lg">
            Se tall for blødning, smerter og symptomfrihet etter mandeloperasjon.
          </p>
        </div>
        {average !== null && (
          <p className="flex flex-col items-center justify-center gap-x-5 gap-y-1 sm:flex-row">
            <strong className="text-5xl font-semibold tracking-tighter whitespace-nowrap text-accent sm:text-6xl">
              {formatScore(average)}
            </strong>
            <span className="max-w-72 text-lg leading-snug sm:text-left">
              <span className="block font-semibold">Snittet i {view.year}</span>
              Andelen som {indicator.plain_result}
            </span>
          </p>
        )}
      </div>

      <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-3 lg:mt-8">
        <div
          role="group"
          aria-label="Velg resultat"
          className="flex w-full rounded-full bg-white p-1 shadow-sm sm:w-auto"
        >
          {indicators.map((option) => (
            <button
              key={option.indicator_id}
              type="button"
              aria-pressed={option === indicator}
              onClick={() => update({ indicatorId: option.indicator_id })}
              className={`min-h-12 flex-auto cursor-pointer rounded-full px-2 font-medium sm:px-6 ${
                option === indicator ? "bg-brand text-white" : "text-brand hover:bg-brand-soft"
              }`}
            >
              {option.plain_title}
            </button>
          ))}
        </div>
        <div className="relative">
          <select
            aria-label="År"
            value={view.year}
            onChange={(event) => update({ year: Number(event.target.value) })}
            className="h-14 min-w-28 cursor-pointer appearance-none rounded-full border border-line bg-white px-5 pr-11 font-semibold text-brand shadow-sm [color-scheme:light] transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {years.toReversed().map((year) => (
              <option key={year} value={year} className="bg-white text-ink">
                {year}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 fill-none stroke-brand stroke-2"
          >
            <path d="m5 7 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <label className="relative min-w-0 flex-1">
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 fill-none stroke-brand stroke-2"
          >
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4.5 4.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            aria-label="Søk etter sykehus eller by"
            placeholder="Sykehus eller by"
            value={search}
            onChange={(event) => {
              setPointedAt(null);
              update({ search: event.target.value });
            }}
            className="h-14 w-full rounded-full bg-white pr-5 pl-13 shadow-sm placeholder:text-muted"
          />
        </label>
      </div>
      <div className="mt-3 lg:contents">
        <Assistant onAsk={ask} />
      </div>

      {/* Fast høyde og ingen automatisk rulling, så kartet står stille når tabellen blir kortere. */}
      <div className="mt-6 grid gap-4 [overflow-anchor:none] lg:min-h-264 lg:grid-cols-2">
        <div className="self-start rounded-4xl bg-sky/35 p-5 sm:p-6 lg:sticky lg:top-4 lg:order-last">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
            {legend.map((comparison) => (
              <li key={comparison} className="flex items-center gap-2">
                <ComparisonMark comparison={comparison} />
                {comparisonLabels[comparison]}
              </li>
            ))}
          </ul>
          <NorwayMap
            comparisons={comparisons}
            selected={view.selected}
            focused={focused}
            followFocus={onlyMatch !== null && pointedAt === null}
            onSelect={toggle}
          />
        </div>

        <div className="min-w-0 self-start rounded-4xl bg-white p-2.5 sm:p-5 lg:sticky lg:top-4">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-5 gap-y-3 px-2 sm:px-3">
            <p role="status" className="min-w-0 flex-1 basis-full sm:basis-auto">
              {view.selected.length > 0
                ? `${view.selected.length} valgt. Velg flere eller se kvalitetsdataene under.`
                : visibleRows.length > 0
                  ? "Velg foretakene i lista for å se kvalitetsdataene under. Trykk på et sykehusnavn for tall og grafer."
                  : matchesAcrossData.length > 0
                    ? `Ingen tall for «${search.trim()}» for ${indicator.plain_title} i ${view.year}. Prøv et annet år eller resultat.`
                    : search.trim()
                      ? `Ingen treff for «${search.trim()}». Prøv et annet navn.`
                      : `Ingen tall for ${indicator.plain_title} i ${view.year}.`}
            </p>
            {view.selected.length > 0 && (
              <button
                type="button"
                onClick={() => update({ selected: [] })}
                className="min-h-11 ml-auto shrink-0 cursor-pointer rounded-full bg-brand-soft px-5 font-medium text-brand hover:bg-brand hover:text-white"
              >
                Vis alle
              </button>
            )}
          </div>
          {view.selected.length > 0 && (
            <section
              aria-label="Kvalitetsdata for valgte foretak"
              className="mx-2 mt-4 mb-4 rounded-3xl bg-ground p-4 sm:mx-3 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="font-semibold text-brand">Kvalitetsdata for foretak i {view.year}</h2>
                <p className="text-sm text-muted">
                  Nasjonalt snitt: {average === null ? "ingen tall" : formatScore(average)} · {indicator.plain_title}
                </p>
              </div>
              <div data-testid="comparison-cards" className="mt-3 grid gap-3 md:hidden">
                {view.selected.map((unitName) => {
                  const row = selectedRows.find((item) => item.unit_name === unitName);
                  const comparison = comparisons[unitName];

                  return (
                    <article key={unitName} className="rounded-2xl bg-white p-4">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-semibold text-brand">{getShortName(unitName)}</h3>
                        <button
                          type="button"
                          aria-label={`Fjern ${getShortName(unitName)} fra sammenligningen`}
                          onClick={() => toggle(unitName)}
                          className="min-h-9 shrink-0 cursor-pointer rounded-full border border-line px-3 text-xs font-medium text-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          Fjern
                        </button>
                      </div>
                      {!row ? (
                        <p className="mt-3 text-sm text-muted">Ingen tall for {view.year}</p>
                      ) : (
                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                          <div>
                            <dt className="text-muted">Resultat</dt>
                            <dd className="font-semibold">{formatScore(row.score)}</dd>
                          </div>
                          <div>
                            <dt className="text-muted">Pasienter</dt>
                            <dd>{row.patients}</dd>
                          </div>
                          <div className="col-span-2">
                            <dt className="text-muted">Mot snittet</dt>
                            <dd className="mt-1 flex items-center gap-2">
                              <ComparisonMark comparison={comparison} />
                              {comparisonLabels[comparison]}
                            </dd>
                          </div>
                        </dl>
                      )}
                    </article>
                  );
                })}
              </div>
              <div
                data-testid="comparison-table"
                tabIndex={0}
                className="mt-3 hidden overflow-x-auto focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-accent md:block"
              >
                <table className="w-full text-left text-sm">
                  <thead className="text-muted">
                    <tr className="border-b border-line">
                      <th scope="col" className="py-2 pr-4 font-medium">Helseforetak</th>
                      <th scope="col" className="py-2 pr-4 font-medium">Resultat</th>
                      <th scope="col" className="py-2 pr-4 font-medium">Pasienter</th>
                      <th scope="col" className="py-2 font-medium">Mot snittet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {view.selected.map((unitName) => {
                      const row = selectedRows.find((item) => item.unit_name === unitName);
                      const comparison = comparisons[unitName];

                      return (
                        <tr key={unitName} className="border-b border-line last:border-0">
                          <th scope="row" className="py-2 pr-4 font-medium text-brand">
                            <div className="flex items-center justify-between gap-3">
                              <span>{getShortName(unitName)}</span>
                              <button
                                type="button"
                                aria-label={`Fjern ${getShortName(unitName)} fra sammenligningen`}
                                onClick={() => toggle(unitName)}
                                className="min-h-9 shrink-0 cursor-pointer rounded-full border border-line px-3 text-xs font-medium text-brand hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-accent"
                              >
                                Fjern
                              </button>
                            </div>
                          </th>
                          {!row ? (
                            <td colSpan={3} className="py-2 text-muted">
                              Ingen tall for {view.year}
                            </td>
                          ) : (
                            <>
                              <td className="py-2 pr-4 font-semibold">{formatScore(row.score)}</td>
                              <td className="py-2 pr-4 text-muted">{row.patients}</td>
                              <td className="py-2">
                                <span className="flex items-center gap-2 whitespace-nowrap">
                                  <ComparisonMark comparison={comparison} />
                                  {comparisonLabels[comparison]}
                                </span>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Resultatene viser forskjeller i tallene, men sier ikke alene hvilket sykehus som er best.
              </p>
            </section>
          )}
          {visibleRows.length > 0 && (
            <HospitalTable
              rows={sortByScore(visibleRows, isDescending)}
              comparisons={comparisons}
              selected={view.selected}
              returnTo={`/?${serializeViewState(view)}`}
              isDescending={isDescending}
              onFocus={setPointedAt}
              onSort={() => update({ bestFirst: !bestFirst })}
              onToggle={toggle}
            />
          )}
          {selectedRows.length < view.selected.length && (
            <p className="mt-3 px-3 text-muted">
              Noen av sykehusene har ikke tall for {view.year}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
