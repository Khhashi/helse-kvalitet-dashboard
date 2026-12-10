<img src="docs/media/logo.svg" width="72" alt="Logoen til Helsekvalitet: tre stolper i ulike blåfarger" />

# Helsekvalitet

[![CI](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml)
[![Lisens: MIT](https://img.shields.io/badge/Lisens-MIT-003087)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33)

Viser hvordan det går med pasienter etter mandeloperasjon, med tall fra Tonsilleregisteret. Se alle sykehus i en tabell og på et kart, og sammenlign dem. Bygget med Next.js, React og TypeScript.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[Sikkerhet](SECURITY.md)** | **[Bidrag](CONTRIBUTING.md)**

## Grensesnitt

<table>
  <tr>
    <td width="50%"><img src="docs/media/forside.png" alt="Forsiden med tabell over alle sykehus og kart over Norge" /><br />Alle sykehus</td>
    <td width="50%"><img src="docs/media/sammenlign.png" alt="Tre sykehus sammenlignet i tabellen og markert på kartet" /><br />Sammenlign</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/detaljside.png" alt="Detaljside for UNN med stolper for hvert år" /><br />År for år</td>
    <td width="50%"><img src="docs/media/spor-ki.png" alt="Samtalen Spør KI med forslag til spørsmål" /><br />Spør KI</td>
  </tr>
</table>

### På mobil

<p align="center">
  <img src="docs/media/mobil-omvisning.gif" width="280" alt="Helsekvalitet på mobil: velger sykehus på kartet og sammenligner dem i tabellen" />
</p>

## Oppgaven

Prosjektet er en kandidatoppgave fra SKDE: en liten webapplikasjon i Next.js som viser sykehus og kvalitetsindikatorer fra et JSON-datasett.

| Krav | Løsning |
|---|---|
| Vise alle helseforetak med navn, score, pasienter og år | Tabellen på forsiden |
| Søke på sykehusnavn | Søkefeltet finner korte og fulle navn, og byen sykehuset ligger i |
| Sortere på kvalitetsscore | Trykk på «Resultat» i tabellen. Beste resultat står først |
| Filtrere på år | Valget «År» styrer både tabellen og kartet |
| Detaljside på `/hospital/[id]` | Alle år og indikatorer, med usikkerhet og antall pasienter |
| Responsivt design | Testet fra 320 piksler og oppover |

## Funksjoner

**Forsiden**
- Se på kartet hvem som er bedre eller svakere enn snittet
- Se hvilken by hvert sykehus ligger i, både på kartet og i tabellen
- La kartet gli til sykehuset man peker på i tabellen eller søker opp
- Trykke på flere sykehus på kartet for å sammenligne dem i tabellen
- Spørre KI om sykehusene, tallene eller noe helt annet. Kartet viser sykehusene det spørres om
- Søke, filtrere på år og sortere på resultat
- Dele visningen med en lenke

**Per sykehus**
- Se utviklingen år for år mot snittet
- Se usikkerhet og antall pasienter

«Bedre» og «svakere» vises bare når forskjellen fra snittet trolig ikke er tilfeldig. Tallene gjelder hele helseforetaket, som kan ha flere sykehus.

## Teknologi

Next.js 16, React 19, TypeScript · Tailwind CSS · Vitest, Playwright, axe · Claude gjennom Vercel AI Gateway · GitHub Actions, CodeQL, Dependabot · Vercel

## Kjør lokalt

Krever Node.js 22.

```bash
npm ci
npm run dev
```

Åpne `http://localhost:3000`.

KI-en går gjennom [Vercel AI Gateway](https://vercel.com/docs/ai-gateway). På Vercel trengs ingen nøkkel, men kontoen må ha tilgang til modellen. Lokalt kopierer du `.env.example` til `.env.local` og fyller inn en nøkkel. Uten KI svarer siden fra tallene.

### Tester

```bash
npm test                              # enhets- og komponenttester
npm run lint

npx playwright install chromium       # bare første gang
npm run build && npm run e2e          # nettlesertester
```

GitHub Actions kjører alt på hver pull request. Vercel lager en forhåndsvisning av hver pull request og publiserer `main` automatisk.

## Designvalg

- **Statiske sider** – Dataene endres sjelden, så sidene bygges på forhånd og lastes raskt. Bare KI-spørsmål går til en serverfunksjon
- **KI med fasit** – Språkmodellen får alle tallene med seg i hvert spørsmål. Faste regler styrer kartet, svarer om akutt blødning og tar over hvis modellen ikke svarer
- **Server Components først** – Bare det brukeren kan trykke på, kjører i nettleseren. Detaljsiden er ren HTML
- **Logikk utenfor React** – Filtrering, sortering og statistikk er rene funksjoner i `src/lib`, så de er enkle å teste
- **Ett valg, to visninger** – Kartet gir oversikten på noen sekunder, og tabellen gir tallene. Begge styres av de samme valgene
- **Forsiktig med konklusjoner** – Et sykehus med 39 pasienter svinger mer enn et med 500. Derfor brukes 95 %-intervall før noe kalles bedre eller svakere
- **Form og farge** – Merkene har ulik form, så de kan leses uten fargesyn

## Bruk av KI i utviklingen

Claude er brukt til design, kode, tester, dokumentasjon og kodegjennomgang. Endringene er delt i små pull requests, og hver av dem må gjennom automatiske tester.

## Videre forbedringer

- Hente nye tall automatisk fra SKDE i stedet for en JSON-fil
- Ta vare på søk og sortering i lenken
- Vise utviklingen over tid for flere sykehus samtidig
- Støtte flere registre enn Tonsilleregisteret
- Teste siden med ledere og pasienter

## Sikkerhet og arkitektur

- **Lagrer ikke persondata** – Siden har ingen innlogging, database eller informasjonskapsler. KI-spørsmål sendes til Anthropic gjennom Vercel, og brukeren blir bedt om å ikke skrive helseopplysninger
- **Ingen fast nøkkel** – Siden bruker et kortlivet bevis fra Vercel, som bare finnes på serveren. Ruten har grenser for lengde og antall spørsmål
- **Content-Security-Policy** – Nettleseren laster bare innhold fra eget domene
- **Validering** – Data sjekkes når siden bygges, og valg fra lenken må være kjente verdier
- **Automatiske sjekker** – CodeQL leter etter sårbarheter i koden, og sårbare pakker stopper i CI
- **Låste actions** – GitHub Actions er låst til eksakte commits

Les mer i [sikkerhetspolicyen](SECURITY.md).

Se [arkitekturdokumentet](docs/ARCHITECTURE.md) for diagrammer, beregninger og designbeslutninger.

## Ressurser

- **[Arkitektur](docs/ARCHITECTURE.md)** – Oppbygning, dataflyt og valg
- **[Bidragsguide](CONTRIBUTING.md)** – Hvordan bidra til prosjektet
- **[Sikkerhetspolicy](SECURITY.md)** – Rapporter sårbarheter
- **[Endringslogg](CHANGELOG.md)** – Hva som er nytt
- **[Regler for oppførsel](CODE_OF_CONDUCT.md)** – Hvordan vi behandler hverandre
- **[Lisens](LICENSE)** – MIT for koden. Dataene tilhører kilden

Kart: [Natural Earth](https://www.naturalearthdata.com/)

Data: Tonsilleregisteret, publisert av [SKDE](https://www.skde.no/). Laget som en kandidatoppgave. Siden er ikke utgitt av SKDE eller Helse Nord. Tallene skal ikke brukes til beslutninger om enkeltpasienter.
