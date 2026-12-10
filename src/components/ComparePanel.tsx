"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDevelopment, formatScore } from "@/lib/format";
import { filterByYear } from "@/lib/filters";
import { niceDomain, ticksFor, weightedAverage } from "@/lib/stats";
import type { ComparedSlots } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

// Validert for fargesvakhet. Punktene har også ulik form.
export const seriesColors = ["#2354ae", "#b87400", "#b5307a"];

function markPath(slot: number, x: number, y: number): string {
  if (slot === 1) return `M${x - 5} ${y - 5}h10v10h-10Z`;
  if (slot === 2) return `M${x} ${y - 6.5}l6.5 11.5h-13Z`;
  return `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z`;
}

function SeriesMark({ slot }: { slot: number }) {
  return (
    <svg width="14" height="14" aria-hidden="true" className="shrink-0">
      <path d={markPath(slot, 7, 7)} fill={seriesColors[slot]} />
    </svg>
  );
}

type Props = {
  rows: HospitalDataPoint[];
  indicator: IndicatorMeta;
  years: number[];
  compared: ComparedSlots;
  onRemove: (name: string) => void;
};

type ChartPoint = { year: number; average: number | null; scores: (number | null)[] };

function CompareTooltip({
  active,
  payload,
  compared,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartPoint }>;
  compared: ComparedSlots;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-xl bg-white px-4 py-3 text-sm shadow-lg">
      <p className="mb-1 font-semibold">{point.year}</p>
      {compared.map(
        (name, slot) =>
          name && (
            <p key={name} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: seriesColors[slot] }} />
              <span className="flex-1 pr-4">{name}</span>
              <strong>
                {point.scores[slot] === null ? "Ingen tall" : formatScore(point.scores[slot])}
              </strong>
            </p>
          ),
      )}
      {point.average !== null && (
        <p className="mt-1 text-muted">Snitt: {formatScore(point.average)}</p>
      )}
    </div>
  );
}

export function ComparePanel({ rows, indicator, years, compared, onRemove }: Props) {
  const domain = niceDomain(rows.map((row) => row.score));
  const chartData: ChartPoint[] = years.map((year) => {
    const yearRows = filterByYear(rows, String(year));
    return {
      year,
      average: weightedAverage(yearRows),
      scores: compared.map((name) => yearRows.find((row) => row.unit_name === name)?.score ?? null),
    };
  });

  const averagePoints = chartData.flatMap(({ year, average }) =>
    average === null ? [] : [{ year, score: average }],
  );
  const pointsFor = (slot: number) =>
    chartData.flatMap(({ year, scores }) => {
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
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#dbe4ef" vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              padding={{ left: 16, right: 16 }}
              tick={{ fontSize: 13, fill: "#4c5c78" }}
            />
            <YAxis
              domain={domain}
              ticks={ticksFor(domain)}
              width={46}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 13, fill: "#4c5c78" }}
              tickFormatter={(value: number) => `${Math.round(value * 100)} %`}
            />
            <Tooltip content={<CompareTooltip compared={compared} />} />
            <Line
              dataKey="average"
              stroke="#75839a"
              strokeDasharray="6 4"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            {compared.map(
              (name, slot) =>
                name && (
                  <Line
                    key={name}
                    dataKey={(point: ChartPoint) => point.scores[slot]}
                    name={name}
                    stroke={seriesColors[slot]}
                    strokeWidth={2.5}
                    dot={({ cx, cy, index, value }) =>
                      value === null ||
                      value === undefined ||
                      cx === undefined ||
                      cy === undefined ? (
                        <g key={index} />
                      ) : (
                        <path
                          key={index}
                          d={markPath(slot, cx, cy)}
                          fill={seriesColors[slot]}
                          stroke="white"
                          strokeWidth="1.5"
                        />
                      )
                    }
                    isAnimationActive={false}
                  />
                ),
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="sr-only">
        <table>
          <caption>{indicator.plain_title} per år</caption>
          <thead>
            <tr>
              <th scope="col">År</th>
              {compared.map(
                (name) =>
                  name && (
                    <th key={name} scope="col">
                      {name}
                    </th>
                  ),
              )}
              <th scope="col">Snitt</th>
            </tr>
          </thead>
          <tbody>
            {chartData.map((point) => (
              <tr key={point.year}>
                <th scope="row">{point.year}</th>
                {compared.map((name, slot) => {
                  const score = point.scores[slot];
                  return (
                    name && <td key={name}>{score === null ? "Ingen tall" : formatScore(score)}</td>
                  );
                })}
                <td>{point.average === null ? "Ingen tall" : formatScore(point.average)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
