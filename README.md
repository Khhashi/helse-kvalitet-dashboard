# Helse-kvalitet-dashboard

[![CI](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml/badge.svg)](https://github.com/Khhashi/helse-kvalitet-dashboard/actions/workflows/codeql.yml)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

Dashboard for å utforske kvalitetsdata fra Tonsilleregisteret, et norsk medisinsk kvalitetsregister innen øre-, nese- og halsbehandling. Du kan sammenligne helseforetak og følge utviklingen over flere år.

**[Live demo ↗](https://helse-kvalitet-dashboard.vercel.app)**

## Hvorfor jeg bygde det

Jeg bygde dashboardet for å lære å gjøre offentlige helsedata lette å forstå. Kvalitetsregistre inneholder mye nyttig informasjon, men tallene er vanskelige å sammenligne uten gode verktøy. Jeg ville vise utviklingen per helseforetak over tid, og samtidig vise antall pasienter, så ingen trekker konklusjoner fra et for lite grunnlag. Jeg valgte Next.js og TypeScript for å lære et typet frontend-rammeverk, og for å få sider som lastes raskt fordi de bygges på forhånd.

## Grensesnitt

<table>
  <tr>
    <td width="50%"><img src="docs/images/oversikt.png" alt="Forsiden med tre kort for indikatorene og prikker som viser andelen av 100 pasienter" /></td>
    <td width="50%"><img src="docs/images/liste.png" alt="Helseforetakene gruppert etter bedre, ingen sikker forskjell og svakere, med graf over utviklingen" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/detaljside.png" alt="Detaljside med stolper for helseforetaket og snittet per år" /></td>
    <td width="50%" align="center"><img src="docs/images/mobil.png" alt="Forsiden på mobil" width="240" /></td>
  </tr>
</table>

## Funksjoner

- Resultatene i klarspråk, for eksempel «Omtrent 5 av 100 pasienter»
- Helseforetakene gruppert i bedre enn snittet, ingen sikker forskjell og svakere enn snittet
- Sammenligning av opptil tre helseforetak over tid
- Detaljside per helseforetak med stolper for hvert år, usikkerhet og antall pasienter
- Valg av år, søk (også på fullt navn, som «Oslo» for OUS) og sortering
- Visningen lagres i URL-en, så den kan deles og overlever tilbakeknappen

Dashboardet viser tre indikatorer: reinnleggelse på grunn av blødning, kontakt med helsevesenet på grunn av smerter, og andel pasienter som er symptomfrie seks måneder etter operasjon.

## Om dataene

Dataene kommer fra Tonsilleregisteret, publisert av SKDE (Senter for klinisk dokumentasjon og evaluering). Dette er et uavhengig sideprosjekt og er ikke laget av eller for SKDE. Blåfargen er inspirert av SKDEs nettsider. Visualiseringen skal ikke brukes til beslutninger om enkeltpasienter.

## Teknologi

**Next.js 16 (App Router), React 19, TypeScript · Tailwind CSS · Recharts · Vitest · GitHub Actions, Vercel**

## Tekniske valg

- **Filtrering som rene funksjoner:** Søk, filtrering og sortering ligger i egne funksjoner i `lib/filters.ts`, adskilt fra komponentene. De endrer aldri de opprinnelige dataene, og kan derfor testes isolert.
- **Usikkerhet før rangering:** Et helseforetak kalles bare «bedre» eller «svakere» når hele 95 %-intervallet (Wilson) ligger på én side av snittet. Snittet er vektet etter antall pasienter og gjelder helseforetakene i datasettet. Tallene er ikke justert for ulike pasientgrupper.
- **URL som tilstand:** År, indikator, søk, sortering og sammenligning leses fra URL-en. Ukjente verdier gir standardvisningen.
- **Lokale data med TypeScript-typer:** Dataene leses fra JSON-filer i prosjektet, med egne typer for datapunkter og metadata. Appen er dermed ikke avhengig av et eksternt API, og feil i datastrukturen fanges ved bygging.
- **Streng CI:** Hver pull request og hver endring på `main` kjører lint, typekontroll, tester, produksjonsbygg og sjekk av sårbarheter, så feil oppdages før de når `main`.

Se [arkitekturdokumentet](docs/ARCHITECTURE.md) for diagrammer, dataflyt og designbeslutninger.

## Tester og CI

Vitest dekker filtrering, sortering, validering av data, beregning av snitt og usikkerhet, norsk tallformat og lagring av visningen i URL-en. Komponenttester sjekker grupperingen, treffantall, tomtilstand, `aria-sort` og detaljsider der noen år mangler tall.

GitHub Actions kjører lint, typekontroll, tester og build på hver pull request og på `main`.

## Sikkerhet

- **CodeQL** skanner koden og workflowene på hver pull request, på `main` og hver mandag.
- **Dependabot** foreslår oppdateringer av npm-pakker og GitHub Actions hver uke.
- **`npm audit`** stopper CI ved alvorlige sårbarheter i pakker som brukes i produksjon.
- **Sikkerhetsheadere** settes i `next.config.ts`, blant annet en Content Security Policy som bare tillater ressurser fra eget domene.
- Skrifttypen ligger i prosjektet, så siden henter ingenting fra Google.

## Arbeidsflyt

Hver oppgave starter som et issue med en tydelig «Definition of done» og utvikles på en egen feature-branch. Endringen går gjennom en pull request og merges til `main` når CI er grønn.

## Deploy

Vercel-prosjektet er koblet til GitHub-repoet, og `main` er production branch. Hver merge til `main` deployer automatisk til [helse-kvalitet-dashboard.vercel.app](https://helse-kvalitet-dashboard.vercel.app). Kontroller status under prosjektets **Deployments** i Vercel-dashboardet. Pull requests får en egen preview-deploy; preview-status og URL vises på pull requesten og under **Deployments**. Du trenger ikke kjøre `vercel --prod` manuelt.

## Kjør lokalt

Krever Node.js 22.

```bash
npm ci
npm run dev
```

Åpne <http://localhost:3000>. Kjør testene med `npm test`.
