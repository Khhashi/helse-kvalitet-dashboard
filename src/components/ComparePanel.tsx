import { CompareChart } from "@/components/CompareChart";
import { SeriesMark } from "@/components/SeriesMark";
import { filterByYear } from "@/lib/filters";
import { formatDevelopment } from "@/lib/format";
import { niceDomain, weightedAverage } from "@/lib/stats";
import type { ComparedSlots } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  rows: HospitalDataPoint[];
  indicator: IndicatorMeta;
  years: number[];
  compared: ComparedSlots;
  onRemove: (name: string) => void;
};

export type YearPoint = { year: number; average: number | null; scores: (number | null)[] };

export function ComparePanel({ rows, indicator, years, compared, onRemove }: Props) {
  const points: YearPoint[] = years.map((year) => {
    const yearRows = filterByYear(rows, String(year));
    return {
      year,
      average: weightedAverage(yearRows),
      scores: compared.map((name) => yearRows.find((row) => row.unit_name === name)?.score ?? null),
    };
  });

  const averagePoints = points.flatMap(({ year, average }) =>
    average === null ? [] : [{ year, score: average }],
  );
  const pointsFor = (slot: number) =>
    points.flatMap(({ year, scores }) => {
      const score = scores[slot];
      return score === null ? [] : [{ year, score }];
    });

  return (
    <section
      aria-labelledby="compare-heading"
      id="sammenligning"
      className="relative scroll-mt-4 rounded-3xl bg-white p-5 sm:p-6"
    >
      <h2
        id="compare-heading"
        className="text-xl leading-snug font-semibold tracking-tight text-balance"
      >
        Utviklingen år for år
      </h2>
      <p className="mt-1 text-sm text-muted">{indicator.plain_title}</p>
      <ul className="mt-4 grid gap-2 text-sm">
        {compared.map(
          (name, slot) =>
            name && (
              <li key={name} className="flex items-center gap-3 rounded-2xl bg-mist py-1 pl-4">
                <SeriesMark slot={slot} />
                <span className="min-w-0 flex-1 py-1">
                  <strong className="block font-semibold">{name}</strong>
                  <span className="text-muted">{formatDevelopment(pointsFor(slot))}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(name)}
                  aria-label={`Fjern ${name} fra sammenligningen`}
                  className="size-11 shrink-0 cursor-pointer rounded-full text-lg text-muted hover:text-ink"
                >
                  ×
                </button>
              </li>
            ),
        )}
        <li className="flex items-center gap-3 py-1 pl-4">
          <svg width="14" height="14" aria-hidden="true">
            <line
              x1="0"
              x2="14"
              y1="7"
              y2="7"
              stroke="#75839a"
              strokeWidth="3"
              strokeDasharray="4 2"
            />
          </svg>
          <span>
            <strong className="block font-semibold">Snittet</strong>
            <span className="text-muted">{formatDevelopment(averagePoints)}</span>
          </span>
        </li>
      </ul>
      {!compared.some(Boolean) && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Huk av helseforetak i listen for å se dem her.
        </p>
      )}
      <CompareChart
        title={indicator.plain_title}
        points={points}
        domain={niceDomain(rows.map((row) => row.score))}
        compared={compared}
      />
    </section>
  );
}
