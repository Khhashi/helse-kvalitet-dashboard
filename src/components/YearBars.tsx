import { formatPercentNumber, formatScore } from "@/lib/format";

export type YearResult = {
  year: number;
  score: number | null;
  comparisonScore?: number | null;
  average: number | null;
};

function chartMaximum(results: YearResult[]): number {
  const max = Math.max(
    ...results.flatMap(({ score, comparisonScore, average }) => [
      score ?? 0,
      comparisonScore ?? 0,
      average ?? 0,
    ]),
  );
  if (!max) return 0.1;
  const percentage = max * 100;
  if (percentage <= 10) return Math.ceil(percentage / 2) * 0.02;
  if (percentage <= 30) return Math.ceil(percentage / 5) * 0.05;
  return Math.min(1, Math.ceil(percentage / 10) * 0.1);
}

function scoreText(score: number | null): string {
  return score === null ? "ingen tall" : formatScore(score);
}

export function YearBars({
  title,
  hospitalName,
  comparisonName,
  results,
}: {
  title: string;
  hospitalName: string;
  comparisonName?: string;
  results: YearResult[];
}) {
  const max = chartMaximum(results);
  const left = 42;
  const right = 394;
  const top = 42;
  const bottom = 218;
  const height = bottom - top;
  const groupWidth = (right - left) / results.length;
  const yFor = (value: number | null) => bottom - ((value ?? 0) / max) * height;
  const points = results.map((result, index) => ({
    x: left + groupWidth * (index + 0.5),
    y: yFor(result.average),
  }));
  const ticks = [max, max / 2, 0];

  return (
    <figure className="min-w-0">
      <figcaption className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium sm:text-sm">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded-sm bg-chart-hospital" />
          {hospitalName}
        </span>
        {comparisonName && (
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-3 rounded-sm bg-chart-average" />
            {comparisonName}
          </span>
        )}
        <span className="flex items-center gap-2 text-muted">
          <svg aria-hidden="true" viewBox="0 0 18 8" className="h-2 w-[18px]">
            <path d="M1 4h16" stroke="currentColor" strokeDasharray="3 2" />
            <circle cx="9" cy="4" r="2" fill="white" stroke="currentColor" />
          </svg>
          Landssnitt
        </span>
        <span className="text-muted">
          Prosent{results.some(({ score }) => score === null) && ". – betyr ingen tall"}
        </span>
      </figcaption>
      <div className="relative w-full">
        <svg
          aria-hidden="true"
          className="block h-auto w-full overflow-visible"
          viewBox="0 0 400 260"
          preserveAspectRatio="none"
        >
          {ticks.map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line x1={left} x2={right} y1={y} y2={y} stroke="#dce7f0" />
                <text x={left - 8} y={y + 4} textAnchor="end" fill="#657487" fontSize="10">
                  {formatPercentNumber(tick)}
                </text>
              </g>
            );
          })}
          <text x={left} y="30" fill="#657487" fontSize="10">Prosent</text>
          <line x1={left} x2={left} y1={top} y2={bottom} stroke="#c8d7e3" />
          <polyline
            points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
            fill="none"
            stroke="#70849a"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {points.map(({ x, y }, index) => (
            <circle key={results[index].year} cx={x} cy={y} r="3" fill="white" stroke="#70849a" strokeWidth="2" />
          ))}
          {results.map(({ year, score, comparisonScore }, index) => {
            const center = left + groupWidth * (index + 0.5);
            const barWidth = Math.min(22, groupWidth * 0.25);
            const values = comparisonName ? [score, comparisonScore ?? null] : [score];
            return (
              <g key={year}>
                {values.map((value, seriesIndex) => {
                  if (value === null) return null;
                  const x = comparisonName
                    ? center - barWidth - 3 + seriesIndex * (barWidth + 6)
                    : center - barWidth / 2;
                  const barHeight = (value / max) * height;
                  const y = bottom - barHeight;
                  return (
                    <g key={seriesIndex}>
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={Math.max(barHeight, 2)}
                        rx="5"
                        fill={seriesIndex === 0 ? "#003087" : "#6cace4"}
                      />
                      {!comparisonName && (
                        <text
                          x={x + barWidth / 2}
                          y={y - 6}
                          textAnchor="middle"
                          fill="#20324a"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {formatPercentNumber(value)}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x={center} y={bottom + 24} textAnchor="middle" fill="#20324a" fontSize="11" fontWeight="500">
                  {year}
                </text>
              </g>
            );
          })}
        </svg>
        {results.map(({ year, score, comparisonScore, average }, index) => (
          <div
            key={year}
            role="group"
            tabIndex={0}
            aria-label={`${year}: ${hospitalName} ${scoreText(score)}${comparisonName ? `, ${comparisonName} ${scoreText(comparisonScore ?? null)}` : ""}, landssnitt ${scoreText(average)}`}
            className={`group absolute top-0 z-10 h-full w-1/4 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${index === 0 ? "left-0" : index === 1 ? "left-1/4" : index === 2 ? "left-2/4" : "left-3/4"}`}
          >
            <span
              role="tooltip"
              className={`pointer-events-none absolute top-12 hidden w-52 rounded-xl border border-line bg-white p-3 text-left text-xs shadow-lg group-hover:block group-focus-visible:block ${index === results.length - 1 ? "right-1" : "left-1"}`}
            >
              <span className="mb-2 block font-semibold text-brand">{year} · {title}</span>
              <span className="flex justify-between gap-3">
                <span className="text-muted">{hospitalName}</span>
                <strong>{scoreText(score)}</strong>
              </span>
              {comparisonName && (
                <span className="mt-1 flex justify-between gap-3">
                  <span className="text-muted">{comparisonName}</span>
                  <strong>{scoreText(comparisonScore ?? null)}</strong>
                </span>
              )}
              <span className="mt-1 flex justify-between gap-3">
                <span className="text-muted">Landssnitt</span>
                <strong>{scoreText(average)}</strong>
              </span>
            </span>
          </div>
        ))}
      </div>
      <ul aria-label={`${title}, sammenligning år for år`} className="sr-only">
        {results.map(({ year, score, comparisonScore, average }) => (
          <li key={year}>
            {year}: {hospitalName} {scoreText(score)}{comparisonName ? `, ${comparisonName} ${scoreText(comparisonScore ?? null)}` : ""}, landssnitt {scoreText(average)}
          </li>
        ))}
      </ul>
    </figure>
  );
}
