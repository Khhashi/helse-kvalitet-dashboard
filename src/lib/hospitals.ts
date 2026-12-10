type Names = { short: string; full: string };

/** Helseforetakene som driver sykehus i Helse Nord. */
const helseNord: Record<string, Names> = {
  "Finnmark HF": { short: "Finnmarkssykehuset", full: "Finnmarkssykehuset HF" },
  "UNN HF": { short: "UNN", full: "Universitetssykehuset Nord-Norge HF" },
  "Nordland HF": { short: "Nordlandssykehuset", full: "Nordlandssykehuset HF" },
  "Helgeland HF": { short: "Helgelandssykehuset", full: "Helgelandssykehuset HF" },
};

const names: Record<string, Names> = {
  ...helseNord,
  "OUS HF": { short: "Oslo universitetssykehus", full: "Oslo universitetssykehus HF" },
};

export function isHelseNord(unitName: string): boolean {
  return unitName in helseNord;
}

/** Navn til lister og grafer. */
export function getShortName(unitName: string): string {
  return names[unitName]?.short ?? unitName.replace(/ HF$/, "");
}

/** Registeret bruker korte navn. Fullt navn vises på detaljsiden. */
export function getFullName(unitName: string): string {
  return names[unitName]?.full ?? unitName;
}
