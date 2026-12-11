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

Et dashboard for kvalitetsdata fra Tonsilleregisteret. Sammenlign helseforetak i hele landet i en søkbar tabell og på et interaktivt kart, og åpne en egen side for utviklingen ved hvert helseforetak. Bygget med Next.js, React og TypeScript.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[Sikkerhet](SECURITY.md)** | **[Bidrag](CONTRIBUTING.md)**

## Grensesnitt

Forhåndsvisningene viser oversikten og sammenligningen på detaljsiden, på stor skjerm og mobil. I dashboardet kan du holde pekeren over eller sette fokus på et år for å se tallene. Bildene er illustrasjoner; [åpne live-demoen](https://helse-kvalitet-dashboard.vercel.app) for å bruke dashboardet.

<table>
  <tr>
    <td width="50%"><img src="docs/media/oversikt-desktop.svg" width="100%" alt="Forhåndsvisning av dashboardet på stor skjerm med resultattabell og Norge-kart" /><br />Oversikt på stor skjerm</td>
    <td width="50%"><img src="docs/media/sporki.svg" width="100%" alt="Forhåndsvisning av Spør KI-panelet med forslag til spørsmål" /><br />Spør KI om tallene</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/media/detaljside-sammenligning-desktop.svg" width="100%" alt="Tre ryddige årsgrafer som sammenligner Helgelandssykehuset med Møre og Romsdal og landssnittet" /><br />Sammenlign sykehus på detaljsiden</td>
  </tr>
</table>

### På mobil

GIF-en viser mobiloversikten og resultatlisten. Bruk live-demoen for å prøve sammenligningen og detaljsidene selv.

<p align="center">
  <img src="docs/media/mobil-omvisning.gif" width="280" alt="Animert illustrasjon av mobiloversikten som ruller ned til resultatlisten" />
</p>

<p align="center">
  <img src="docs/media/oversikt-mobil.svg" width="280" alt="Forhåndsvisning av dashboardet på mobil med kart, tabell og Spør KI-knapp" />
</p>

### Sammenligning på mobil

<p align="center">
  <img src="docs/media/detaljside-sammenligning-mobil.svg" width="360" alt="Mobilvisning med ryddige årsgrafer for sykehuset, valgt sammenligningssykehus og landssnitt" />
</p>

## Funksjoner

**Sammenlign helseforetak**
- Se resultater for blødning, smerter og symptomfrihet
- Søk etter helseforetak eller sted, velg år og sorter resultatene
- Bruk avkrysningsboksen i tabellen eller kartmarkøren for å sammenligne et helseforetak
- Trykk på sykehusnavnet for å åpne detaljsiden med årsgrafer
- Del en valgt visning med en lenke
- Se snittet for alle helseforetak som sammenligningsgrunnlag

**Detaljer**
- Se utviklingen år for år for hvert helseforetak
- Velg et annet helseforetak på detaljsiden og sammenlign begge med landssnittet
- Hold pekeren over grafen for å se verdier for et bestemt år
- Se usikkerhet og antall pasienter bak resultatene
- Forskjeller fra snittet markeres bare når resultatet gir grunnlag for det

**Spør KI**
- Still spørsmål om tallene direkte fra dashboardet
- KI-kall går gjennom en sikret serverrute og Vercel AI Gateway
- Faste svar fra datasettet brukes som reserve for spørsmålene de dekker

## Teknologi

Next.js 16, React 19, TypeScript · Tailwind CSS · Vitest, Playwright, axe · GitHub Actions, CodeQL, Dependabot · Vercel · Anthropic SDK

## Kjør lokalt

Krever Node.js 22.

```bash
npm ci
npm run dev
```

Åpne `http://localhost:3000`.

### Tester

```bash
npm test                              # enhets- og komponenttester
npm run lint

npx playwright install chromium       # bare første gang
npm run build && npm run e2e          # nettlesertester
```

GitHub Actions kjører sjekkene på pull requests. Vercel lager en forhåndsvisning for hver pull request og publiserer `main` automatisk.

## Sikkerhet og arkitektur

- **Ingen persondata i datasettet** – Dashboardet viser samlede tall per helseforetak
- **Sikret KI-rute** – KI-kall går via serveren og Vercel AI Gateway, ikke fra nettleseren
- **Content-Security-Policy** – Nettleseren laster bare innhold fra eget domene
- **Validering** – Data sjekkes når siden bygges, og valg fra lenken må være kjente verdier
- **Automatiske sjekker** – CodeQL leter etter sårbarheter, og alvorlige sårbare produksjonspakker stopper CI
- **Låste actions** – GitHub Actions er låst til eksakte commits

Les mer i [sikkerhetspolicyen](SECURITY.md).

Se [arkitekturdokumentet](docs/ARCHITECTURE.md) for dataflyt, beregninger og designbeslutninger.

## Ressurser

- **[Arkitektur](docs/ARCHITECTURE.md)** – Oppbygning, dataflyt og valg
- **[Bidragsguide](CONTRIBUTING.md)** – Hvordan bidra til prosjektet
- **[Sikkerhetspolicy](SECURITY.md)** – Rapporter sårbarheter
- **[Endringslogg](CHANGELOG.md)** – Hva som er nytt
- **[Regler for oppførsel](CODE_OF_CONDUCT.md)** – Hvordan vi behandler hverandre
- **[Lisens](LICENSE)** – MIT for koden. Dataene tilhører kilden

Data: Tonsilleregisteret, publisert av [SKDE](https://www.skde.no/). Dette er et uavhengig prosjekt, ikke laget av eller for SKDE eller Helse Nord. Tallene skal ikke brukes til beslutninger om enkeltpasienter.
