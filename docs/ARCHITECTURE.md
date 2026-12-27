# Hvordan Helsekvalitet er bygget

Dette dokumentet viser hvordan tallene går fra datafilene til sidene i appen. Det forklarer også beregninger, tester, sikkerhet og valg som er gjort.

## 1. Hva appen skal løse

Dashboardet viser kvalitetsdata fra Tonsilleregisteret. Siden starter med Helse Nord, kan utvides til hele landet og viser utviklingen over flere år.

**Mål**
- Gjøre tallene lette å sammenligne og tolke riktig, blant annet ved å vise antall pasienter.
- Rask lasting uten egen server eller database.
- Filtreringslogikken skal kunne testes uten nettleser.
- Systemet skal kunne driftes gratis.

**Utenfor omfang**
- Innlogging og brukerdata.
- Automatisk henting av nye tall fra registeret.

## 2. Dette skal appen kunne gjøre

| Type | Krav |
|---|---|
| Funksjonelt | Velg ett tema og ett år, med siste år som standard |
| Funksjonelt | Vis samlet resultat for Helse Nord og snittet for alle helseforetak |
| Funksjonelt | Vis sykehusforetakene i Helse Nord, og hele landet ved behov |
| Funksjonelt | Merk bare forskjeller som trolig ikke er tilfeldige |
| Funksjonelt | Del en visning med en lenke |
| Funksjonelt | Vis en melding når valget ikke har tall |
| Funksjonelt | Detaljside per helseforetak med utvikling, usikkerhet og antall pasienter |
| Teknisk krav | Alle sider bygges på forhånd (statisk) |
| Teknisk krav | Typesikre data med TypeScript |
| Teknisk krav | Forståelig uten kunnskap om statistikk |
| Teknisk krav | CI kjører lint, typesjekk, tester, bygg og sårbarhetssjekk på hver pull request |
| Teknisk krav | Ingen ressurser fra andre domener |

## 3. Appen og datakilden

```mermaid
flowchart LR
    Bruker([Bruker]) -->|nettleser| Vercel[Vercel CDN<br/>statiske sider]
    GitHub[GitHub] -->|push til main| Vercel
    GitHub -->|PR og main| CI[GitHub Actions<br/>lint, tsc, test, build,<br/>Playwright, npm audit, CodeQL]
```

Det finnes ingen server som kjører ved hver forespørsel. Vercel bygger appen når `main` endres og leverer ferdige HTML-sider fra CDN.

## 4. Delene i appen

```mermaid
flowchart TB
    subgraph Data[src/data]
        JSON[data.json<br/>metadata.json]
    end
    subgraph Lib[src/lib]
        DataTs[data.ts<br/>tilgang til data]
        Filters[filters.ts<br/>filter og sortering]
        Stats[stats.ts<br/>snitt og usikkerhet]
        View[viewState.ts<br/>visning til og fra URL]
        Format[format.ts<br/>norsk tallformat]
    end
    subgraph App[src/app – Server Components]
        Home[page.tsx<br/>forside]
        Page[hospital/id/page.tsx<br/>detaljside]
    end
    subgraph Components[src/components]
        Overview[HospitalOverview<br/>klient]
        List[ResultList<br/>navn, tall og stolpe]
        Detail[HospitalDetail<br/>server]
        Bars[YearBars<br/>stolper og verdipanel]
    end

    JSON --> DataTs
    DataTs --> Home
    DataTs --> Page
    Home --> Overview
    Page --> Detail
    Overview --> List
    Detail --> Bars
    Overview --> Filters
    Overview --> View
    List --> Stats
    Detail --> Stats
    List --> Format
    Bars --> Format
```

| Del | Ansvar |
|---|---|
| **data/** | Rådata som JSON: datapunkter og beskrivelse av indikatorene |
| **lib/data.ts** | Eneste sted som leser JSON-filene. Gir typede funksjoner som `getAllData`, `getIndicators`, `getAvailableYears` og `getHospitalNames` |
| **lib/filters.ts** | Rene funksjoner for filtrering og sortering. Ingen React, så de er enkle å teste |
| **lib/stats.ts** | Vektet snitt, 95 %-intervall og sammenligning med snittet |
| **lib/viewState.ts** | Oversetter mellom visningen og URL-en, og avviser ukjente verdier |
| **lib/format.ts** | Norsk tallformat |
| **lib/hospitals.ts** | Sykehusenes navn og hvilke som hører til Helse Nord |
| **app/** | Sider og ruter. Oversikten forhåndsbygges; detaljsiden rendres med URL-valgene |
| **components/** | Oversikten og detaljsidene bruker klientinteraksjon for filtre, sammenligning og verktøytips. Dataene leveres fra sidene og API-et gjør ikke nettverkskall for grafene |
| **types/** | Felles datatyper |

## 5. Slik går data gjennom appen

**Ved bygging**
1. `lib/data.ts` importerer JSON-filene.
2. `generateStaticParams` lister alle gyldige helseforetak for detaljruten.
3. Next.js forhåndsbygger oversikten. Detaljsiden rendres med valgt sykehus og sammenligning fra URL-en.

**I nettleseren**
1. Brukeren velger tema, år eller hele landet.
2. Valget skrives til URL-en, og `HospitalOverview` leser visningen derfra.
3. Funksjonene i `lib/filters.ts` og `lib/stats.ts` filtrerer, sorterer og regner ut snitt.
4. Listen oppdateres umiddelbart uten nye kall til en server.
5. På detaljsiden skrives valgt sammenligningssykehus til `?compare=...`; stolpediagrammene viser begge foretakene og landssnittet per år, prosentverdiene står over stolpene, og et fast panel viser verdiene for valgt år.

`dynamicParams = false` gjør at ukjente helseforetak i URL-en gir 404 i stedet for en tom side.

## 6. Data som brukes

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

Metadataene angir også `score_direction`: lavere score er ønskelig for reinnleggelse og kontakt på grunn av smerter, mens høyere score er ønskelig for symptomfrihet. Listen viser alltid det beste resultatet øverst.

## 7. Hvorfor appen er bygget slik

**ADR-1: Åpne registerdata i JSON, uten egen database**
- *Valg:* Registerdata og metadata ligger som JSON-filer i prosjektet. Sidene rendres fra de dataene.
- *Alternativ:* API og database.
- *Hvorfor:* Dataene er offentlige og endres sjelden. En database ville gitt mer drift uten å hjelpe brukeren.

**ADR-2: Rene funksjoner for filtrering**
- *Valg:* All filtrering og sortering ligger i `lib/filters.ts`, utenfor komponentene.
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
- *Hvorfor:* Plattformen støtter Next.js, forhåndsbygging av oversikten og server-rendering av detaljsider.

**ADR-6: Usikkerhet avgjør merkingen**
- *Valg:* «Bedre» og «svakere» brukes bare når hele Wilson-intervallet (95 %) ligger på én side av snittet.
- *Alternativ:* Ren rangering etter resultat.
- *Hvorfor:* En rangering får små helseforetak til å havne øverst eller nederst ved tilfeldigheter. Det er ikke korrigert for at mange sammenlignes samtidig, så enkelte kan fortsatt skille seg ut tilfeldig. Siden sier fra om dette.

**ADR-7: Visning og sammenligning kan deles med lenker**
- *Valg:* Oversiktens filtre ligger i URL-en. Detaljsiden lagrer valgt sammenligningssykehus i `?compare=...` og beholder oversiktens `returnTo`-lenke.
- *Alternativ:* Lagre valgene bare i komponenttilstand.
- *Hvorfor:* Brukeren kan oppdatere eller dele detaljsiden uten at sammenligningsvalget forsvinner.

**ADR-8: Stolpediagrammer uten et stort grafbibliotek**
- *Valg:* SVG tegner grupperte stolper for valgt sykehus, sammenligningssykehuset og landssnittet. Prosentverdiene står over stolpene, og et fast panel under grafen viser alle verdier for valgt år.
- *Alternativ:* Linjediagram eller punkter med usikkerhetsintervall.
- *Hvorfor:* Separate stolper gjør det enkelt å sammenligne sykehusene og landssnittet for hvert år. Tall over stolpene gir en rask prosentavlesning, mens det faste verdipanelet viser eksakte verdier uten å dekke grafen.

**ADR-9: Content Security Policy uten nonce**
- *Valg:* Bare eget domene er tillatt, men med `'unsafe-inline'` for skript og stil.
- *Alternativ:* Nonce per forespørsel.
- *Hvorfor:* Nonce krever dynamisk rendering for alle sider. Siden har ingen innlogging eller brukerdata, så en enkel policy gir færre driftskrav.

## 8. Tester, automatiske sjekker og sikkerhet

- **Enhetstester:** Vitest tester filtrering, sortering, datavalidering, snitt, usikkerhet, tallformat og visningen i URL-en.
- **Komponenttester:** Vitest tester rekkefølgen, merkingen, tomtilstand og detaljsider der noen år mangler tall.
- **Nettlesertester:** Playwright tester produksjonsbygget på mobil og stor skjerm, med tilgjengelighet (axe), lenker, 404 og sikkerhetsheadere.
- **CI:** GitHub Actions kjører `npm audit` for produksjonspakker, lint, `tsc --noEmit`, tester, produksjonsbygg og nettlesertester på hver pull request og på `main`.
- **CD:** Vercel lager en forhåndsvisning av hver pull request og publiserer `main` automatisk.
- **Sikkerhet:** Gitleaks leter etter nøkler i git-historikken. CodeQL skanner TypeScript og workflows. Dependabot oppdaterer npm-pakker og Actions ukentlig. Actions er låst til eksakte commits, så en flyttet tagg ikke kan endre det som kjører. Workflowene har bare lesetilgang, bortsett fra at CodeQL kan laste opp funn.

## 9. Dette mangler eller kan bli bedre

- **Manuell dataoppdatering:** Nye tall krever at JSON-filene oppdateres og appen bygges på nytt.
- **Navn i URL:** Detaljsidene bruker helseforetakets navn som ID. En kort, fast ID ville gitt penere og mer stabile lenker.
- **Én kilde:** Dashboardet viser bare Tonsilleregisteret. Strukturen i `lib/data.ts` gjør det mulig å legge til flere registre.
