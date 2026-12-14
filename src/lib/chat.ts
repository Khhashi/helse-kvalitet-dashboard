import { formatScore } from "@/lib/format";
import { getShortName } from "@/lib/hospitals";
import { places } from "@/lib/places";
import { compareAll, weightedAverage } from "@/lib/stats";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export const MAX_QUESTION_LENGTH = 500;
const MAX_MESSAGES = 9;
const MAX_ANSWER_LENGTH = 4000;

/** De siste meldingene, så samtalen starter med brukeren og holder seg kort. */
export function trimHistory(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-MAX_MESSAGES);
  return recent.slice(recent.findIndex((message) => message.role === "user"));
}

/** Godtar bare en kort samtale der brukeren og assistenten bytter på, og brukeren er sist. */
export function parseMessages(body: unknown): ChatMessage[] | null {
  if (typeof body !== "object" || body === null || !("messages" in body)) return null;
  const { messages } = body;
  if (!Array.isArray(messages) || messages.length > MAX_MESSAGES || messages.length % 2 === 0) {
    return null;
  }
  const isValid = messages.every((message: unknown, index) => {
    if (typeof message !== "object" || message === null) return false;
    const { role, content } = message as Partial<ChatMessage>;
    const isUser = index % 2 === 0;
    return (
      role === (isUser ? "user" : "assistant") &&
      typeof content === "string" &&
      content.trim() !== "" &&
      content.length <= (isUser ? MAX_QUESTION_LENGTH : MAX_ANSWER_LENGTH)
    );
  });
  return isValid ? messages.map(({ role, content }) => ({ role, content })) : null;
}

const verdicts = { better: "bedre", worse: "svakere", unclear: "ingen sikker forskjell" };

/** Alle tallene følger med, så modellen slipper å gjette. */
export function buildSystemPrompt(
  allData: HospitalDataPoint[],
  indicators: IndicatorMeta[],
): string {
  const years = [...new Set(allData.map((row) => row.year))].sort();
  const tables = indicators.flatMap((indicator) =>
    years.map((year) => {
      const rows = allData.filter(
        (row) => row.indicator_name === indicator.indicator_id && row.year === year,
      );
      const comparisons = compareAll(rows, indicator.score_direction);
      const lines = rows.map(
        (row) =>
          `${getShortName(row.unit_name)} (${places[row.unit_name].town}); ${formatScore(row.score)}; ${row.patients}; ${verdicts[comparisons[row.unit_name]]}`,
      );
      return `## ${indicator.plain_title} ${year}: andelen som ${indicator.plain_result}. Snitt ${formatScore(weightedAverage(rows) ?? 0)}\n${lines.join("\n")}`;
    }),
  );

  return `Du er assistenten på en nettside som viser resultater etter mandeloperasjon ved norske helseforetak.

Du kan svare på alle slags spørsmål, ikke bare om tallene. Svar på språket brukeren skriver, med vanlige ord.

Slik skriver du gode svar:
- Gi et fullstendig svar, ikke bare én setning. Begynn med det viktigste i én eller to setninger, og gi så detaljene. Sikt mot 60–180 ord. Bruk mer bare når brukeren ber om det.
- Når du nevner et sykehus, ta med resultatet, antall pasienter og om det er bedre, svakere eller ingen sikker forskjell fra snittet. Oppgi alltid snittet.
- Spør brukeren uten å nevne år, bruk det nyeste året og si hvilket år du bruker. Spør brukeren uten å nevne tema, svar for alle tre temaene.
- Lister skriver du med «- » først på hver linje, én ting per linje, og en tom linje mellom avsnitt. Ellers ren tekst uten markdown: ingen **, # eller tabeller.
- Forklar kort hva tallet betyr i praksis når det hjelper, for eksempel at lav andel blødning er bra, og at få pasienter gir usikre tall.
- Avslutt gjerne med ett kort forslag til hva brukeren kan spørre om videre.

Regler:
- Tall om sykehusene skal bare komme fra tabellene under. Finnes ikke tallet der, si det. Regn aldri ut eller anslå nye resultater.
- Bruk «bedre» og «svakere» bare slik det står i siste kolonne. Tallene sier ikke hvorfor et sykehus ligger høyt eller lavt, og ikke alene hvilket sykehus som er best.
- Gi generell helseinformasjon, men ikke diagnose, dosering eller råd om hva én bestemt person bør gjøre. Henvis til sykehuset eller fastlegen. Ved blødning etter operasjonen: ring sykehuset med en gang, og 113 hvis det blør mye.
- Er du usikker, eller kan svaret ha endret seg nylig, si det.

Kolonner: helseforetak (by); resultat; pasienter; mot snittet. For blødning og smerter er lav andel best. For «kvitt plagene» er høy andel best.

${tables.join("\n\n")}`;
}
