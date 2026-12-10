const NBSP = " ";

function oneDecimal(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

/** Uten prosenttegn, til stolper der enheten står i forklaringen. */
export function formatPercentNumber(score: number): string {
  return oneDecimal(score * 100);
}

export function formatScore(score: number): string {
  return `${formatPercentNumber(score)}${NBSP}%`;
}

export function formatInterval(low: number, high: number): string {
  return `${oneDecimal(low * 100)}–${oneDecimal(high * 100)}${NBSP}%`;
}

/** «Ned fra 5,1 %» er lettere å forstå enn en endring i prosentpoeng. */
export function formatChange(current: number, previous: number, previousYear: number): string {
  const before = formatScore(previous);
  if (formatScore(current) === before) return `Samme som i ${previousYear}`;
  return `${current > previous ? "Opp" : "Ned"} fra ${before} i ${previousYear}`;
}

export function formatOutOf100(score: number): string {
  if (score === 0) return "Ingen pasienter";
  if (score === 1) return "Alle pasientene";
  const count = Math.round(score * 100);
  if (count === 0) return "Færre enn 1 av 100 pasienter";
  if (count === 100) return "Nesten alle pasientene";
  return `Omtrent ${count} av 100 pasienter`;
}

/** «Fra 6,9 % i 2022 til 2,2 % i 2025», eller bare ett år når det ikke finnes flere. */
export function formatDevelopment(points: { year: number; score: number }[]): string {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return "Ingen tall";
  if (first.year === last.year) return `${formatScore(last.score)} i ${last.year}`;
  return `Fra ${formatScore(first.score)} i ${first.year} til ${formatScore(last.score)} i ${last.year}`;
}
