<img src="docs/media/logo.svg" width="72" alt="Helsekvalitet-logo med tre blå stolper" />

# Helsekvalitet

[![CI](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml)
[![Lisens: MIT](https://img.shields.io/badge/Lisens-MIT-003087)](LICENSE)

Et dashboard som viser kvalitetsdata fra Tonsilleregisteret for alle helseforetak, i tabell, på kart og med en egen side per foretak. Laget med Next.js, React og TypeScript.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)** | **[Funksjoner](docs/FEATURES.md)** | **[Kom i gang](docs/DEVELOPMENT.md)** | **[Arkitektur](docs/ARCHITECTURE.md)**

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="docs/media/visning-nett.mp4"><img src="docs/media/visning-nett-preview.gif" alt="Dashboardet på stor skjerm. Klikk for hele videoen." width="100%" /></a></td>
    <td align="center"><a href="docs/media/visning-mobil.mp4"><img src="docs/media/visning-mobil-preview.gif" alt="Dashboardet på mobil. Klikk for hele videoen." width="240" /></a></td>
  </tr>
</table>

Klikk på en forhåndsvisning for å se hele videoen.

## Hvorfor jeg laget Helsekvalitet

Tall fra de nasjonale kvalitetsregistrene er offentlige, men de ligger ofte i tunge rapporter som få leser. Jeg ville gjøre dem lette å forstå for alle, uten å skjule usikkerheten. Samtidig ville jeg øve på å lage et dashboard som er raskt, fungerer godt på mobil og kan brukes med skjermleser.

## Høydepunkter

- Tabell og kart over alle foretak, med søk, filtre og lenker du kan dele.
- Utvikling år for år, sammenligning med et annet foretak og landssnittet, og usikkerheten i tallene.
- «Spør om tallene»: svar rett fra datasettet, laget i nettleseren uten noen KI-tjeneste.
- Testet med Vitest, Playwright og axe for tilgjengelighet.

**Teknologi:** Next.js 16, React 19, TypeScript · Tailwind CSS · Vitest, Playwright, axe · Vercel

## Dokumentasjon

- [Funksjoner og sikkerhet](docs/FEATURES.md)
- [Kjør appen på din maskin](docs/DEVELOPMENT.md)
- [Arkitektur](docs/ARCHITECTURE.md): hvordan appen viser og regner ut tall
- [Bidra](CONTRIBUTING.md) · [Sikkerhetspolicy](SECURITY.md) · [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md) · [Endringslogg](CHANGELOG.md) · [Utgivelse v0.1.0](https://github.com/Khhashi/helse-kvalitet-dashboard/releases/tag/v0.1.0)

Dataene kommer fra Tonsilleregisteret og er publisert av [SKDE](https://www.skde.no/). Dette er et uavhengig prosjekt, ikke laget av eller for SKDE eller Helse Nord. Ikke bruk tallene til å ta valg om behandling for enkeltpasienter.

[MIT-lisens](LICENSE) ([engelsk original](LICENSE.en.md))
