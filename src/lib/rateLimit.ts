/**
 * Enkel grense per nøkkel i minnet. Hver serverinstans teller for seg, så den stopper vanlig
 * misbruk, men erstatter ikke en kostnadsgrense hos leverandøren.
 */
export function createRateLimit(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return function isAllowed(key: string, now = Date.now()): boolean {
    for (const [other, times] of hits) {
      if (times.at(-1)! <= now - windowMs) hits.delete(other);
    }
    const recent = (hits.get(key) ?? []).filter((time) => time > now - windowMs);
    if (recent.length >= limit) return false;
    hits.set(key, [...recent, now]);
    return true;
  };
}
