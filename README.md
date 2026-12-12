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

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Utgivelse v0.1.0](https://github.com/Khhashi/helse-kvalitet-dashboard/releases/tag/v0.1.0)** | **[Arkitektur](docs/ARCHITECTURE.md)** | **[Sikkerhet](SECURITY.md)** | **[Bidrag](CONTRIBUTING.md)**

## Grensesnitt

Se dashboardet i bevegelse på nett og mobil. Klikk på en forhåndsvisning for å åpne hele MP4-videoen.

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="docs/media/visning-nett.mp4"><img src="docs/media/visning-nett-preview.gif" alt="Animasjon av dashboardet på stor skjerm. Klikk for å åpne MP4-videoen" width="100%" /></a></td>
    <td align="center"><a href="docs/media/visning-mobil.mp4"><img src="docs/media/visning-mobil-preview.gif" alt="Animasjon av dashboardet på mobil. Klikk for å åpne MP4-videoen" width="240" /></a></td>
  </tr>
</table>

[Åpne live-demoen](https://helse-kvalitet-dashboard.vercel.app) for å prøve dashboardet selv.

## Funksjoner

**Sammenlign helseforetak**
- Se resultater for blødning, smerter og symptomfrihet
- Søk etter helseforetak eller sted, velg år og sorter resultatene
- Bruk avkrysningsboksen i tabellen eller kartmarkøren for å sammenligne et helseforetak
- Søk etter en by eller et helseforetak med ett treff, eller pek på kartet, for å zoome inn
- Trykk på sykehusnavnet for å åpne detaljsiden med grupperte stolpediagrammer for utviklingen per år
- Del en valgt visning med en lenke
- Se snittet for alle helseforetak som sammenligningsgrunnlag
- På mobil vises valgte sammenligninger som kort uten horisontal rulling
- Søket forklarer når et helseforetak mangler tall for valgt år eller resultat

**Detaljer**
- Se utviklingen år for år for hvert helseforetak
- Velg et annet helseforetak på detaljsiden og se begge siste prosentresultatene side om side
- Stolpene viser valgt helseforetak, sammenligningssykehuset og landssnittet per år
- Pek, trykk eller fokuser på et år for å se verdiene i et fast panel under grafen
- Trykk på det aktive året igjen for å lukke verdiene på berøringsskjerm
- Se usikkerhet og antall pasienter bak resultatene
- Forskjeller fra snittet markeres bare når resultatet gir grunnlag for det

**Spør KI**
- Still spørsmål om tallene direkte fra dashboardet
- KI-kall går gjennom en sikret serverrute og Vercel AI Gateway
- Faste svar fra datasettet brukes som reserve for spørsmålene de dekker
- Hvis KI-tjenesten ikke svarer, vises en oppsummering fra tallene og du kan prøve spørsmålet igjen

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
- **[Retningslinjer for god oppførsel](CODE_OF_CONDUCT.md)** – Hvordan vi behandler hverandre
- **[MIT-lisens på norsk](LICENSE)** ([engelsk original](LICENSE.en.md)) – for koden. Dataene tilhører kilden

Data: Tonsilleregisteret, publisert av [SKDE](https://www.skde.no/). Dette er et uavhengig prosjekt, ikke laget av eller for SKDE eller Helse Nord. Tallene skal ikke brukes til beslutninger om enkeltpasienter.
