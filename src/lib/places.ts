import norway from "@/data/norway.json";

type Place = {
  /** Byen punktet står i. Mange helseforetak har sykehus flere steder. */
  town: string;
  x: number;
  y: number;
  /** Hvilken side av punktet bynavnet står på, og hvor mye det er flyttet for å få plass. */
  side: "left" | "right";
  dx?: number;
  dy?: number;
  /** Bynavnet får ikke plass på mobil. */
  isCrowded?: boolean;
};

/** Plassering i kartet i `norway.json`. Punktene rundt Oslo er flyttet litt fra hverandre. */
export const places: Record<string, Place> = {
  "Akershus HF": { town: "Lørenskog", x: 212, y: 638, side: "right" },
  "Bergen HF": { town: "Bergen", x: 55, y: 605, side: "right" },
  "Finnmark HF": { town: "Hammerfest", x: 468, y: 57, side: "left" },
  "Fonna HF": { town: "Haugesund", x: 45, y: 656, side: "right", dy: -14, isCrowded: true },
  "Førde HF": { town: "Førde", x: 77, y: 549, side: "right" },
  "Helgeland HF": { town: "Mo i Rana", x: 293, y: 303, side: "right" },
  "Innlandet HF": { town: "Hamar", x: 208, y: 598, side: "right" },
  "Møre og Romsdal HF": { town: "Ålesund", x: 95, y: 496, side: "right" },
  "Nord-Trøndelag HF": { town: "Levanger", x: 224, y: 436, side: "right" },
  "Nordland HF": { town: "Bodø", x: 301, y: 251, side: "right" },
  "OUS HF": { town: "Oslo", x: 197, y: 651, side: "right", dx: 14, dy: 6, isCrowded: true },
  "St. Olavs HF": { town: "Trondheim", x: 201, y: 457, side: "left" },
  "Stavanger HF": { town: "Stavanger", x: 54, y: 683, side: "right", isCrowded: true },
  "Sørlandet HF": { town: "Kristiansand", x: 112, y: 732, side: "right" },
  "Telemark HF": { town: "Skien", x: 161, y: 690, side: "left", dx: 8, dy: 16, isCrowded: true },
  "UNN HF": { town: "Tromsø", x: 386, y: 120, side: "left" },
  "Vestfold HF": {
    town: "Tønsberg",
    x: 187,
    y: 689,
    side: "right",
    dx: -24,
    dy: 18,
    isCrowded: true,
  },
  "Vestre Viken HF": { town: "Drammen", x: 179, y: 662, side: "left", isCrowded: true },
  "Østfold HF": { town: "Sarpsborg", x: 209, y: 676, side: "right" },
};

const ZOOM = 1.6;

/** Forskyvning i prosent og zoom som setter stedet midt i kartet, uten å gå utenfor kanten. */
export function getMapView(unitName: string | null) {
  if (!unitName) return { x: 0, y: 0, scale: 1 };
  const center = (share: number) =>
    Math.min(0, Math.max(100 - 100 * ZOOM, 50 - 100 * ZOOM * share));
  const { x, y } = places[unitName];
  return { x: center(x / norway.width), y: center(y / norway.height), scale: ZOOM };
}
