# Bidra til Helsekvalitet

Takk for at du vil bidra!

## Kom i gang

Du trenger Node.js 22.

```bash
git clone https://github.com/Khhashi/helse-kvalitet-dashboard.git
cd helse-kvalitet-dashboard
npm ci
npm run dev
```

## Arbeidsflyt

1. Opprett en issue med en tydelig beskrivelse av hva som skal være ferdig.
2. Lag en egen branch fra `main`.
3. Gjør endringen, og legg til tester for ny funksjonalitet.
4. Kjør kontrollene:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm test
   npm run build && npm run e2e
   ```
5. Åpne en pull request som viser til issuen. Hold den gjerne under 300 linjer.

En pull request kan slås sammen når CI er grønn.

## Kode og tekst

- Skriv klarspråk. Siden skal kunne forstås uten forkunnskaper om statistikk.
- Legg beregninger i `src/lib`, slik at de kan testes uten nettleser.
- Bruk fargene som er definert i `src/app/globals.css`.
- Ikke kall et resultat «bedre» eller «svakere» uten å ta hensyn til usikkerheten.

## Commit-meldinger

Start meldingen med én av typene: `feat`, `fix`, `docs`, `ci`, `test` eller `chore`. Skriv resten av meldingen på norsk.

```
feat: vis ett år om gangen
```

## Sikkerhet

Les [sikkerhetspolicyen](SECURITY.md). Ikke beskriv sårbarheter i en offentlig issue.
