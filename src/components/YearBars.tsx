import { Fragment, useId, useState } from "react";
import { formatPercentNumber, formatScore } from "@/lib/format";

export type YearResult = {
  year: number;
  score: number | null;
  comparisonScore?: number | null;
  average: number | null;
};

type Series = {
  name: string;
  colorClass: string;
  value: (result: YearResult) => number | null;
};

function chartMaximum(results: YearResult[]): number {
  const max = Math.max(
    0,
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
  const chartId = useId();
  const [activeYear, setActiveYear] = useState<number | null>(null);
  const series: Series[] = [
    {
      name: hospitalName,
      colorClass: "text-chart-hospital",
      value: (result) => result.score,
    },
    ...(comparisonName
      ? [
          {
            name: comparisonName,
            colorClass: "text-chart-comparison",
            value: (result: YearResult) => result.comparisonScore ?? null,
          },
        ]
      : []),
    {
      name: "Landssnitt",
      colorClass: "text-chart-average",
      value: (result) => result.average,
    },
  ];

  const max = chartMaximum(results);
  const left = 104;
  const right = 366;
  const top = 48;
  const yearBandHeight = 46;
  const bottom = top + Math.max(results.length, 1) * yearBandHeight;
  const chartHeight = bottom + 38;
  const xFor = (value: number) => left + (value / max) * (right - left);
  const yForYear = (yearIndex: number, seriesIndex: number) =>
    top + yearIndex * yearBandHeight + yearBandHeight / 2 +
    (seriesIndex - (series.length - 1) / 2) * 16;
  const ticks = [0, max / 4, max / 2, (max * 3) / 4, max];
  const activeResult = results.find((result) => result.year === activeYear) ?? null;
  const tooltipId = activeResult ? chartId + "-year-tooltip-" + activeResult.year : undefined;
  const toggleActiveYear = (year: number) => {
    setActiveYear((current) => current === year ? null : year);
  };

  return (
    <figure
      className="min-w-0"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setActiveYear(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActiveYear(null);
      }}
    >
      <figcaption className="mb-2 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium sm:text-sm">
        {series.map((item) => (
          <span key={item.name} className="flex items-center gap-2">
            <span aria-hidden="true" className={"size-3 shrink-0 rounded-sm bg-current " + item.colorClass} />
            {item.name}
          </span>
        ))}
        <span className="text-muted">
          Prosent{results.some(({ score }) => score === null) && " · – betyr ingen tall"} · velg et år for å se verdiene
        </span>
      </figcaption>

      <svg
        role="group"
        aria-label={title + ", resultater per år"}
        className="block h-auto w-full overflow-visible"
        viewBox={`0 0 400 ${chartHeight}`}
        preserveAspectRatio="none"
      >
        {ticks.map((tick) => {
          const x = xFor(tick);
          return (
            <g key={tick}>
              <line aria-hidden="true" x1={x} x2={x} y1={top} y2={bottom} stroke="#e5edf4" strokeWidth="1" />
              <text aria-hidden="true" x={x} y={bottom + 22} textAnchor="middle" fill="#657487" fontSize="11">
                {formatPercentNumber(tick)}
              </text>
            </g>
          );
        })}
        <text aria-hidden="true" x={left} y="26" fill="#657487" fontSize="11">Prosent</text>

        {results.map((result, yearIndex) => {
          const yearCenter = top + yearIndex * yearBandHeight + yearBandHeight / 2;
          return (
            <g key={result.year} aria-hidden="true">
              {series.map((item, seriesIndex) => {
                const value = item.value(result);
                if (value === null) return null;
                const pointX = xFor(value);
                const pointY = yForYear(yearIndex, seriesIndex);
                const labelOnLeft = pointX > right - 54;
                return (
                  <Fragment key={item.name}>
                    <circle
                      cx={pointX}
                      cy={pointY}
                      r="5"
                      className={"fill-current " + item.colorClass}
                    />
                    <text
                      data-testid="dot-value"
                      x={pointX + (labelOnLeft ? -9 : 9)}
                      y={pointY + 4}
                      textAnchor={labelOnLeft ? "end" : "start"}
                      className={"fill-current " + item.colorClass}
                      fontSize="13"
                      fontWeight="700"
                    >
                      {formatPercentNumber(value)}%
                    </text>
                  </Fragment>
                );
              })}
            </g>
          );
        })}

        {results.map((result, index) => {
          const rowTop = top + index * yearBandHeight;
          return (
            <g
              key={result.year}
              role="button"
              tabIndex={0}
              aria-label={
                result.year + ": " +
                series.map((item) => item.name + " " + scoreText(item.value(result))).join(", ")
              }
              aria-describedby={activeYear === result.year ? tooltipId : undefined}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActiveYear(result.year);
              }}
              onPointerDown={(event) => {
                if (event.pointerType !== "mouse") toggleActiveYear(result.year);
              }}
              onFocus={() => setActiveYear(result.year)}
              onBlur={() => setActiveYear(null)}
              onClick={(event) => {
                if (event.detail === 0) setActiveYear(result.year);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setActiveYear(result.year);
                }
              }}
            >
              <rect
                aria-hidden="true"
                x="0"
                y={rowTop}
                width="400"
                height={yearBandHeight}
                fill="transparent"
                pointerEvents="all"
              />
              <text
                aria-hidden="true"
                x="16"
                y={rowTop + yearBandHeight / 2 + 4}
                textAnchor="start"
                fill="#20324a"
                fontSize="12"
                fontWeight="600"
              >
                {result.year}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-3 min-h-28">
        {activeResult ? (
          <div
            id={tooltipId}
            role="tooltip"
            aria-live="polite"
            className="min-h-28 rounded-xl border border-line bg-white p-3 text-xs shadow-sm"
          >
            <span className="mb-2 block font-semibold text-brand">{activeResult.year} · {title}</span>
            <dl className="space-y-1.5">
              {series.map((item) => (
                <div key={item.name} className="flex justify-between gap-3">
                  <dt className="text-muted">{item.name}</dt>
                  <dd className="font-semibold">{scoreText(item.value(activeResult))}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <p className="flex min-h-28 items-center text-xs leading-relaxed text-muted">
            Pek, trykk eller fokuser på et år. Verdiene vises her uten å dekke grafen.
          </p>
        )}
      </div>

      <ul aria-label={title + ", sammenligning år for år"} className="sr-only">
        {results.map((result) => (
          <li key={result.year}>
            {result.year}: {series.map((item) => item.name + " " + scoreText(item.value(result))).join(", ")}
          </li>
        ))}
      </ul>
    </figure>
  );
}
