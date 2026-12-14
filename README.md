<img src="docs/media/logo.svg" width="72" alt="Helsekvalitet-logo med tre blå stolper" />

# Helsekvalitet

[![CI](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml)
[![Lisens: MIT](https://img.shields.io/badge/Lisens-MIT-003087)](LICENSE)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33)

Helsekvalitet viser kvalitetsdata fra Tonsilleregisteret. Her kan du se tall for helseforetak i en tabell og på et kart. Du kan også åpne en side med tall for hvert helseforetak. Appen er laget med Next.js, React og TypeScript.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Utgivelse v0.1.0](https://github.com/Khhashi/helse-kvalitet-dashboard/releases/tag/v0.1.0)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[Sikkerhet](SECURITY.md)** | **[Bidra](CONTRIBUTING.md)**

## Se dashboardet

Forhåndsvisningene viser dashboardet på stor skjerm og mobil. Klikk på et bilde for å åpne hele MP4-videoen.

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="docs/media/visning-nett.mp4"><img src="docs/media/visning-nett-preview.gif" alt="Dashboardet på stor skjerm. Klikk for hele videoen." width="100%" /></a></td>
    <td align="center"><a href="docs/media/visning-mobil.mp4"><img src="docs/media/visning-mobil-preview.gif" alt="Dashboardet på mobil. Klikk for hele videoen." width="240" /></a></td>
  </tr>
</table>

[Åpne live-demoen](https://helse-kvalitet-dashboard.vercel.app) for å prøve dashboardet.

## Dette kan du gjøre

**Kvalitetsdata for foretak**
- Se tall for blødning, smerter og symptomfrihet.
- Søk etter et helseforetak eller sted. Velg år og sorter listen.
- Velg foretak i tabellen eller på kartet for å se tallene deres.
- Søk etter en by eller et foretak for å zoome inn på kartet.
- Åpne et foretak for å se stolpediagrammer med tall for hvert år.
- Del valgene dine med en lenke.
- Se tallene opp mot snittet for alle foretak.
- På mobil vises valgte foretak som kort, uten sideveis rulling.
- Få beskjed hvis det mangler tall for valgt år eller resultat.

**Se detaljer**
- Se hvordan tallene har endret seg fra år til år.
- Velg et annet foretak og se gjennomsnittet for hele perioden ved siden av hverandre.
- Se foretakenes tall opp mot landssnittet.
- Velg et år for å se tallene i panelet under grafen.
- Se usikkerheten i tallene og hvor mange pasienter de bygger på.
- Forskjeller fra snittet vises bare når tallene gir grunnlag for det.

**Spør KI**
- Still spørsmål om tallene i dashboardet.
- Spørsmål sendes via en sikret server til Vercel AI Gateway.
- Noen spørsmål får et fast svar fra datasettet.
- Hvis KI-tjenesten er nede, viser appen en kort oppsummering av tallene. Du kan prøve igjen.
- `/api/chat/status` viser om KI-en er satt opp og om Vercel AI Gateway godtar innloggingen. Den bruker ikke KI-kreditt.

## Teknologi

Next.js 16, React 19 og TypeScript · Tailwind CSS · Vitest, Playwright og axe · GitHub Actions, CodeQL og Dependabot · Vercel · Anthropic SDK

## Kjør appen på din maskin

Du trenger Node.js 22.

```bash
npm ci
npm run dev
```

Åpne `http://localhost:3000`.

### Kjør testene

```bash
npm test
npm run lint
npx playwright install chromium
npm run build && npm run e2e
```

Du trenger bare å installere Chromium første gang du kjører nettlesertestene.

GitHub Actions kjører sjekkene på hver pull request. Vercel lager en testversjon for hver pull request og publiserer appen fra `main`.

## Sikkerhet og bruk av tall

- Datasettet inneholder samlede tall per helseforetak, ikke opplysninger om enkeltpasienter.
- KI-spørsmål sendes via serveren og Vercel AI Gateway.
- Nettleseren laster bare innhold fra appens eget domene.
- Data sjekkes når appen bygges. Lenker kan bare velge kjente foretak.
- CodeQL ser etter sikkerhetsfeil. CI stopper ved alvorlig sårbare pakker.
- GitHub Actions bruker faste versjoner.

Les [sikkerhetspolicyen](SECURITY.md) og [arkitekturdokumentet](docs/ARCHITECTURE.md) for flere detaljer.

## Dokumentasjon

- [Arkitektur](docs/ARCHITECTURE.md): hvordan appen viser og regner ut tall
- [Bidra til Helsekvalitet](CONTRIBUTING.md)
- [Sikkerhetspolicy](SECURITY.md)
- [Endringslogg](CHANGELOG.md)
- [Retningslinjer for god oppførsel](CODE_OF_CONDUCT.md)
- [MIT-lisens på norsk](LICENSE) ([engelsk original](LICENSE.en.md))

Dataene kommer fra Tonsilleregisteret og er publisert av [SKDE](https://www.skde.no/). Dette er et uavhengig prosjekt. Det er ikke laget av eller for SKDE eller Helse Nord. Ikke bruk tallene til å ta valg om behandling for enkeltpasienter.
