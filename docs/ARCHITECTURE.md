# Helse-kvalitet-dashboard – Arkitektur

Dette dokumentet beskriver hvordan dashboardet er bygget, og hvorfor. Det er ment for utviklere som vil forstå systemet før de leser koden.

## 1. Kontekst og mål

Dashboardet viser kvalitetsdata fra Tonsilleregisteret. Man ser alle sykehus i en tabell og på et kart, kan sammenligne dem og stille spørsmål til en KI.

**Mål**
- Gjøre tallene lette å sammenligne og tolke riktig, blant annet ved å vise antall pasienter.
- Rask lasting uten database. Bare KI-spørsmål går til en serverfunksjon.
- Filtreringslogikken skal kunne testes uten nettleser.
- Systemet skal kunne driftes gratis.

**Utenfor omfang**
- Innlogging og brukerdata.
- Automatisk henting av nye tall fra registeret.

## 2. Krav

| Type | Krav |
|---|---|
| Funksjonelt | Vis alle helseforetak med navn, resultat, antall pasienter og år |
| Funksjonelt | Søk på sykehus eller by, filtrer på år og sorter på resultat |
| Funksjonelt | Vis på kartet hvem som er bedre eller svakere enn snittet |
| Funksjonelt | Sammenlign sykehus ved å trykke på kartet |
| Funksjonelt | Merk bare forskjeller som trolig ikke er tilfeldige |
| Funksjonelt | Svar på spørsmål, med riktige tall fra datasettet |
| Funksjonelt | Del en visning med en lenke |
| Funksjonelt | Detaljside per helseforetak med utvikling, usikkerhet og antall pasienter |
| Ikke-funksjonelt | Alle sider bygges på forhånd (statisk) |
| Ikke-funksjonelt | Siden virker også når KI-en er nede |
| Ikke-funksjonelt | Typesikre data med TypeScript |
| Ikke-funksjonelt | Forståelig uten kunnskap om statistikk |
| Ikke-funksjonelt | CI kjører lint, typesjekk, tester, bygg og sårbarhetssjekk på hver pull request |
| Ikke-funksjonelt | Ingen ressurser fra andre domener |

## 3. Systemkontekst

```mermaid
flowchart LR
    Bruker([Bruker]) -->|nettleser| Vercel[Vercel CDN<br/>statiske sider]
    Vercel -->|KI-spørsmål| Rute["/api/chat"<br/>serverfunksjon]
    Rute --> Gateway[Vercel AI Gateway] --> Claude[Claude fra Anthropic]
    GitHub[GitHub] -->|push til main| Vercel
    GitHub -->|PR og main| CI[GitHub Actions<br/>lint, tsc, test, build,<br/>Playwright, npm audit, CodeQL]
```

Vercel bygger appen når `main` endres og leverer ferdige HTML-sider fra CDN. Den eneste koden som kjører på en server, er `/api/chat`.

## 4. Komponenter og lag

```mermaid
flowchart TB
    subgraph Data[src/data]
        JSON[data.json<br/>metadata.json<br/>norway.json]
    end
    subgraph Lib[src/lib]
        DataTs[data.ts<br/>tilgang til data]
        Filters[filters.ts<br/>filtrering]
        Stats[stats.ts<br/>snitt og usikkerhet]
        View[viewState.ts<br/>visning til og fra URL]
        Places[places.ts<br/>kartpunkter og regioner]
        Format[format.ts<br/>norsk tallformat]
    end
    subgraph App[src/app – server]
        Home[page.tsx<br/>forside]
        Page[hospital/id/page.tsx<br/>detaljside]
        Chat[api/chat/route.ts<br/>KI-rute]
    end
    subgraph Components[src/components]
        Overview[HospitalOverview<br/>klient]
        Table[HospitalTable<br/>tabell]
        Map[NorwayMap<br/>kart]
        Assistant[Assistant<br/>samtale]
        Detail[HospitalDetail<br/>server]
        Bars[YearBars<br/>stolper per år]
    end

    JSON --> DataTs
    DataTs --> Home
    DataTs --> Page
    DataTs --> Chat
    Home --> Overview
    Page --> Detail
    Overview --> Table
    Overview --> Map
    Overview --> Assistant
    Overview --> View
    Overview --> Filters
    Overview --> Stats
    Assistant --> Chat
    Map --> Places
    Detail --> Stats
    Detail --> Bars
    Table --> Format
```

| Del | Ansvar |
|---|---|
| **data/** | Rådata som JSON: datapunkter, beskrivelse av indikatorene og omrisset av Norge |
| **lib/data.ts** | Eneste sted som leser resultatene. Gir typede funksjoner som `getAllData`, `getIndicators`, `getAvailableYears` og `getHospitalNames` |
| **lib/filters.ts** | Rene funksjoner for søk, filtrering og sortering. Ingen React, så de er enkle å teste |
| **lib/stats.ts** | Vektet snitt, 95 %-intervall og sammenligning med snittet |
| **lib/viewState.ts** | Oversetter mellom visningen og URL-en, og avviser ukjente verdier |
| **lib/format.ts** | Norsk tallformat |
| **lib/hospitals.ts** | Sykehusenes navn |
| **lib/places.ts** | Byen til hvert helseforetak, plassering i kartet og utsnittet når kartet zoomer |
| **lib/assistant.ts** | Faste regler som finner sykehus, år og tema i et spørsmål. Styrer kartet og er reserven for KI-en |
| **lib/chat.ts** | Instruksen til KI-en med alle tallene, og kontroll av samtalen |
| **lib/rateLimit.ts** | Grense for antall spørsmål |
| **app/** | Sider og ruter. Kjører ved bygging og lager ferdig HTML |
| **components/** | Forsiden er interaktiv og kjører i nettleseren. Detaljsiden er ren HTML uten egen JavaScript |
| **types/** | Felles datatyper |

## 5. Dataflyt

**Ved bygging**
1. `lib/data.ts` importerer JSON-filene.
2. `generateStaticParams` lager én detaljside per helseforetak.
3. Next.js skriver ut ferdig HTML for forsiden og alle detaljsidene.

**I nettleseren**
1. Brukeren velger resultat og år, søker eller trykker på kartet.
2. Valget skrives til URL-en, og `HospitalOverview` leser visningen derfra.
3. Funksjonene i `lib/filters.ts` og `lib/stats.ts` filtrerer og regner ut snitt.
4. Tabellen og kartet oppdateres umiddelbart uten nye kall til en server.

**Når noen stiller et spørsmål**
1. `lib/assistant.ts` finner sykehus, år og tema. Tabellen og kartet viser dem med en gang.
2. Spørsmål om egen blødning får et fast svar om å ringe sykehuset eller 113, og sendes ikke videre.
3. Andre spørsmål går til `/api/chat`, som legger ved alle tallene og spør Claude.
4. Svarer ikke Claude, vises svaret fra de faste reglene.

`dynamicParams = false` gjør at ukjente helseforetak i URL-en gir 404 i stedet for en tom side.

## 6. Datamodell

```mermaid
erDiagram
    INDICATOR_META ||--o{ HOSPITAL_DATA_POINT : beskriver
    INDICATOR_META {
        string indicator_id
        string score_direction
        string title
        string description
        string plain_title
        string plain_result
        string plain_description
    }
    HOSPITAL_DATA_POINT {
        number id
        string indicator_name
        string unit_name
        number year
        number patients
        number score
    }
```

Hvert datapunkt er ett resultat for ett helseforetak, én indikator og ett år. `indicator_name` peker på `indicator_id` i metadataene. `patients` brukes til å regne ut usikkerheten, fordi et resultat basert på få pasienter er mindre sikkert. `title` og `description` er registerets egne tekster, mens `plain_title`, `plain_result` og `plain_description` er klarspråk skrevet for dashboardet.

Metadataene angir også `score_direction`: lavere score er ønskelig for reinnleggelse og kontakt på grunn av smerter, mens høyere score er ønskelig for symptomfrihet. Det avgjør om en forskjell merkes som bedre eller svakere.

## 7. Designbeslutninger

**ADR-1: Statisk side i stedet for server og database**
- *Valg:* Alle sider bygges på forhånd fra JSON.
- *Alternativ:* API og database.
- *Hvorfor:* Dataene endres sjelden. Statiske sider er raske, billige og har færre ting som kan gå galt.

**ADR-2: Rene funksjoner for filtrering**
- *Valg:* All filtrering ligger i `lib/filters.ts`, utenfor komponentene.
- *Alternativ:* Logikk direkte i React-komponentene.
- *Hvorfor:* Funksjonene kan testes isolert, og komponentene blir enklere å lese.

**ADR-3: Server Components som standard**
- *Valg:* Bare de interaktive delene er Client Components.
- *Alternativ:* Hele appen på klienten.
- *Hvorfor:* Mindre JavaScript sendes til nettleseren, og sidene vises raskere.

**ADR-4: Én datatilgang (`lib/data.ts`)**
- *Valg:* Sidene leser aldri JSON direkte.
- *Alternativ:* Importere JSON der den trengs.
- *Hvorfor:* Hvis dataene senere skal hentes fra et API, må bare én fil endres.

**ADR-5: Vercel for drift**
- *Valg:* Vercel bygger og publiserer automatisk fra `main`.
- *Alternativ:* Egen server eller annen plattform.
- *Hvorfor:* Laget for Next.js, gratis for slike prosjekter, og uten kaldstart for statiske sider.

**ADR-6: Usikkerhet avgjør merkingen**
- *Valg:* «Bedre» og «svakere» brukes bare når hele Wilson-intervallet (95 %) ligger på én side av snittet.
- *Alternativ:* Ren rangering etter resultat.
- *Hvorfor:* En rangering får små helseforetak til å havne øverst eller nederst ved tilfeldigheter. Det er ikke korrigert for at mange sammenlignes samtidig, så enkelte kan fortsatt skille seg ut tilfeldig.

**ADR-7: Visningen ligger i URL-en**
- *Valg:* `useSyncExternalStore` leser `location.search`, med tom verdi på serveren.
- *Alternativ:* `useState`, eller `useSearchParams` fra Next.js.
- *Hvorfor:* Lenker kan deles, og forsiden kan fortsatt bygges som ferdig HTML.

**ADR-8: Stolper som starter på 0**
- *Valg:* Enkle stolper i HTML og CSS, uten grafbibliotek.
- *Alternativ:* Linjegraf eller punkter med usikkerhetsintervall.
- *Hvorfor:* Stolper er lettere å lese for folk flest. Når de starter på 0, ser ikke små forskjeller store ut. Siden sender også mindre JavaScript.

**ADR-9: Content Security Policy uten nonce**
- *Valg:* Bare eget domene er tillatt, men med `'unsafe-inline'` for skript og stil.
- *Alternativ:* Nonce per forespørsel.
- *Hvorfor:* Nonce krever at sidene lages på serveren ved hvert besøk. Siden har ingen innlogging eller brukerdata, så statiske sider er viktigere.

**ADR-10: Kartet er en snarvei**
- *Valg:* Omrisset av Norge ligger i prosjektet, og et trykk velger nærmeste punkt. Tabellen har de samme tallene for tastatur og skjermleser.
- *Alternativ:* En karttjeneste.
- *Hvorfor:* Ingen data sendes til andre, og punktene kan ligge tett uten å bli vanskelige å treffe. Omrisset er laget fra [Natural Earth](https://www.naturalearthdata.com/), som er fritt tilgjengelig.

**ADR-11: KI med fasit og fast reserve**
- *Valg:* Claude får hele datasettet i hvert spørsmål. Faste regler styrer kartet, svarer om akutt blødning og tar over når modellen ikke svarer.
- *Alternativ:* Bare faste regler, eller en modell uten tallene.
- *Hvorfor:* Folk kan spørre fritt, og modellen slipper å gjette tall. Den kan likevel ta feil, og det står i samtalen. Datasettet er lite, så det koster lite å sende med.

**ADR-12: Vercel AI Gateway uten fast nøkkel**
- *Valg:* Ruten bruker det kortlivede OIDC-beviset Vercel gir hver forespørsel.
- *Alternativ:* En API-nøkkel fra Anthropic som miljøvariabel.
- *Hvorfor:* En nøkkel som ikke finnes, kan ikke lekke. Ulempen er at prosjektet blir tettere knyttet til Vercel.

## 8. Testing, CI og sikkerhet

- **Enhetstester:** Vitest tester søk, sortering, kartpunkter, KI-ruten, de faste svarene, datavalidering, snitt, usikkerhet, tallformat og visningen i URL-en.
- **Komponenttester:** Vitest tester at alle sykehus ligger i den ferdige HTML-en, og detaljsider der noen år mangler.
- **Nettlesertester:** Playwright tester produksjonsbygget på mobil og stor skjerm, med søk, sortering, kart, samtale, tilgjengelighet (axe), lenker, 404 og sikkerhetsheadere.
- **CI:** GitHub Actions kjører `npm audit` for produksjonspakker, lint, `tsc --noEmit`, tester, produksjonsbygg og nettlesertester på hver pull request og på `main`.
- **CD:** Vercel lager en forhåndsvisning av hver pull request og publiserer `main` automatisk.
- **Sikkerhet:** CodeQL skanner TypeScript og workflows. Dependabot oppdaterer npm-pakker og Actions ukentlig. Actions er låst til eksakte commits, så en flyttet tagg ikke kan endre det som kjører. Workflowene har bare lesetilgang, bortsett fra at CodeQL kan laste opp funn.

## 9. Begrensninger og videre arbeid

- **Manuell dataoppdatering:** Nye tall krever at JSON-filene oppdateres og appen bygges på nytt.
- **Navn i URL:** Detaljsidene bruker helseforetakets navn som ID. En kort, fast ID ville gitt penere og mer stabile lenker.
- **Grensen for KI-spørsmål:** Den teller per serverinstans. Et budsjett i Vercel må stoppe større misbruk.
- **KI-svar testes ikke automatisk:** Testene bruker en etterligning av modellen.
- **Én kilde:** Dashboardet viser bare Tonsilleregisteret. Strukturen i `lib/data.ts` gjør det mulig å legge til flere registre.
