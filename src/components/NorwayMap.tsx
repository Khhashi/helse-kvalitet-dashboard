import { Fragment, type MouseEvent } from "react";
import { ComparisonMark } from "@/components/ComparisonMark";
import norway from "@/data/norway.json";
import { getShortName } from "@/lib/hospitals";
import { getMapView, places } from "@/lib/places";
import type { Comparison } from "@/lib/stats";

const motion = "motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-out";

type Props = {
  /** Bare helseforetak med tall for valgt år vises på kartet. */
  comparisons: Record<string, Comparison>;
  selected: string[];
  /** Får blå markør. Kartet glir dit, men står stille når man sammenligner. */
  focused: string | null;
  onSelect: (unitName: string) => void;
};

/** Punktene ligger tett på små skjermer, så et trykk velger det nærmeste. */
function findNearest(event: MouseEvent<HTMLElement>, unitNames: string[]): string {
  const box = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * norway.width;
  const y = ((event.clientY - box.top) / box.height) * norway.height;
  const distance = (unitName: string) => Math.hypot(places[unitName].x - x, places[unitName].y - y);
  return unitNames.reduce((best, unitName) =>
    distance(unitName) < distance(best) ? unitName : best,
  );
}

const toPosition = (x: number, y: number) => ({
  left: `${(x / norway.width) * 100}%`,
  top: `${(y / norway.height) * 100}%`,
});

/** Blå markør med spissen på stedet. Merket for bedre eller svakere står inni. */
function Pin({ comparison }: { comparison: Comparison }) {
  return (
    <span className="absolute bottom-1/2 left-1/2 w-9 origin-bottom -translate-x-1/2 motion-safe:animate-pin">
      <svg viewBox="0 0 36 46" className="block w-full drop-shadow-map">
        <path
          d="M18 45C18 45 34 28.5 34 17.5A16 16 0 0 0 2 17.5C2 28.5 18 45 18 45Z"
          className="fill-accent stroke-white"
          strokeWidth="2"
        />
        <circle cx="18" cy="17.5" r="10" fill="#ffffff" />
      </svg>
      <ComparisonMark comparison={comparison} className="absolute top-[11.5px] left-3 size-3" />
    </span>
  );
}

/** Snarvei for mus og berøring. Tabellen har de samme tallene for tastatur og skjermleser. */
export function NorwayMap({ comparisons, selected, focused, onSelect }: Props) {
  const unitNames = Object.keys(comparisons);
  const { x: left, y: top, scale } = getMapView(selected.length > 0 ? null : focused);

  return (
    <div
      aria-hidden="true"
      className="-mx-5 -mb-5 overflow-hidden rounded-b-4xl px-5 pt-4 pb-5 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6"
    >
      <div
        data-testid="kart"
        onClick={(event) => onSelect(findNearest(event, unitNames))}
        className={`relative w-full origin-top-left cursor-pointer ${motion}`}
        style={{
          aspectRatio: `${norway.width} / ${norway.height}`,
          transform: `translate(${left}%, ${top}%) scale(${scale})`,
        }}
      >
        <svg viewBox={`0 0 ${norway.width} ${norway.height}`} className="size-full drop-shadow-map">
          <path d={norway.outline} fill="#ffffff" />
        </svg>
        {unitNames.map((unitName) => {
          const { town, x, y, side, dx = 0, dy = 0, isCrowded } = places[unitName];
          const name = getShortName(unitName);
          const isFocused = unitName === focused;
          const isSelected = selected.includes(unitName);
          // Sør i landet er det best plass over markøren.
          const isSouth = y > 500;
          return (
            <Fragment key={unitName}>
              <span
                // Punkt og navn beholder størrelsen når kartet zoomer.
                style={{ ...toPosition(x, y), scale: 1 / scale }}
                className={`absolute grid size-5 -translate-1/2 place-items-center ${motion} ${isFocused ? "z-30" : isSelected ? "z-20" : ""}`}
              >
                {isFocused ? (
                  <>
                    <Pin comparison={comparisons[unitName]} />
                    <span
                      className={`absolute rounded-full bg-brand px-3 py-1 text-sm font-medium whitespace-nowrap text-white ${
                        isSouth ? "bottom-[calc(50%+3rem)]" : "top-full mt-0.5"
                      } ${x < 120 ? "-left-3" : ""}`}
                    >
                      {name === town ? name : `${name}, ${town}`}
                    </span>
                  </>
                ) : (
                  <ComparisonMark
                    comparison={comparisons[unitName]}
                    className={`size-3.5 sm:size-4 ${
                      isSelected
                        ? "ring-2 ring-white outline-3 outline-offset-2 outline-accent"
                        : "outline-2 outline-white"
                    }`}
                  />
                )}
              </span>
              {!isFocused && (
                <span
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(unitName);
                  }}
                  style={{ ...toPosition(x + dx, y + dy), scale: 1 / scale }}
                  className={`absolute -translate-y-1/2 text-xs leading-none font-medium whitespace-nowrap hover:underline xl:text-sm xl:leading-none ${motion} ${
                    side === "left" ? "origin-right -translate-x-full pr-4" : "origin-left pl-4"
                  } ${isSelected ? "z-20 text-white" : "z-10 text-brand"} ${isCrowded ? "hidden sm:block" : ""}`}
                >
                  <span className={isSelected ? "block rounded-full bg-brand px-2 py-0.5 text-white" : ""}>
                    {town}
                  </span>
                </span>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
