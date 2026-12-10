import { PeopleDots } from "@/components/PeopleDots";
import { filterByIndicator, filterByYear } from "@/lib/filters";
import { formatChange, formatOutOf100, formatScore } from "@/lib/format";
import { weightedAverage } from "@/lib/stats";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

type Props = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  selectedId: string;
  year: number | undefined;
  onSelect: (indicatorId: string) => void;
};

/** Ett kort per indikator, med snittet for valgt år. */
export function IndicatorCards({ allData, indicators, selectedId, year, onSelect }: Props) {
  return (
    <div
      role="group"
      aria-label="Velg hva du vil se"
      className="mt-8 grid gap-2 sm:mt-12 md:grid-cols-3 md:gap-3"
    >
      {indicators.map((item) => {
        const itemRows = filterByIndicator(allData, item.indicator_id);
        const averageIn = (itemYear: number | undefined) =>
          weightedAverage(filterByYear(itemRows, String(itemYear)));
        const current = averageIn(year);
        const previous = year === undefined ? null : averageIn(year - 1);
        const isSelected = item.indicator_id === selectedId;

        return (
          <button
            key={item.indicator_id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(item.indicator_id)}
            className={`grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 rounded-2xl px-4 py-3 text-left motion-safe:transition-colors md:grid-cols-1 md:grid-rows-[1fr_auto_auto_auto] md:items-start md:rounded-3xl md:p-6 ${
              isSelected ? "bg-brand-deep text-white" : "bg-white text-ink hover:bg-brand-soft"
            }`}
          >
            <span className="font-medium md:text-lg">{item.plain_title}</span>
            <span className="row-span-2 text-2xl font-semibold tracking-tight md:row-span-1 md:mt-3 md:text-5xl">
              {current === null ? "–" : formatScore(current)}
            </span>
            <span className={`text-sm md:mt-2 ${isSelected ? "text-white/85" : "text-muted"}`}>
              {current !== null && (
                <span className="block md:text-base">{formatOutOf100(current)}</span>
              )}
              {current !== null && previous !== null && year !== undefined && (
                <span className="hidden md:block">{formatChange(current, previous, year - 1)}</span>
              )}
            </span>
            {current !== null && (
              <span
                className={`col-span-2 mt-3 md:col-span-1 md:mt-5 md:block ${
                  isSelected ? "block text-white" : "hidden text-brand"
                }`}
              >
                <PeopleDots count={Math.round(current * 100)} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
