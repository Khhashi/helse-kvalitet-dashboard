import { useId, useState } from "react";
import { formatPercentNumber, formatScore } from "@/lib/format";

export type YearResult = {
  year: number;
  score: number | null;
  comparisonScore?: number | null;
  average: number | null;
};

function chartMaximum(results: YearResult[], comparisonName?: string): number {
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
  const chartId = useId();
  const [activeYear, setActiveYear] = useState<number | null>(null);
  const max = chartMaximum(results, comparisonName);
  const left = 42;
  const right = 394;
  const top = 42;
  const bottom = 218;
  const height = bottom - top;
  const groupWidth = (right - left) / results.length;
  const xFor = (index: number) => left + groupWidth * (index + 0.5);
  const yFor = (value: number | null) => bottom - ((value ?? 0) / max) * height;
  const ticks = [max, max / 2, 0];
  const secondSeriesName = comparisonName ?? "Landssnitt";
  const series = comparisonName
    ? [
        {
          name: hospitalName,
          colorClass: "text-chart-hospital stroke-chart-hospital",
          value: (result: YearResult) => result.score,
        },
        {
          name: comparisonName,
          colorClass: "text-accent stroke-accent",
          value: (result: YearResult) => result.comparisonScore ?? null,
        },
        {
          name: "Landssnitt",
          colorClass: "text-chart-average stroke-chart-average",
          value: (result: YearResult) => result.average,
        },
      ]
    : [
        {
          name: hospitalName,
          colorClass: "text-chart-hospital stroke-chart-hospital",
          value: (result: YearResult) => result.score,
        },
        {
          name: secondSeriesName,
          colorClass: "text-chart-average stroke-chart-average",
          value: (result: YearResult) => result.average,
        },
      ];
  const toggleActiveYear = (year: number) => {
    setActiveYear((current) => current === year ? null : year);
  };
  const activeIndex = results.findIndex((result) => result.year === activeYear);
  const activeResult = results[activeIndex];
  const tooltipId = activeResult ? chartId + "-year-tooltip-" + activeResult.year : undefined;

  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium sm:text-sm">
        {series.map((item) => (
          <span key={item.name} className="flex items-center gap-2">
            <svg aria-hidden="true" viewBox="0 0 18 10" className="h-2.5 w-[18px] shrink-0">
              <line x1="1" x2="17" y1="5" y2="5" className={item.colorClass} strokeWidth="3" strokeLinecap="round" />
              <circle cx="9" cy="5" r="2.5" fill="white" className={item.colorClass} strokeWidth="2" />
            </svg>
            {item.name}
          </span>
        ))}
        <span className="text-muted">
          Prosent{results.some(({ score }) => score === null) && ". – betyr ingen tall"}
          {comparisonName && ". Landssnitt vises som egen stolpe."}
        </span>
      </figcaption>
      <div
        className="relative w-full"
        onMouseLeave={() => setActiveYear(null)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setActiveYear(null);
        }}
      >
        <svg
          role="group"
          aria-label={title + ", resultater per år"}
          className="block h-auto w-full overflow-visible"
          viewBox="0 0 400 260"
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
          <text aria-hidden="true" x={left} y="28" fill="#657487" fontSize="11">Prosent</text>
          {results.map((result, index) => {
            const barWidth = series.length === 3 ? 15 : series.length > 1 ? 22 : 30;
            const gap = series.length === 3 ? 4 : series.length > 1 ? 6 : 0;
            const totalWidth = series.length * barWidth + (series.length - 1) * gap;
            const startX = xFor(index) - totalWidth / 2;

            return (
              <g
                key={result.year}
                role="button"
                tabIndex={0}
                aria-label={`${result.year}: ${series.map((item) => `${item.name} ${scoreText(item.value(result))}`).join(", ")}`}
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
                  if (event.detail === 0) toggleActiveYear(result.year);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleActiveYear(result.year);
                  }
                }}
              >
                {series.map((item, seriesIndex) => {
                  const value = item.value(result);
                  if (value === null) return null;
                  const barHeight = (value / max) * height;
                  const x = startX + seriesIndex * (barWidth + gap);
                  const y = bottom - barHeight;

                  return (
                    <rect
                      key={item.name}
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barHeight, 2)}
                      rx="5"
                      className={`${item.colorClass} fill-current`}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                  );
                })}
                <rect
                  aria-hidden="true"
                  x={xFor(index) - groupWidth * 0.45}
                  y={top}
                  width={groupWidth * 0.9}
                  height={height}
                  fill="transparent"
                  pointerEvents="all"
                />
                <text aria-hidden="true" x={xFor(index)} y={bottom + 24} textAnchor="middle" fill="#20324a" fontSize="11" fontWeight="500">
                  {result.year}
                </text>
              </g>
            );
          })}
        </svg>

        {activeResult && (
          <div
            id={tooltipId}
            role="tooltip"
            className={"pointer-events-auto absolute top-2 z-20 w-52 rounded-xl border border-line bg-white p-3 text-left text-xs shadow-lg " + (activeIndex === 0 ? "left-1" : activeIndex === results.length - 1 ? "right-1" : "-translate-x-1/2")}
            style={activeIndex > 0 && activeIndex < results.length - 1 ? { left: ((activeIndex + 0.5) / results.length) * 100 + "%" } : undefined}
          >
            <span className="mb-2 block font-semibold text-brand">{activeResult.year} · {title}</span>
            <span className="flex justify-between gap-3">
              <span className="text-muted">{hospitalName}</span>
              <strong>{scoreText(activeResult.score)}</strong>
            </span>
            {comparisonName && (
              <span className="mt-1 flex justify-between gap-3">
                <span className="text-muted">{comparisonName}</span>
                <strong>{scoreText(activeResult.comparisonScore ?? null)}</strong>
              </span>
            )}
            <span className="mt-1 flex justify-between gap-3">
              <span className="text-muted">Landssnitt</span>
              <strong>{scoreText(activeResult.average)}</strong>
            </span>
          </div>
        )}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Pek, trykk eller fokuser på et år for å se tallene.
      </p>
      <ul aria-label={title + ", sammenligning år for år"} className="sr-only">
        {results.map(({ year, score, comparisonScore, average }) => (
          <li key={year}>
            {year}: {hospitalName} {scoreText(score)}{comparisonName ? ", " + comparisonName + " " + scoreText(comparisonScore ?? null) : ""}, landssnitt {scoreText(average)}
          </li>
        ))}
      </ul>
    </figure>
  );
}
