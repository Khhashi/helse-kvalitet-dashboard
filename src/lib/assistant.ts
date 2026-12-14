import { filterByIndicator, filterByYear } from "@/lib/filters";
import { formatScore } from "@/lib/format";
import { getFullName, getShortName } from "@/lib/hospitals";
import { places } from "@/lib/places";
import { compareAll, weightedAverage, type Comparison } from "@/lib/stats";
import type { ViewState } from "@/lib/viewState";
import type { HospitalDataPoint, IndicatorMeta } from "@/types/hospital";

export type Answer = {
  text: string;
  /** Visningen som hører til svaret, så tabell og kart viser det samme. */
  view?: ViewState;
  /** Svaret er viktig for sikkerheten og skal vises som det er, uten språkmodell. */
  isFixed?: boolean;
};

type Context = {
  allData: HospitalDataPoint[];
  indicators: IndicatorMeta[];
  view: ViewState;
};

const HELSE_NORD = ["Finnmark HF", "UNN HF", "Nordland HF", "Helgeland HF"];
const extraNames: Record<string, string[]> = {
  "Akershus HF": ["ahus"],
  "OUS HF": ["ous"],
  "St. Olavs HF": ["st olav"],
};

const indicatorWords: [RegExp, string][] = [
  [/blø|reinnlegg|lagt inn/, "tonsille_reinnleggelse"],
  [/smerte|vondt/, "tonsille_smerter"],
  [/kvitt|symptom|plage|frisk/, "tonsille_symptomfri"],
];

const verdicts: Record<Comparison, string> = {
  better: "bedre enn snittet",
  worse: "svakere enn snittet",
  unclear: "ingen sikker forskjell fra snittet",
};

function joinNames(names: string[]): string {
  return new Intl.ListFormat("nb").format(names.map(getShortName));
}

const byScore =
  (direction: IndicatorMeta["score_direction"]) => (a: HospitalDataPoint, b: HospitalDataPoint) =>
    direction === "lower_is_better" ? a.score - b.score : b.score - a.score;

/** Én linje per sykehus, så det er lett å lese tallene i chatten. */
function hospitalLine(row: HospitalDataPoint, comparison?: Comparison): string {
  const verdict = comparison ? `, ${verdicts[comparison]}` : "";
  return `- ${getShortName(row.unit_name)}: ${formatScore(row.score)} (${row.patients} pasienter${verdict})`;
}

const LIMITS_NOTE =
  "Tallene sier ikke hvorfor. Sykehus med få pasienter kan svinge mye fra år til år.";

/** Bare ord med ett mellomrom rundt hvert, så hele navn kan sammenlignes. */
function toWords(text: string): string {
  return ` ${text
    .toLocaleLowerCase("nb")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;
}

/** Finner hele navn, så «Østfold» ikke treffer andre ord. Godtar eieform: «Bergens». */
function findHospitals(question: string, unitNames: string[]): string[] {
  if (/helse nord|nord-norge|i nord\b/.test(question) && !/universitetssykehuset/.test(question)) {
    return HELSE_NORD;
  }
  const text = toWords(question);
  return unitNames.filter((name) =>
    [
      name.replace(/ HF$/, ""),
      getShortName(name),
      getFullName(name).replace(/ HF$/, ""),
      places[name].town,
      ...(extraNames[name] ?? []),
    ].some((alias) => {
      const words = toWords(alias).trimEnd();
      return text.includes(`${words} `) || text.includes(`${words}s `);
    }),
  );
}

/**
 * Svarer med faste regler på tallene i datasettet, og med korte, faste svar på vanlige spørsmål om
 * operasjonen. Bestemmer også hva tabellen og kartet viser.
 */
export function answerQuestion(input: string, { allData, indicators, view }: Context): Answer {
  const question = input.trim().toLocaleLowerCase("nb");

  // Heller ett råd for mye enn at noen som blør, må vente på et annet svar.
  const isPersonal = /(?<!\p{L})(jeg|meg|min|mitt|barnet|sønn|datter)/u.test(question);
  const isBleedingNow =
    /(?<!\p{L})blør(?!\p{L})/u.test(question) && !/hvor mange|andel/.test(question);
  if (isBleedingNow || (isPersonal && /blø|blod|vondt|smerte|feber/.test(question))) {
    return {
      text: "Jeg kan ikke gi medisinske råd. Blør du etter operasjonen, ring sykehuset med en gang. Ring 113 hvis det blør mye, eller hvis du ikke får svar raskt.",
      isFixed: true,
    };
  }
  if (/hva betyr|usikker|sikker forskjell|tilfeldig/.test(question)) {
    return {
      text: "«Bedre» og «svakere» brukes bare når forskjellen fra snittet trolig ikke er tilfeldig. Har et sykehus få pasienter, kan tallet svinge mye fra år til år.",
    };
  }

  const general = generalAnswer(question);
  if (general) return { text: general, isFixed: true };

  const years = [...new Set(allData.map((row) => row.year))].sort();
  const askedYear = Number(question.match(/\b20\d\d\b/)?.[0]) || null;
  if (askedYear && !years.includes(askedYear)) {
    return { text: `Jeg har bare tall fra ${years[0]} til ${years.at(-1)}.` };
  }

  const askedIndicator = indicatorWords.find(([pattern]) => pattern.test(question))?.[1];
  const indicatorId = askedIndicator ?? view.indicatorId;
  const year = askedYear ?? view.year;
  const indicator = indicators.find((item) => item.indicator_id === indicatorId)!;
  const indicatorRows = filterByIndicator(allData, indicatorId);
  const rows = filterByYear(indicatorRows, year);
  const average = formatScore(weightedAverage(rows) ?? 0);
  const comparisons = compareAll(rows, indicator.score_direction);
  const topic = `${indicator.plain_title} i ${year}`;
  const unitNames = Object.keys(places);
  const hospitals = findHospitals(question, unitNames);
  const show = (selected: string[]): ViewState => ({
    indicatorId,
    year,
    selected,
  });

  if (hospitals.length === 1) {
    const [name] = hospitals;
    const row = rows.find((item) => item.unit_name === name);
    const history = indicatorRows
      .filter((item) => item.unit_name === name)
      .sort((a, b) => a.year - b.year);
    if (/utvikl|over tid|år for år|tidligere|før\b|trend/.test(question)) {
      const list = history.map((item) => `${item.year}: ${formatScore(item.score)}`).join(", ");
      return {
        text: `${getShortName(name)}, andelen som ${indicator.plain_result}. ${list}.`,
        view: show([name]),
      };
    }
    if (!row) return { text: `${getShortName(name)} har ikke tall for ${year}.` };
    const previous = history.findLast((item) => item.year < year);
    const change = previous ? ` Året før var det ${formatScore(previous.score)}.` : "";
    const others = askedIndicator
      ? []
      : indicators
          .filter((item) => item.indicator_id !== indicatorId)
          .flatMap((item) => {
            const otherRows = filterByYear(filterByIndicator(allData, item.indicator_id), year);
            const other = otherRows.find((candidate) => candidate.unit_name === name);
            if (!other) return [];
            const verdict = compareAll(otherRows, item.score_direction)[name];
            return [`- ${item.plain_title}: ${formatScore(other.score)} (${verdicts[verdict]})`];
          });
    return {
      text: [
        `${getShortName(name)}: ${formatScore(row.score)} ${indicator.plain_result} i ${year}. Snittet er ${average}. Det er ${verdicts[comparisons[name]]}. Tallet bygger på ${row.patients} pasienter.${change}`,
        others.length > 0 ? `Andre resultater i ${year}:\n${others.join("\n")}` : "",
        /hvorfor/.test(question) ? "Tallene sier ikke hvorfor." : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
      view: show([name]),
    };
  }

  if (hospitals.length > 1) {
    const found = rows
      .filter((row) => hospitals.includes(row.unit_name))
      .sort(byScore(indicator.score_direction))
      .map((row) => hospitalLine(row, comparisons[row.unit_name]));
    const missing = hospitals.filter((name) => !comparisons[name]);
    return {
      text: [
        `${topic}: andelen som ${indicator.plain_result}. Snittet er ${average}.`,
        found.join("\n"),
        missing.length > 0 ? `${joinNames(missing)} har ikke tall for ${year}.` : "",
        LIMITS_NOTE,
      ]
        .filter(Boolean)
        .join("\n\n"),
      view: show(hospitals),
    };
  }

  const wanted = /svak|dårlig|verst|høyest risiko/.test(question)
    ? "worse"
    : /best|bedre|flink/.test(question)
      ? "better"
      : null;
  if (wanted) {
    const names = Object.keys(comparisons).filter((name) => comparisons[name] === wanted);
    // Uten tema i spørsmålet svarer vi for alle tre, så svaret ikke bare gjelder det som vises nå.
    const shown = askedIndicator ? [indicator] : indicators;
    // Med alle tre temaene vises bare de tydeligste, så svaret ikke blir for langt på mobil.
    const maxLines = askedIndicator ? Infinity : 3;
    const counts: string[] = [];
    let cutTitle: string | null = null;
    const sections = shown.map((item) => {
      const itemRows = filterByYear(filterByIndicator(allData, item.indicator_id), year);
      const itemComparisons = compareAll(itemRows, item.score_direction);
      const matches = itemRows
        .filter((row) => itemComparisons[row.unit_name] === wanted)
        .sort(byScore(item.score_direction));
      // De svakeste eller beste først.
      if (wanted === "worse") matches.reverse();
      counts.push(`${item.plain_title.toLocaleLowerCase("nb")} ${matches.length}`);
      const heading = `${item.plain_title} (snitt ${formatScore(weightedAverage(itemRows) ?? 0)}):`;
      if (matches.length === 0) return `${heading}\n- Ingen er sikkert ${verdicts[wanted]}.`;
      const lines = matches.slice(0, maxLines).map((row) => hospitalLine(row));
      const rest = matches.length - lines.length;
      if (rest > 0) {
        lines.push(`- og ${rest} til`);
        cutTitle ??= item.plain_title.toLocaleLowerCase("nb");
      }
      return `${heading}\n${lines.join("\n")}`;
    });
    const summary = askedIndicator
      ? `${topic}: ${counts[0].split(" ").at(-1)} sykehus var ${verdicts[wanted]}.`
      : `Antall sykehus som var ${verdicts[wanted]} i ${year}: ${counts.join(", ")}.`;
    const hint = cutTitle
      ? `Spør om ett tema, for eksempel «${wanted === "worse" ? "svakere" : "bedre"} på ${cutTitle}», for å se hele lista.`
      : "";
    return {
      text: [summary, ...sections, LIMITS_NOTE, hint].filter(Boolean).join("\n\n"),
      view: show(names),
    };
  }

  if (askedIndicator || /snitt|landet|norge/.test(question)) {
    return {
      text: [
        `I snitt var det ${average} som ${indicator.plain_result} i ${year}.`,
        `Beste og svakeste resultat:\n${[
          rows.toSorted(byScore(indicator.score_direction))[0],
          rows.toSorted(byScore(indicator.score_direction)).at(-1),
        ]
          .filter((row): row is HospitalDataPoint => Boolean(row))
          .map((row) => hospitalLine(row, comparisons[row.unit_name]))
          .join("\n")}`,
      ].join("\n\n"),
      view: show([]),
    };
  }
  return {
    text: "Det fant jeg ikke ut av i tallene. Jeg kan svare om blødning, smerter og hvor mange som ble kvitt plagene, for hvert sykehus og hvert år fra 2022 til 2025. Prøv for eksempel:\n- Hvem er bedre enn snittet på smerter?\n- Hvordan går det med Bergen?\n- Sammenlign UNN og Ahus i 2024\n\nJeg kan også svare kort på hva mandler er, hvorfor de fjernes, og når det kan blø eller gjøre vondt etter operasjonen.",
  };
}

const NHI = "Les mer: nhi.no/sykdommer/barn/ore-nese-hals/mandler-fjerning-av";

/**
 * Korte, faste svar på vanlige spørsmål om mandler og operasjonen. Kilder: NHI.no og Tidsskriftet
 * for Den norske legeforening. Mønstrene er smale, så spørsmål om tallene går videre.
 */
const GENERAL_ANSWERS: { pattern: RegExp; text: string }[] = [
  {
    pattern:
      /hvor (kommer|er) tallene|hvor er dataene|hvem lager tallene|hva er (tonsilleregisteret|kilden)/,
    text: "Tallene kommer fra Tonsilleregisteret, det nasjonale kvalitetsregisteret for mandeloperasjoner, og er publisert av SKDE. De er samlet per helseforetak og viser ikke opplysninger om enkeltpasienter.\n\nIkke bruk tallene til å ta valg om behandling for enkeltpasienter.",
  },
  {
    pattern: /(hva|hvor) (er|sitter|gjør) (hals)?mandl|hva er tonsill|hva betyr tonsillektomi/,
    text: `Mandlene (tonsillene) er to klumper av lymfevev, én på hver side bak i halsen. De er en del av kroppens immunforsvar. Når de fjernes ved en operasjon, kalles det tonsillektomi.\n\n${NHI}`,
  },
  {
    pattern:
      /hvorfor (fjerne|fjernes|fjerner|operere|opereres|opererer|tar man ut)|når (fjerner|bør|må) (man|de|en)|hvem (får|trenger) (fjernet|operasjon)/,
    text: `Mandlene fjernes vanligvis av én av tre grunner:\n- store mandler som gir svelgvansker, snorking eller pustestopp om natten\n- hyppige halsbetennelser som må behandles med antibiotika\n- langvarig (kronisk) betennelse i mandlene\n\nOm lag 8 200 slike operasjoner ble gjort i Norge i 2024. Det er legen som vurderer om operasjon er riktig.\n\n${NHI}`,
  },

  {
    pattern:
      /(når|hvor lenge|hvor lang tid).*(blø|blødning)|(blø|blødning).*(etter operasjonen|hvor lenge)/,
    text: `Blødning er den vanligste alvorlige komplikasjonen etter fjerning av mandler. Den kommer oftest de første timene etter operasjonen, men kan komme opptil to uker senere, særlig fem til åtte dager etter.\n\nEn blødning etter operasjonen skal alltid tas på alvor. Ring sykehuset med en gang, og ring 113 hvis det blør mye.\n\n«Blødning» i tallene her viser hvor mange som måtte legges inn igjen på grunn av blødning.\n\n${NHI}`,
  },
  {
    pattern:
      /(hvor lenge|hvor lang tid|når).*(vondt|smert)|(vondt|smert).*(hvor lenge|etter operasjonen)/,
    text: `Det er vanlig med ubehag og smerter i halsen den første uken etter operasjonen, og ofte i en til to uker.\n\n«Smerter» i tallene her viser hvor mange som tok kontakt med helsevesenet på grunn av smerter.\n\n${NHI}`,
  },
];

function generalAnswer(question: string): string | null {
  const texts = GENERAL_ANSWERS.filter(({ pattern }) => pattern.test(question)).map(({ text }) =>
    text.replace(`\n\n${NHI}`, ""),
  );
  if (texts.length === 0) return null;
  const usesNhi = texts.some((text) => !text.startsWith("Tallene kommer fra"));
  return [...texts, ...(usesNhi ? [NHI] : [])].join("\n\n");
}
