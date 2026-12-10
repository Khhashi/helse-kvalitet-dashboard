const fullNames: Record<string, string> = {
  "OUS HF": "Oslo universitetssykehus HF",
  "UNN HF": "Universitetssykehuset Nord-Norge HF",
};

/** Registeret bruker forkortelser. Fullt navn gjør at søk på «Oslo» også gir treff. */
export function getFullName(unitName: string): string {
  return fullNames[unitName] ?? unitName;
}
