import { Fragment, useState } from "react";
import { ComparisonMark, comparisonLabels } from "@/components/ComparisonMark";
import norway from "@/data/norway.json";
import { getShortName } from "@/lib/hospitals";
import { getMapView, places } from "@/lib/places";
import type { Comparison } from "@/lib/stats";

const motion = "motion-safe:transition-[left,top,scale,transform] motion-safe:duration-500 motion-safe:ease-out";

type Props = {
  /** Bare helseforetak med tall for valgt år vises på kartet. */
  comparisons: Record<string, Comparison>;
  selected: string[];
  /** Får blå markør. Kartet glir dit, men står stille når man sammenligner. */
  focused: string | null;
  /** Søket kan flytte kartet selv om sammenligningen allerede har valg. */
  followFocus: boolean;
  onSelect: (unitName: string) => void;
};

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

/** Kartmarkørene kan velges med mus, berøring eller tastatur. */
export function NorwayMap({ comparisons, selected, focused, followFocus, onSelect }: Props) {
  const [hoveredUnitName, setHoveredUnitName] = useState<string | null>(null);
  const unitNames = Object.keys(comparisons);
  const mapFocus = hoveredUnitName ?? (followFocus || selected.length === 0 ? focused : null);
  const { x: left, y: top, scale } = getMapView(mapFocus);

  return (
    <div
      role="group"
      aria-label="Sammenlign helseforetak på kartet"
      className="-mx-5 -mb-5 overflow-hidden rounded-b-4xl px-5 pt-4 pb-5 sm:-mx-6 sm:-mb-6 sm:px-6 sm:pb-6"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHoveredUnitName(null);
      }}
    >
      <div
        data-testid="kart"
        className={`relative w-full origin-top-left ${motion}`}
        style={{
          aspectRatio: `${norway.width} / ${norway.height}`,
          transform: `translate(${left}%, ${top}%) scale(${scale})`,
        }}
      >
        <svg aria-hidden="true" viewBox={`0 0 ${norway.width} ${norway.height}`} className="size-full drop-shadow-map">
          <path d={norway.outline} fill="#ffffff" />
        </svg>
        {unitNames.map((unitName) => {
          const { town, x, y, side, dx = 0, dy = 0, isCrowded } = places[unitName];
          const name = getShortName(unitName);
          const isFocused = unitName === mapFocus;
          const isSelected = selected.includes(unitName);
          // Sør i landet er det best plass over markøren.
          const isSouth = y > 500;
          return (
            <Fragment key={unitName}>
              <span
                // Treffflaten beholder størrelsen når kartet zoomer.
                style={{ ...toPosition(x, y), scale: 1 / scale }}
                className={`absolute z-30 grid size-11 -translate-1/2 place-items-center ${motion} ${isFocused ? "z-40" : ""}`}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHoveredUnitName(unitName);
                }}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${isSelected ? "Fjern" : "Legg til"} ${name}, ${town}, ${comparisonLabels[comparisons[unitName]]} i sammenligningen`}
                  onClick={() => onSelect(unitName)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHoveredUnitName(unitName);
                  }}
                  className="absolute inset-0 grid cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {isFocused ? (
                    <Pin comparison={comparisons[unitName]} />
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
                </button>
                {isFocused && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute rounded-full bg-brand px-3 py-1 text-sm font-medium whitespace-nowrap text-white ${
                      isSouth ? "bottom-[calc(50%+3rem)]" : "top-full mt-0.5"
                    } ${x < 120 ? "-left-3" : ""}`}
                  >
                    {name === town ? name : `${name}, ${town}`}
                  </span>
                )}
              </span>
              {!isFocused && (
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${town}. ${isSelected ? "Fjern" : "Legg til"} ${name} ${isSelected ? "fra" : "i"} sammenligningen`}
                  onClick={() => onSelect(unitName)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setHoveredUnitName(unitName);
                  }}
                  style={{ ...toPosition(x + dx, y + dy), scale: 1 / scale }}
                  className={`absolute -translate-y-1/2 cursor-pointer rounded-full text-xs leading-none font-medium whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent xl:text-sm xl:leading-none ${motion} ${
                    side === "left" ? "origin-right -translate-x-full pr-4" : "origin-left pl-4"
                  } ${isSelected ? "z-20 text-white" : "z-10 text-brand"} ${isCrowded ? "hidden sm:block" : ""}`}
                >
                  <span className={isSelected ? "block rounded-full bg-brand px-2 py-0.5 text-white" : ""}>
                    {town}
                  </span>
                </button>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
