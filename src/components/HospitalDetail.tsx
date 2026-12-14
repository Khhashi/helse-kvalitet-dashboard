"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { YearBars } from "@/components/YearBars";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { filterByIndicator, filterByYear } from "@/lib/filters";
import { formatInterval, formatScore } from "@/lib/format";
import { getFullName, getShortName } from "@/lib/hospitals";
import { compareToAverage, weightedAverage, wilsonInterval } from "@/lib/stats";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  hospitalName: string;
  hospitalNames: string[];
  initialComparisonName: string | null;
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
  returnTo: string;
};

export function HospitalDetail({
  hospitalName,
  hospitalNames,
  initialComparisonName,
  allData,
  indicators,
  years,
  returnTo,
}: Props) {
  const [comparisonName, setComparisonName] = useState(initialComparisonName ?? "");
  const comparisonCookieName = "helse_compare_" + encodeURIComponent(hospitalName).replace(/%/g, "_");

  useEffect(() => {
    const storageKey = `helse_open_years:${encodeURIComponent(hospitalName)}`;
    const panels = [...document.querySelectorAll<HTMLDetailsElement>("[data-year-details]")];
    let openPanels = new Set<string>();
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(saved)) openPanels = new Set(saved.filter((value): value is string => typeof value === "string"));
    } catch {
      openPanels = new Set();
    }
    panels.forEach((panel) => { panel.open = openPanels.has(panel.dataset.yearDetails || ""); });
    const saveOpenPanels = () => {
      const open = panels.filter((panel) => panel.open).map((panel) => panel.dataset.yearDetails).filter((value): value is string => Boolean(value));
      try {
        if (open.length) window.localStorage.setItem(storageKey, JSON.stringify(open));
        else window.localStorage.removeItem(storageKey);
      } catch {
        // Keep the page usable if browser storage is unavailable.
      }
    };
    panels.forEach((panel) => panel.addEventListener("toggle", saveOpenPanels));
    return () => panels.forEach((panel) => panel.removeEventListener("toggle", saveOpenPanels));
  }, [hospitalName]);

  function updateComparison(nextName: string) {
    setComparisonName(nextName);
    const url = new URL(window.location.href);
    if (nextName) {
      url.searchParams.set("compare", nextName);
      document.cookie = `${comparisonCookieName}=${encodeURIComponent(nextName)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    } else {
      url.searchParams.delete("compare");
      document.cookie = `${comparisonCookieName}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
    window.history.replaceState(null, "", url);
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
      <Link
        href={returnTo}
        className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-medium text-brand hover:bg-brand hover:text-white"
      >
        Til oversikten
      </Link>
      <div className="mt-8 mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-[min(2.6rem,9vw)] leading-none font-semibold tracking-tighter text-brand sm:text-6xl">
            {getShortName(hospitalName)}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">
            Resultater etter mandeloperasjon
          </p>
        </div>
        <div className="w-full rounded-3xl border border-line bg-white/75 p-4 sm:p-5 lg:w-[32rem]">
          <label
            htmlFor="hospital-comparison"
            className="mb-2 block text-base font-semibold text-ink"
          >
            Vis også tall for
          </label>
          <div className="relative">
            <select
              id="hospital-comparison"
              value={comparisonName}
              onChange={(event) => updateComparison(event.target.value)}
              className="h-14 w-full cursor-pointer appearance-none truncate rounded-full border border-line bg-white pr-24 pl-5 font-semibold text-brand shadow-sm [color-scheme:light] transition-colors outline-none hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand"
            >
              <option value="">Velg et sykehus</option>
              {hospitalNames
                .filter((name) => name !== hospitalName)
                .map((name) => (
                  <option key={name} value={name}>
                    {getFullName(name)}
                  </option>
                ))}
            </select>
            {comparisonName && (
              <button
                type="button"
                onClick={() => updateComparison("")}
                aria-label="Fjern valgt foretak"
                className="absolute top-1/2 right-11 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-brand-soft text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 fill-none stroke-current stroke-2">
                  <path d="m6 6 8 8M14 6l-8 8" strokeLinecap="round" />
                </svg>
              </button>
            )}
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2 fill-none stroke-brand stroke-2"
            >
              <path d="m5 7 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="mt-2 min-h-[3lh] text-sm leading-relaxed text-muted">
            {comparisonName
              ? `Grafene viser tall for ${getShortName(hospitalName)} og ${getShortName(comparisonName)}. Landssnittet vises også.`
              : "Velg et sykehus for å se tallene ved siden av hverandre."}
          </p>
        </div>
      </div>

      <div className="grid items-stretch gap-6 lg:grid-cols-3">
        {indicators.map((indicator) => {
          const indicatorRows = filterByIndicator(allData, indicator.indicator_id);
          const rows = indicatorRows
            .filter((row) => row.unit_name === hospitalName)
            .sort((a, b) => b.year - a.year);
          const comparisonRows = comparisonName
            ? indicatorRows
                .filter((row) => row.unit_name === comparisonName)
                .sort((a, b) => b.year - a.year)
            : [];
          const averages = years.map((year) => ({
            year,
            average: weightedAverage(filterByYear(indicatorRows, year)),
          }));
          const latest = rows[0];
          const periodAverage = weightedAverage(rows);
          const comparisonPeriodAverage = weightedAverage(comparisonRows);
          // Uten valgt sykehus brukes navnet bare til å holde plassen i den usynlige varianten.
          const shownComparison = comparisonName || hospitalName;
          const periodLabel = `${Math.min(...years)}–${Math.max(...years)}`;
          const latestAverage = averages.find((item) => item.year === latest?.year)?.average ?? 0;
          const comparison =
            latest && compareToAverage(latest, latestAverage, indicator.score_direction);

          return (
            <section
              key={indicator.indicator_id}
              // Subgrid: overskrift, tall, graf og «Se alle år» står på samme høyde i alle tre kortene.
              className="flex min-w-0 flex-col rounded-4xl bg-white p-5 sm:p-7 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:gap-y-0"
            >
              {!latest || !comparison ? (
                <h2 className="text-xl font-semibold">Ingen tall: {indicator.plain_title}</h2>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-brand">{indicator.plain_title}</h2>
                  {/*
                    Begge variantene ligger i samme rute. Den som ikke vises, holder plassen sin, så
                    grafen og resten av kortet står stille når man velger et sykehus å sammenligne med.
                  */}
                  <div className="mt-4 mb-8 grid">
                    <div className={`[grid-area:1/1] ${comparisonName ? "invisible" : ""}`}>
                      <p className="text-lg leading-snug">
                        <strong className="mb-1 block text-5xl font-semibold tracking-tighter text-chart-hospital">
                          {formatScore(latest.score)}
                        </strong>
                        {indicator.plain_result} i {latest.year}
                      </p>
                    </div>
                    <div className={`[grid-area:1/1] ${comparisonName ? "" : "invisible"}`}>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          {
                            name: hospitalName,
                            score: periodAverage,
                            isComparison: false,
                          },
                          {
                            name: shownComparison,
                            score: comparisonName ? comparisonPeriodAverage : periodAverage,
                            isComparison: true,
                          },
                        ].map(({ name, score, isComparison }) => (
                          <div key={String(isComparison)} className={`min-w-0 rounded-2xl p-3 ring-1 ${
                              isComparison
                                ? "bg-chart-comparison/5 ring-chart-comparison/20"
                                : "bg-brand/5 ring-brand/20"
                            }`}>
                            <span className={`block truncate text-sm font-semibold ${
                              isComparison ? "text-chart-comparison" : "text-brand"
                            }`}>
                              {getShortName(name)}
                            </span>
                            {score !== null ? (
                              <>
                                <strong className={`mt-1 block text-4xl font-semibold tracking-tighter ${
                                  isComparison ? "text-chart-comparison" : "text-chart-hospital"
                                }`}>
                                  {formatScore(score)}
                                </strong>
                                <span className="text-sm text-muted">Gjennomsnitt <span className="whitespace-nowrap">{periodLabel}</span></span>
                              </>
                            ) : (
                              <span className="mt-2 block text-base text-muted">Ingen tall</span>
                            )}
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{indicator.plain_result}</p>
                    </div>
                  </div>
                  <YearBars
                    title={indicator.plain_title}
                    hospitalName={getShortName(hospitalName)}
                    comparisonName={comparisonName ? getShortName(comparisonName) : undefined}
                    results={averages.map(({ year, average }) => ({
                      year,
                      average,
                      score: rows.find((row) => row.year === year)?.score ?? null,
                      comparisonScore:
                        comparisonRows.find((row) => row.year === year)?.score ?? null,
                    }))}
                  />
                  <details data-year-details={indicator.indicator_id} className="group mt-4 border-t border-line pt-3">
                    <summary className="flex min-h-14 list-none cursor-pointer items-center justify-between gap-3 rounded-2xl bg-brand-soft px-4 py-2 text-brand transition-colors hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="block font-semibold group-open:hidden">Se alle år og tall</span>
                        <span className="hidden font-semibold group-open:block">Skjul år og tall</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-ink">
                          Resultat, usikkerhet og antall pasienter
                        </span>
                      </span>
                      <span aria-hidden="true" className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-white px-2.5 py-1 text-sm font-medium text-brand">
                          {rows.length} år
                        </span>
                        <svg
                          viewBox="0 0 20 20"
                          className="size-4 fill-none stroke-current stroke-2 transition-transform group-open:rotate-180"
                        >
                          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </summary>
                    <p className="mt-2 flex items-center gap-2 font-medium">
                      <ComparisonMark comparison={comparison} />
                      {comparisonLabels[comparison]} i {latest.year}
                    </p>
                    <p className="mt-2 text-base leading-relaxed text-muted">
                      {indicator.plain_description}
                    </p>
                    <table className="mt-4 w-full text-right text-base">
                      <thead>
                        <tr className="border-b border-ink">
                          <th scope="col" className="pb-2 text-left font-semibold">
                            År
                          </th>
                          <th scope="col" className="pb-2 font-semibold">
                            Resultat
                          </th>
                          <th scope="col" className="pb-2 font-semibold">
                            Usikkerhet
                          </th>
                          <th scope="col" className="pb-2 font-semibold">
                            Pasienter
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row) => {
                          const { low, high } = wilsonInterval(row.score, row.patients);
                          return (
                            <tr key={row.id} className="border-b border-line">
                              <th scope="row" className="py-2 text-left font-medium">
                                {row.year}
                              </th>
                              <td className="py-2 font-semibold">{formatScore(row.score)}</td>
                              <td className="py-2 text-muted">{formatInterval(low, high)}</td>
                              <td className="py-2 text-muted">{row.patients}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </details>
                </>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
