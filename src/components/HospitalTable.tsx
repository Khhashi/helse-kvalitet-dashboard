import Link from "next/link";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { formatScore } from "@/lib/format";
import { getShortName } from "@/lib/hospitals";
import { places } from "@/lib/places";
import type { Comparison } from "@/lib/stats";
import type { HospitalDataPoint } from "@/types/hospital";

type Props = {
  rows: HospitalDataPoint[];
  comparisons: Record<string, Comparison>;
  selected: string[];
  isDescending: boolean;
  onSort: () => void;
  /** Raden brukeren peker på eller har fokus i, eller null. */
  onFocus: (unitName: string | null) => void;
  onToggle: (unitName: string) => void;
};

export function HospitalTable({ rows, comparisons, selected, isDescending, onSort, onFocus, onToggle }: Props) {
  return (
    <table className="w-full border-separate border-spacing-0 text-right text-sm max-[22.5rem]:text-xs sm:text-base">
      <thead className="text-muted sm:text-sm">
        <tr>
          <th scope="col" className="pl-1 text-left font-medium sm:pl-3">
            Sykehus
          </th>
          <th scope="col" aria-sort={isDescending ? "descending" : "ascending"}>
            <button
              type="button"
              onClick={onSort}
              className="min-h-11 cursor-pointer rounded-full bg-brand-soft px-2 font-medium sm:px-3 whitespace-nowrap text-brand hover:bg-brand hover:text-white"
            >
              Resultat <span aria-hidden="true">{isDescending ? "↓" : "↑"}</span>
            </button>
          </th>
          <th scope="col" className="pl-1 font-medium sm:pl-2">
            Pasienter
          </th>
          <th scope="col" className="pr-1 pl-2 font-medium sm:pr-3">
            År
          </th>
        </tr>
      </thead>
      <tbody onMouseLeave={() => onFocus(null)} onBlur={() => onFocus(null)}>
        {rows.map((row) => (
          <tr
            key={row.id}
            onMouseEnter={() => onFocus(row.unit_name)}
            onFocus={() => onFocus(row.unit_name)}
            className={`group focus-within:bg-brand-soft hover:bg-brand-soft ${selected.includes(row.unit_name) ? "bg-brand-soft" : ""}`}
          >
            <th scope="row" className="rounded-l-2xl pl-1 text-left font-medium sm:pl-3">
              <div className="flex min-w-0 items-center gap-1">
                <button
                  type="button"
                  aria-pressed={selected.includes(row.unit_name)}
                  aria-label={`${selected.includes(row.unit_name) ? "Fjern" : "Legg til"} ${getShortName(row.unit_name)} ${selected.includes(row.unit_name) ? "fra" : "i"} sammenligningen`}
                  onClick={() => onToggle(row.unit_name)}
                  className="flex min-h-12 min-w-0 cursor-pointer items-center gap-2 rounded-xl py-1.5 text-left text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent group-hover:underline sm:gap-3"
                >
                  <ComparisonMark comparison={comparisons[row.unit_name]} />
                  <span className="leading-tight">
                    {/* Myk bindestrek, så lange navn deles riktig på mobil. */}
                    {getShortName(row.unit_name).replace("sykehus", "\u00ADsykehus")}
                    {places[row.unit_name].town !== getShortName(row.unit_name) && (
                      <span className="block text-[0.85em] font-normal text-muted">
                        {places[row.unit_name].town}
                      </span>
                    )}
                  </span>
                </button>
                <Link
                  href={`/hospital/${encodeURIComponent(row.unit_name)}`}
                  aria-label={`Se detaljer for ${getShortName(row.unit_name)}`}
                  title="Se detaljer"
                  className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-white hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    className="size-4 fill-none stroke-current stroke-1.5"
                  >
                    <path
                      d="M6 3.75h10.25V14M16 4 8 12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M13 11.5v4.75H3.75V7h4.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
              <span className="sr-only">. {comparisonLabels[comparisons[row.unit_name]]}</span>
            </th>
            <td className="pr-2 pl-1 text-[1.1em] font-semibold whitespace-nowrap sm:pr-3">
              {formatScore(row.score)}
            </td>
            <td className="pl-1 text-muted sm:pl-2">{row.patients}</td>
            <td className="rounded-r-2xl pr-1 pl-2 text-muted sm:pr-3">{row.year}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
