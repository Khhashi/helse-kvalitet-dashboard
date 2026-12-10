import { formatPercentNumber, formatScore } from "@/lib/format";

export type YearResult = { year: number; score: number | null; average: number | null };

function Column({ value, max, color }: { value: number | null; max: number; color: string }) {
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
      <span className="mb-1 text-xs font-semibold whitespace-nowrap sm:text-sm">
        {value === null ? "–" : formatPercentNumber(value)}
      </span>
      {/* 24 px er satt av til tallet over den høyeste stolpen. */}
      <span
        className={`block rounded-t-md ${color}`}
        style={{ height: `calc((100% - 24px) * ${(value ?? 0) / max})` }}
      />
    </div>
  );
}

/** To stolper per år: helseforetaket og snittet. Stolpene starter på 0, og den høyeste fyller høyden. */
export function YearBars({
  title,
  hospitalName,
  results,
}: {
  title: string;
  hospitalName: string;
  results: YearResult[];
}) {
  const max = Math.max(...results.flatMap(({ score, average }) => [score ?? 0, average ?? 0])) || 1;

  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-brand" />
          {hospitalName}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3.5 rounded-sm bg-average" />
          Snittet
        </span>
        <span className="text-muted">
          Tall i prosent{results.some(({ score }) => score === null) && ". Strek betyr ingen tall"}
        </span>
      </figcaption>
      <div aria-hidden="true" className="grid auto-cols-fr grid-flow-col gap-3 sm:gap-6">
        {results.map(({ year, score, average }) => (
          <div key={year} className="min-w-0">
            <div className="flex h-52 items-end gap-1 border-b border-ink">
              <Column value={score} max={max} color="bg-brand" />
              <Column value={average} max={max} color="bg-average" />
            </div>
            <p className="mt-2 text-center text-sm font-medium">{year}</p>
          </div>
        ))}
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
