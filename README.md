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

Viser hvordan det går med pasienter etter mandeloperasjon, med tall fra Tonsilleregisteret. Siden starter med Helse Nord og kan utvides til hele landet. Bygget med Next.js, React og TypeScript.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[Sikkerhet](SECURITY.md)** | **[Bidrag](CONTRIBUTING.md)**

## Grensesnitt

<table>
  <tr>
    <td width="50%"><img src="docs/media/forside.png" alt="Forsiden med valg av tema og ett stort tall for Helse Nord" /><br />Forside</td>
    <td width="50%"><img src="docs/media/hele-landet.png" alt="Liste med stolper for helseforetak i hele landet" /><br />Hele landet</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/media/detaljside.png" alt="Detaljside for UNN med stolper for hvert år" /><br />Detaljer</td>
    <td width="50%"><img src="docs/media/flere-tall.png" alt="Tabell med resultat, usikkerhet og antall pasienter per år" /><br />Flere tall</td>
  </tr>
</table>

### På mobil

<p align="center">
  <img src="docs/media/mobil-omvisning.gif" width="280" alt="Helsekvalitet på mobil: blar i listen, velger smerter og åpner et sykehus" />
</p>

## Funksjoner

**Oversikt**
- Velge blødning, smerter eller kvitt plagene
- Se ett tall for Helse Nord og snittet for alle helseforetak
- Se sykehusforetakene i Helse Nord, eller hele landet
- Velge år og dele visningen med en lenke

**Per helseforetak**
- Se utviklingen år for år mot snittet
- Se usikkerhet og antall pasienter

Rødt og mørkeblått brukes bare når forskjellen fra snittet trolig ikke er tilfeldig.

## Teknologi

Next.js 16, React 19, TypeScript · Tailwind CSS · Vitest, Playwright, axe · GitHub Actions, CodeQL, Dependabot · Vercel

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

GitHub Actions kjører alt på hver pull request. Vercel lager en forhåndsvisning av hver pull request og publiserer `main` automatisk.

## Sikkerhet og arkitektur

- **Ingen persondata** – Siden har ingen innlogging, database eller informasjonskapsler, og viser bare samlede tall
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

Data: Tonsilleregisteret, publisert av [SKDE](https://www.skde.no/). Dette er et uavhengig prosjekt, ikke laget av eller for SKDE eller Helse Nord. Tallene skal ikke brukes til beslutninger om enkeltpasienter.
