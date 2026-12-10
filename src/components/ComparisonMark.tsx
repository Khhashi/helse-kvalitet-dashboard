import type { Comparison } from "@/lib/stats";

export const comparisonLabels: Record<Comparison, string> = {
  better: "Bedre enn snittet",
  worse: "Svakere enn snittet",
  unclear: "Ingen sikker forskjell",
};

const shapes: Record<Comparison, string> = {
  better: "rounded-full bg-brand",
  worse: "rotate-45 rounded-[2px] bg-worse",
  unclear: "rounded-full border-2 border-accent bg-white",
};

type Props = { comparison: Comparison; className?: string };

/** Form og farge sammen, så skillet også er synlig uten fargesyn. */
export function ComparisonMark({ comparison, className = "size-3" }: Props) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${shapes[comparison]} ${className}`}
    />
  );
}
