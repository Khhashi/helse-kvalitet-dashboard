import { useId, useState } from "react";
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
  dashed: boolean;
  marker: "circle" | "square";
  value: (result: YearResult) => number | null;
};

type Point = { x: number; y: number };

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

function lineSegments(
  results: YearResult[],
  value: Series["value"],
  xFor: (index: number) => number,
  yFor: (value: number) => number,
): Point[][] {
  const segments: Point[][] = [];
  let segment: Point[] = [];

  results.forEach((result, index) => {
    const score = value(result);
    if (score === null) {
      if (segment.length) segments.push(segment);
      segment = [];
      return;
    }
    segment.push({ x: xFor(index), y: yFor(score) });
  });

  if (segment.length) segments.push(segment);
  return segments;
}

export function YearTrend({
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
      colorClass: "text-chart-hospital stroke-chart-hospital",
      dashed: false,
      marker: "circle",
      value: (result) => result.score,
    },
    ...(comparisonName
      ? [
          {
            name: comparisonName,
            colorClass: "text-chart-comparison stroke-chart-comparison",
            dashed: false,
            marker: "square" as const,
            value: (result: YearResult) => result.comparisonScore ?? null,
          },
        ]
      : []),
    {
      name: "Landssnitt",
      colorClass: "text-chart-average stroke-chart-average",
      dashed: true,
      marker: "circle",
      value: (result) => result.average,
    },
  ];

  const max = chartMaximum(results);
  const left = 42;
  const right = 394;
  const top = 40;
  const bottom = 210;
  const height = bottom - top;
  const groupWidth = (right - left) / Math.max(results.length, 1);
  const xFor = (index: number) => left + groupWidth * (index + 0.5);
  const yFor = (value: number) => bottom - (value / max) * height;
  const ticks = [max, max / 2, 0];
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
            <svg aria-hidden="true" viewBox="0 0 18 10" className="h-2.5 w-[18px] shrink-0">
              <line
                x1="1"
                x2="17"
                y1="5"
                y2="5"
                className={item.colorClass}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={item.dashed ? "4 3" : undefined}
              />
              {item.marker === "square" ? (
                <rect x="6.5" y="2.5" width="5" height="5" rx="1" fill="white" className={item.colorClass} strokeWidth="2" />
              ) : (
                <circle cx="9" cy="5" r="2.5" fill="white" className={item.colorClass} strokeWidth="2" />
              )}
            </svg>
            {item.name}
          </span>
        ))}
        <span className="text-muted">
          Prosent{results.some(({ score }) => score === null) && " · – betyr ingen tall"} · velg et år for å se verdiene
        </span>
      </figcaption>

      <svg
        role="group"
        aria-label={title + ", utvikling per år"}
        className="block h-auto w-full overflow-visible"
        viewBox="0 0 400 250"
        preserveAspectRatio="none"
      >
        {ticks.map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line aria-hidden="true" x1={left} x2={right} y1={y} y2={y} stroke="#e5edf4" strokeWidth="1" />
              <text aria-hidden="true" x={left - 8} y={y + 4} textAnchor="end" fill="#657487" fontSize="11">
                {formatPercentNumber(tick)}
              </text>
            </g>
          );
        })}
        <text aria-hidden="true" x={left} y="26" fill="#657487" fontSize="11">Prosent</text>

        {series.map((item) =>
          lineSegments(results, item.value, xFor, yFor).map((segment, segmentIndex) => (
            <polyline
              key={item.name + "-" + segmentIndex}
              aria-hidden="true"
              points={segment.map((point) => point.x + "," + point.y).join(" ")}
              fill="none"
              className={item.colorClass}
              strokeWidth={item.name === hospitalName ? 3.5 : 3}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={item.dashed ? "6 5" : undefined}
            />
          )),
        )}

        {series.map((item) => (
          <g key={item.name + "-points"} aria-hidden="true">
            {results.map((result, index) => {
              const value = item.value(result);
              if (value === null) return null;
              return item.marker === "square" ? (
                <rect
                  key={result.year}
                  x={xFor(index) - 4.5}
                  y={yFor(value) - 4.5}
                  width="9"
                  height="9"
                  rx="1.5"
                  className={"fill-white " + item.colorClass}
                  strokeWidth="3"
                />
              ) : (
                <circle
                  key={result.year}
                  cx={xFor(index)}
                  cy={yFor(value)}
                  r="4.5"
                  className={"fill-white " + item.colorClass}
                  strokeWidth="3"
                />
              );
            })}
          </g>
        ))}

        {results.map((result, index) => (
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
              x={xFor(index) - groupWidth / 2}
              y={top}
              width={groupWidth}
              height={height}
              fill="transparent"
              pointerEvents="all"
            />
            <text
              aria-hidden="true"
              x={xFor(index)}
              y={bottom + 25}
              textAnchor="middle"
              fill="#20324a"
              fontSize="11"
              fontWeight="500"
            >
              {result.year}
            </text>
          </g>
        ))}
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
