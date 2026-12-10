import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { YearPoint } from "@/components/ComparePanel";
import { markPath, seriesColors } from "@/components/SeriesMark";
import { formatScore } from "@/lib/format";
import { ticksFor, type Domain } from "@/lib/stats";
import type { ComparedSlots } from "@/lib/viewState";

function CompareTooltip({
  active,
  payload,
  compared,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: YearPoint }>;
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

type Props = {
  title: string;
  points: YearPoint[];
  domain: Domain;
  compared: ComparedSlots;
};

/** Linjegraf med en skjult tabell, så skjermlesere får de samme tallene. */
export function CompareChart({ title, points, domain, compared }: Props) {
  return (
    <>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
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
                    dataKey={(point: YearPoint) => point.scores[slot]}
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
          <caption>{title} per år</caption>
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
            {points.map((point) => (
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
    </>
  );
}
