import Link from "next/link";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import { HospitalRow } from "@/components/HospitalRow";
import { AverageLabel } from "@/components/ResultBar";
import {
  filterBySearch,
  filterByYear,
  getDefaultSortDescending,
  getUniqueHospitalNames,
  sortByName,
  sortByPatients,
  sortByScore,
} from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { getFullName } from "@/lib/hospitals";
import { compareToAverage, scaleMax, weightedAverage, type Comparison } from "@/lib/stats";
import { MAX_COMPARED, toggleCompared, type SortKey, type ViewState } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  indicator: IndicatorMeta;
  /** Alle årene for indikatoren. */
  indicatorRows: HospitalDataPoint[];
  view: ViewState;
  onChange: (change: Partial<ViewState>) => void;
};

const sorters = { name: sortByName, score: sortByScore, patients: sortByPatients };
const groupOrder: Comparison[] = ["better", "unclear", "worse"];
const groupNotes: Record<Comparison, string> = {
  better: "Forskjellen er trolig ikke tilfeldig.",
  unclear: "Forskjellen fra snittet kan være tilfeldig.",
  worse: "Forskjellen er trolig ikke tilfeldig.",
};

export function HospitalTable({ indicator, indicatorRows, view, onChange }: Props) {
  const yearRows = filterByYear(indicatorRows, String(view.year));
  const average = weightedAverage(yearRows) ?? 0;
  // Samme skala for alle årene, så stolpene kan sammenlignes når man bytter år.
  const max = scaleMax(indicatorRows);
  const compare = (row: HospitalDataPoint) =>
    compareToAverage(row, average, indicator.score_direction);

  const defaultDescending: Record<SortKey, boolean> = {
    name: false,
    score: getDefaultSortDescending(indicator),
    patients: true,
  };
  const descending = view.sortDescending ?? defaultDescending[view.sortKey];
  const rows = sorters[view.sortKey](filterBySearch(yearRows, view.search), descending);

  const isReversed = view.sortKey === "score" && descending !== defaultDescending.score;
  const groups = (isReversed ? [...groupOrder].reverse() : groupOrder)
    .map((comparison) => ({
      comparison,
      rows: rows.filter((row) => compare(row) === comparison),
    }))
    .filter((group) => group.rows.length > 0);
  const namesThisYear = new Set(yearRows.map((row) => row.unit_name));
  const missing = getUniqueHospitalNames(indicatorRows).filter((name) => !namesThisYear.has(name));

  function sortHeader(key: SortKey, label: string, className = "") {
    const isActive = view.sortKey === key;
    return (
      <th
        scope="col"
        aria-sort={isActive ? (descending ? "descending" : "ascending") : undefined}
        className={`pb-1 align-bottom font-semibold ${className}`}
      >
        <button
          type="button"
          onClick={() => onChange({ sortKey: key, sortDescending: isActive ? !descending : null })}
          className="min-h-8 cursor-pointer whitespace-nowrap hover:underline"
        >
          {label}
          <span aria-hidden="true" className="inline-block w-4 text-center">
            {isActive ? (descending ? "↓" : "↑") : ""}
          </span>
        </button>
      </th>
    );
  }

  return (
    <div className="min-w-0 rounded-3xl bg-white px-3 py-4 sm:p-8">
      <div className="mb-6 text-sm leading-relaxed text-muted">
        <p className="text-base text-ink">
          Jo lengre stolpe, jo større andel av pasientene. Den loddrette streken er snittet.
        </p>
        <p role="status" aria-live="polite" aria-atomic="true">
          Viser {rows.length} treff. Huk av opptil {MAX_COMPARED} for å se utviklingen år for år.
        </p>
      </div>

      <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">
        <caption className="sr-only">
          {indicator.plain_title} per helseforetak, {view.year}
        </caption>
        <thead>
          <tr className="border-b border-ink text-sm">
            <th scope="col" className="w-9 sm:w-11">
              <span className="sr-only">Sammenlign</span>
            </th>
            {sortHeader("name", "Helseforetak", "w-26 sm:w-48")}
            <th scope="col" className="px-1 align-bottom sm:px-5">
              <span className="sr-only">Sammenlignet med snittet</span>
              {yearRows.length > 0 && (
                <AverageLabel average={average} max={max} label={`Snitt ${formatScore(average)}`} />
              )}
            </th>
            {sortHeader("score", "Resultat", "w-19 text-right sm:w-26")}
            {sortHeader("patients", "Pasienter", "hidden w-24 text-right sm:table-cell")}
          </tr>
        </thead>
        {rows.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={4} className="py-10 text-center text-muted">
                <p>Ingen helseforetak samsvarer med valgte søk og filtre.</p>
                {view.search && (
                  <button
                    type="button"
                    onClick={() => onChange({ search: "" })}
                    className="mt-2 min-h-11 cursor-pointer font-medium text-brand underline underline-offset-2"
                  >
                    Nullstill søket
                  </button>
                )}
              </td>
            </tr>
          </tbody>
        ) : (
          groups.map((group) => (
            <tbody key={group.comparison}>
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={4}
                  className="border-b border-line pt-8 pb-3 font-normal"
                >
                  <span className="flex items-center gap-2 text-lg font-semibold">
                    <ComparisonMark comparison={group.comparison} />
                    {comparisonLabels[group.comparison]} ({group.rows.length})
                  </span>
                  <span className="text-sm text-muted">{groupNotes[group.comparison]}</span>
                </th>
                <td className="hidden border-b border-line sm:table-cell" />
              </tr>
              {group.rows.map((row) => (
                <HospitalRow
                  key={row.unit_name}
                  row={row}
                  average={average}
                  max={max}
                  comparison={group.comparison}
                  slot={view.compared.indexOf(row.unit_name)}
                  isCompareFull={!view.compared.includes(null)}
                  onToggleCompare={(name) =>
                    onChange({ compared: toggleCompared(view.compared, name) })
                  }
                />
              ))}
            </tbody>
          ))
        )}
      </table>
      {missing.length > 0 && yearRows.length > 0 && (
        <p className="mt-4 text-sm text-muted">
          Uten tall for {view.year}:{" "}
          {missing.map((name, index) => (
            <span key={name}>
              {index > 0 && ", "}
              <Link
                href={`/hospital/${encodeURIComponent(name)}`}
                className="text-brand underline underline-offset-2"
              >
                {getFullName(name)}
              </Link>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
