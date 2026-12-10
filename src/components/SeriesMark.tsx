// Validert for fargesvakhet. Punktene har også ulik form.
export const seriesColors = ["#2354ae", "#b87400", "#b5307a"];

export function markPath(slot: number, x: number, y: number): string {
  if (slot === 1) return `M${x - 5} ${y - 5}h10v10h-10Z`;
  if (slot === 2) return `M${x} ${y - 6.5}l6.5 11.5h-13Z`;
  return `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z`;
}

export function SeriesMark({ slot }: { slot: number }) {
  return (
    <svg width="14" height="14" aria-hidden="true" className="shrink-0">
      <path d={markPath(slot, 7, 7)} fill={seriesColors[slot]} />
    </svg>
  );
}
