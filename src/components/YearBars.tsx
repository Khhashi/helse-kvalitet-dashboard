import { formatPercentNumber, formatScore } from "@/lib/format";

export type YearResult = { year: number; score: number | null; average: number | null };

function chartMaximum(results: YearResult[]): number {
  const max = Math.max(...results.flatMap(({ score, average }) => [score ?? 0, average ?? 0]));
  if (!max) return 0.1;
  const percentage = max * 100;
  if (percentage <= 10) return Math.ceil(percentage / 2) * 0.02;
  if (percentage <= 30) return Math.ceil(percentage / 5) * 0.05;
  return Math.min(1, Math.ceil(percentage / 10) * 0.1);
}

function Tooltip({
  year,
  title,
  hospitalName,
  score,
  average,
  isLast,
}: {
  year: number;
  title: string;
  hospitalName: string;
  score: number | null;
  average: number | null;
  isLast: boolean;
}) {
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute top-2 z-20 hidden w-48 rounded-xl border border-line bg-white p-3 text-left text-xs shadow-lg group-hover:block group-focus-visible:block ${isLast ? "right-1" : "left-1"}`}
    >
      <span className="mb-2 block font-semibold text-brand">
        {year} · {title}
      </span>
      <span className="flex justify-between gap-3">
        <span className="text-muted">{hospitalName}</span>
        <strong>{score === null ? "Ingen tall" : formatScore(score)}</strong>
      </span>
      <span className="mt-1 flex justify-between gap-3">
        <span className="text-muted">Landssnitt</span>
        <strong>{average === null ? "Ingen tall" : formatScore(average)}</strong>
      </span>
    </span>
  );
}

function Column({ value, max, color }: { value: number | null; max: number; color: string }) {
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
      <span className="mb-1 text-xs font-semibold whitespace-nowrap sm:text-sm">
        {value === null ? "–" : formatPercentNumber(value)}
      </span>
      {/* 24 px er satt av til tallet over den høyeste stolpen. */}
      <span
        className={`block rounded-lg ${color}`}
        style={{ height: `calc((100% - 24px) * ${(value ?? 0) / max})` }}
      />
    </div>
  );
}

/** To stolper per år: helseforetaket og snittet. */
export function YearBars({
  title,
  hospitalName,
  results,
}: {
  title: string;
  hospitalName: string;
  results: YearResult[];
}) {
  const max = chartMaximum(results);
  const ticks = [max, max / 2, 0];

  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-chart-hospital" />
          {hospitalName}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-chart-average" />
          Snitt
        </span>
        <span className="text-muted">
          Prosent{results.some(({ score }) => score === null) && ". – betyr ingen tall"}
        </span>
      </figcaption>
      <div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2">
        <div aria-hidden="true" className="flex h-52 flex-col justify-between pt-6 text-right text-[11px] text-muted">
          {ticks.map((tick) => <span key={tick}>{formatPercentNumber(tick)}</span>)}
        </div>
        <div className="relative grid auto-cols-fr grid-flow-col gap-3">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between"
          >
            {ticks.map((tick) => <span key={tick} className="border-t border-line" />)}
          </div>
          {results.map(({ year, score, average }, index) => (
            <div
              key={year}
              tabIndex={0}
              role="group"
              aria-label={`${year}: ${hospitalName} ${score === null ? "ingen tall" : formatScore(score)}, landssnitt ${average === null ? "ingen tall" : formatScore(average)}`}
              className="group relative z-10 min-w-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span aria-hidden="true" className="flex h-52 items-end gap-1">
                <Column value={score} max={max} color="bg-chart-hospital" />
                <Column value={average} max={max} color="bg-chart-average" />
              </span>
              <span aria-hidden="true" className="mt-2 block text-center text-sm font-medium">
                {year}
              </span>
              <Tooltip
                year={year}
                title={title}
                hospitalName={hospitalName}
                score={score}
                average={average}
                isLast={index === results.length - 1}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="relative">
        <ul aria-label={`${title}, år for år`} className="sr-only">
          {results.map(({ year, score, average }) => (
            <li key={year}>
              {year}: {score === null ? "ingen tall" : formatScore(score)}, snitt{" "}
              {average === null ? "ingen tall" : formatScore(average)}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
