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
  dashed?: boolean;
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

function chartMinimum(results: YearResult[], maximum: number): number {
  if (maximum < 0.8) return 0;
  const values = results.flatMap(({ score, comparisonScore, average }) =>
    [score, comparisonScore, average].filter((value): value is number => value !== null && value !== undefined),
  );
  const minimum = Math.min(...values);
  return Math.max(0, Math.floor(minimum * 20) / 20 - 0.05);
}

/** Steg i prosentpoeng som gir runde tall på aksen. */
const TICK_STEPS = [0.5, 1, 2, 5, 10, 20, 25, 50];

/**
 * Runde tall på aksen, for eksempel 0, 5, 10, 15, 20 og 25, i stedet for fem like deler
 * som gir tall som 6,3 og 18,8. Minimum og maksimum utvides til nærmeste steg.
 */
export function axisTicks(min: number, max: number): { min: number; max: number; ticks: number[] } {
  const range = (max - min) * 100;
  const step = TICK_STEPS.find((candidate) => range / candidate <= 5) ?? 50;
  const low = Math.floor((min * 100) / step + 1e-9) * step;
  const high = Math.min(100, Math.ceil((max * 100) / step - 1e-9) * step);
  const ticks: number[] = [];
  for (let value = high; value >= low - 1e-9; value -= step) ticks.push(value / 100);
  return { min: low / 100, max: high / 100, ticks };
}

/** Hele tall uten «,0», ellers én desimal. */
function axisLabel(value: number): string {
  const percentage = Math.round(value * 1000) / 10;
  return Number.isInteger(percentage) ? String(percentage) : formatPercentNumber(value);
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
      dashed: true,
      value: (result) => result.average,
    },
  ];

  const comparisonSeries = series.find((item) => item.colorClass === "text-chart-comparison");
  // Uten sammenligning holder en usynlig linje nederst plassen, så det ikke blir et hull i lista.
  const legendItems: { item: Series; hidden: boolean }[] = comparisonSeries
    ? series.map((item) => ({ item, hidden: false }))
    : [
        ...series.map((item) => ({ item, hidden: false })),
        { item: { ...series[0], name: hospitalName }, hidden: true },
      ];

  const roughMax = chartMaximum(results);
  const { min, max, ticks } = axisTicks(chartMinimum(results, roughMax), roughMax);
  const left = 54;
  const right = 284;
  const labelX = 300;
  const top = 40;
  const bottom = 248;
  const height = bottom - top;
  const yearCount = Math.max(results.length - 1, 1);
  const xFor = (index: number) => left + ((right - left) * index) / yearCount;
  const yFor = (value: number) => bottom - ((value - min) / (max - min)) * height;
  const linePoints = (item: Series) =>
    results
      .map((result, index) => {
        const value = item.value(result);
        return value === null ? null : xFor(index) + "," + yFor(value);
      })
      .filter((point): point is string => point !== null)
      .join(" ");
  const lastResult = results[results.length - 1];
  const endLabels: Array<{ item: Series; value: number; pointY: number; labelY: number }> =
    lastResult
      ? series.flatMap((item) => {
          const value = item.value(lastResult);
          return value === null ? [] : [{ item, value, pointY: yFor(value), labelY: yFor(value) }];
        })
      : [];
  endLabels.sort((first, second) => first.pointY - second.pointY);
  const labelMinY = top + 14;
  const labelMaxY = bottom - 10;
  const labelGap = 26;
  endLabels.forEach((label, index) => {
    label.labelY = Math.max(labelMinY, Math.min(label.pointY, labelMaxY));
    if (index > 0) {
      label.labelY = Math.max(label.labelY, endLabels[index - 1].labelY + labelGap);
    }
  });
  if (endLabels.length > 0 && endLabels[endLabels.length - 1].labelY > labelMaxY) {
    endLabels[endLabels.length - 1].labelY = labelMaxY;
    for (let index = endLabels.length - 2; index >= 0; index -= 1) {
      endLabels[index].labelY = Math.min(
        endLabels[index].labelY,
        endLabels[index + 1].labelY - labelGap,
      );
    }
  }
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
      <figcaption className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-base font-medium">
        {/*
          Én linje per serie, så forklaringen alltid har tre linjer. Uten sammenligning holdes plassen
          av en usynlig kopi, så grafen ikke flytter seg når den velges.
        */}
        {legendItems.map(({ item, hidden }) => (
          <span
            key={item.name + (hidden ? "-plass" : "")}
            aria-hidden={hidden || undefined}
            className={`flex min-w-0 basis-full items-center gap-2 ${hidden ? "invisible" : ""}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 6" className={"h-1.5 w-6 shrink-0 " + item.colorClass}>
              <line
                x1="2"
                x2="22"
                y1="3"
                y2="3"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={item.dashed ? "4 5" : undefined}
              />
            </svg>
            <span className="truncate">{item.name}</span>
          </span>
        ))}
        {/* Én kort linje, så alle tre grafene starter på samme høyde. */}
        <span className="min-h-[1lh] w-full truncate text-sm text-muted">
          {[
            min > 0 && `Aksen starter på ${axisLabel(min)} %`,
            results.some(({ score }) => score === null) && "– betyr ingen tall",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </figcaption>

      <svg
        role="group"
        aria-label={title + ", resultater per år"}
        className="block h-auto w-full overflow-visible"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
      >
        {ticks.map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line aria-hidden="true" x1={left} x2={right} y1={y} y2={y} stroke="#cbd8e4" strokeWidth="1" />
              <text aria-hidden="true" x={left - 8} y={y + 6} textAnchor="end" fill="#545e6b" fontSize="17">
                {axisLabel(tick)}
              </text>
            </g>
          );
        })}
        <text aria-hidden="true" x={left} y="20" fill="#545e6b" fontSize="16">Prosent</text>

        {activeYear !== null && (
          <line
            aria-hidden="true"
            x1={xFor(results.findIndex((result) => result.year === activeYear))}
            x2={xFor(results.findIndex((result) => result.year === activeYear))}
            y1={top}
            y2={bottom}
            stroke="#545e6b"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}

        {series.map((item) => (
          <g key={item.name} aria-hidden="true">
            {results.filter((result) => item.value(result) !== null).length > 1 && (
              <polyline
                points={linePoints(item)}
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={item.dashed ? "8 7" : undefined}
                className={item.colorClass}
              />
            )}
            {results.map((result, index) => {
              const value = item.value(result);
              if (value === null) return null;
              return (
                <circle
                  key={result.year}
                  cx={xFor(index)}
                  cy={yFor(value)}
                  r={activeYear === result.year ? 7.5 : 5.5}
                  fill="currentColor"
                  stroke="white"
                  strokeWidth="2"
                  className={item.colorClass}
                />
              );
            })}
          </g>
        ))}

        {endLabels.map(({ item, value, pointY, labelY }) => (
          <g key={item.name} aria-hidden="true">
            {Math.abs(pointY - labelY) > 2 && (
              <line
                x1={right}
                y1={pointY}
                x2={labelX - 4}
                y2={labelY}
                stroke="currentColor"
                strokeWidth="1.5"
                opacity="0.8"
                className={item.colorClass}
              />
            )}
            <text
              x={labelX}
              y={labelY + 6}
              textAnchor="start"
              className={"fill-current " + item.colorClass}
              fontSize="19"
              fontWeight="700"
            >
              {formatPercentNumber(value)}%
            </text>
          </g>
        ))}

        {results.map((result, index) => {
          const centerX = xFor(index);
          const leftEdge = index === 0 ? left : (xFor(index - 1) + centerX) / 2;
          const rightEdge = index === results.length - 1 ? 398 : (centerX + xFor(index + 1)) / 2;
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
                x={leftEdge}
                y={top}
                width={Math.max(rightEdge - leftEdge, 1)}
                height={height + 32}
                fill="transparent"
                pointerEvents="all"
              />
              <text
                aria-hidden="true"
                x={centerX}
                y={bottom + 30}
                textAnchor="middle"
                fill="#1f2c3d"
                fontSize="17"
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
            className="min-h-28 rounded-xl border border-line bg-white p-3 text-sm shadow-sm"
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
          <p className="flex min-h-28 items-center text-sm leading-relaxed text-muted">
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
