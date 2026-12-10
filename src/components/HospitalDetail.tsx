import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { YearBars } from "@/components/YearBars";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { filterByIndicator, filterByYear } from "@/lib/filters";
import { formatInterval, formatOutOf100, formatScore } from "@/lib/format";
import { getFullName } from "@/lib/hospitals";
import { compareToAverage, weightedAverage, wilsonInterval } from "@/lib/stats";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  hospitalName: string;
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  years: number[];
};

export function HospitalDetail({ hospitalName, allData, indicators, years }: Props) {
  return (
    <main>
      <PageHeader>
        <h1 className="mt-6 max-w-3xl text-[8vw] leading-none font-semibold tracking-tight text-balance sm:mt-10 sm:text-6xl">
          {getFullName(hospitalName)}
        </h1>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand-deep px-5 font-medium text-white hover:bg-brand"
        >
          Alle helseforetak
        </Link>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:px-8">
        {indicators.map((indicator) => {
          const indicatorRows = filterByIndicator(allData, indicator.indicator_id);
          const rows = indicatorRows
            .filter((row) => row.unit_name === hospitalName)
            .sort((a, b) => b.year - a.year);
          const averages = years.map((year) => ({
            year,
            average: weightedAverage(filterByYear(indicatorRows, String(year))),
          }));
          const latest = rows[0];
          const latestAverage = averages.find((item) => item.year === latest?.year)?.average ?? 0;
          const comparison =
            latest && compareToAverage(latest, latestAverage, indicator.score_direction);

          return (
            <section
              key={indicator.indicator_id}
              className="min-w-0 rounded-3xl bg-white p-5 sm:p-8"
            >
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {indicator.plain_title}
              </h2>
              <p className="mt-1 max-w-2xl leading-relaxed text-muted">
                {indicator.plain_description} Et{" "}
                {indicator.score_direction === "lower_is_better" ? "lavt" : "høyt"} tall er bra.
              </p>

              {!latest || !comparison ? (
                <p className="mt-4 text-muted">Ingen data tilgjengelig</p>
              ) : (
                <div className="mt-6 grid gap-8 md:grid-cols-5 md:items-center">
                  <div className="min-w-0 md:col-span-3">
                    <YearBars
                      title={indicator.plain_title}
                      hospitalName={hospitalName}
                      results={averages.map(({ year, average }) => ({
                        year,
                        average,
                        score: rows.find((row) => row.year === year)?.score ?? null,
                      }))}
                    />
                  </div>
                  <div className="min-w-0 md:col-span-2">
                    <p className="text-6xl leading-none font-semibold tracking-tighter">
                      {formatScore(latest.score)}
                    </p>
                    <p className="mt-3 text-lg">
                      {formatOutOf100(latest.score)} i {latest.year}
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-medium">
                      <ComparisonMark comparison={comparison} />
                      {comparisonLabels[comparison]} (snitt {formatScore(latestAverage)})
                    </p>
                    <details className="mt-6">
                      <summary className="min-h-11 cursor-pointer py-2 font-medium text-brand">
                        Vis usikkerhet og antall pasienter
                      </summary>
                      <table className="mt-2 w-full text-right text-sm">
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
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
