# Bidra til Helsekvalitet

Takk for at du vil bidra!

## Kom i gang

Krever Node.js 22.

```bash
git clone https://github.com/Khhashi/helse-kvalitet-dashboard.git
cd helse-kvalitet-dashboard
npm ci
npm run dev
```

## Arbeidsflyt

1. Opprett en issue med en tydelig «Definition of Done».
2. Lag en egen branch fra `main`.
3. Gjør endringen, og legg til tester for ny funksjonalitet.
4. Kjør sjekkene:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm test
   npm run build && npm run e2e
   ```
5. Åpne en pull request som viser til issuen. Hold den gjerne under 300 linjer.

En pull request merges når CI er grønn.

## Kode og tekst

- Skriv klarspråk. Siden skal kunne forstås uten kunnskap om statistikk.
- Legg beregninger i `src/lib`, så de kan testes uten nettleser.
- Bruk fargene i `src/app/globals.css`.
- Ikke kall noe «bedre» eller «svakere» uten at usikkerheten er regnet med.

## Commit-meldinger

Start med typen: `feat`, `fix`, `docs`, `ci`, `test` eller `chore`.

```
feat: show one year at a time
```

## Sikkerhet

Se [sikkerhetspolicyen](SECURITY.md). Ikke beskriv sårbarheter i en offentlig issue.
