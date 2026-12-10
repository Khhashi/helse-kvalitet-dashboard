import Link from "next/link";
import { comparisonLabels } from "@/components/ComparisonMark";
import { formatScore } from "@/lib/format";
import { getShortName } from "@/lib/hospitals";
import { compareToAverage, type Comparison } from "@/lib/stats";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  rows: HospitalDataPoint[];
  average: number;
  /** Verdien som fyller hele bredden. Stolpene starter på 0. */
  max: number;
  direction: IndicatorMeta["score_direction"];
};

const colors: Record<Comparison, string> = {
  better: "bg-brand",
  worse: "bg-worse",
  unclear: "bg-sky",
};

/** Navn, tall og stolpe. Bare sikre forskjeller fra snittet får en merkelapp. */
export function ResultList({ rows, average, max, direction }: Props) {
  return (
    <ul className="grid gap-7">
      {rows.map((row) => {
        const comparison = compareToAverage(row, average, direction);
        return (
          <li key={row.unit_name}>
            <div className="flex items-baseline justify-between gap-4 text-lg sm:text-xl">
              <Link
                href={`/hospital/${encodeURIComponent(row.unit_name)}`}
                className="min-w-0 font-medium underline decoration-sky underline-offset-4 hover:text-brand hover:decoration-brand"
              >
                {getShortName(row.unit_name)}
              </Link>
              <strong className="font-semibold whitespace-nowrap">{formatScore(row.score)}</strong>
            </div>
            <div aria-hidden="true" className="mt-2 h-4 rounded-full bg-brand-soft">
              <div
                className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-500 ${colors[comparison]}`}
                style={{ width: `${(row.score / max) * 100}%` }}
              />
            </div>
            {comparison !== "unclear" && (
              <p className={`mt-1 ${comparison === "worse" ? "text-worse" : "text-brand"}`}>
                {comparisonLabels[comparison]}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
