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
