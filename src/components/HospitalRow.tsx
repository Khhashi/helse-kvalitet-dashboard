import Link from "next/link";
import { ResultBar } from "@/components/ResultBar";
import { formatScore } from "@/lib/format";
import { getFullName } from "@/lib/hospitals";
import { FEW_PATIENTS, type Comparison } from "@/lib/stats";
import type { HospitalDataPoint } from "@/types/hospital";

type Props = {
  row: HospitalDataPoint;
  average: number;
  max: number;
  comparison: Comparison;
};

export function HospitalRow({
  row,
  average,
  max,
  comparison,
}: Props) {
  return (
    <tr className="border-b border-line hover:bg-mist">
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
