import type { Comparison } from "@/lib/stats";

const barColors: Record<Comparison, string> = {
  better: "bg-brand",
  worse: "bg-worse",
  unclear: "bg-unclear",
};

// Alle stolper starter på 0, så lengden alltid svarer til andelen.
function percentOf(value: number, max: number): string {
  return `${(value / max) * 100}%`;
}

export function AverageLabel({
  average,
  max,
  label,
}: {
  average: number;
  max: number;
  label: string;
}) {
  const left = percentOf(average, max);
  return (
    <div aria-hidden="true" className="relative h-7 text-xs">
      {/* Forskyvningen holder teksten innenfor kolonnen, også når snittet er nær 100 %. */}
      <span
        className="absolute top-0 whitespace-nowrap font-semibold"
        style={{ left, transform: `translateX(-${left})` }}
      >
        {label}
      </span>
    </div>
  );
}

export function ResultBar({
  score,
  average,
  max,
  comparison,
}: {
  score: number;
  average: number;
  max: number;
  comparison: Comparison;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-x-1 inset-y-0 sm:inset-x-5">
      <span className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 rounded-r-sm bg-mist" />
      <span
        className={`absolute top-1/2 left-0 h-4 -translate-y-1/2 rounded-r-sm motion-safe:transition-[width] motion-safe:duration-500 ${barColors[comparison]}`}
        style={{ width: percentOf(score, max) }}
      />
      <span
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink ring-1 ring-white"
        style={{ left: percentOf(average, max) }}
      />
    </div>
  );
}
