/** Hundre prikker, én per pasient, der de fylte viser andelen. */
export function PeopleDots({ count }: { count: number }) {
  return (
    <svg viewBox="0 0 200 50" aria-hidden="true" className="w-full max-w-sm">
      {Array.from({ length: 100 }, (_, index) => (
        <circle
          key={index}
          cx={Math.floor(index / 5) * 10 + 5}
          cy={(index % 5) * 10 + 5}
          r="3.6"
          fill="currentColor"
          opacity={index < count ? 1 : 0.2}
        />
      ))}
    </svg>
  );
}
