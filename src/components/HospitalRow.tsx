import Link from "next/link";
import { ResultBar } from "@/components/ResultBar";
import { seriesColors } from "@/components/SeriesMark";
import { formatScore } from "@/lib/format";
import { getFullName } from "@/lib/hospitals";
import { FEW_PATIENTS, type Comparison } from "@/lib/stats";
import type { HospitalDataPoint } from "@/types/hospital";

type Props = {
  row: HospitalDataPoint;
  average: number;
  max: number;
  comparison: Comparison;
  /** Plassen i sammenligningen, eller -1 når raden ikke er valgt. */
  slot: number;
  isCompareFull: boolean;
  onToggleCompare: (name: string) => void;
};

export function HospitalRow({
  row,
  average,
  max,
  comparison,
  slot,
  isCompareFull,
  onToggleCompare,
}: Props) {
  const isCompared = slot !== -1;

  return (
    <tr className="border-b border-line hover:bg-mist">
      <td>
        <label className="relative flex h-13 cursor-pointer items-center">
          <input
            type="checkbox"
            checked={isCompared}
            disabled={isCompareFull && !isCompared}
            onChange={() => onToggleCompare(row.unit_name)}
            aria-label={`Sammenlign ${row.unit_name}`}
            style={
              isCompared
                ? {
                    background: seriesColors[slot],
                    borderColor: "transparent",
                  }
                : undefined
            }
            className="size-6 cursor-pointer appearance-none rounded-full border-2 border-unclear disabled:cursor-not-allowed disabled:opacity-35"
          />
          {isCompared && (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="pointer-events-none absolute left-0 size-6"
            >
              <path
                d="m7 12.5 3.5 3.5L17 9"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </label>
      </td>
      <th scope="row" className="py-1 font-medium">
        <Link
          href={`/hospital/${encodeURIComponent(row.unit_name)}`}
          title={getFullName(row.unit_name)}
          className="underline decoration-line decoration-2 underline-offset-4 hover:text-brand hover:decoration-brand"
        >
          {row.unit_name}
        </Link>
        {row.patients < FEW_PATIENTS && (
          <span className="block text-xs font-normal text-muted">
            Få pasienter ({row.patients})
          </span>
        )}
      </th>
      <td className="relative h-13">
        <ResultBar score={row.score} average={average} max={max} comparison={comparison} />
      </td>
      <td className="pr-4 text-right font-semibold whitespace-nowrap">{formatScore(row.score)}</td>
      <td className="hidden pr-4 text-right text-muted sm:table-cell">{row.patients}</td>
    </tr>
  );
}
