# Bidra til Helsekvalitet

Takk for at du vil bidra. Slik kommer du i gang.

## Start appen

Du trenger Node.js 22.

```bash
git clone https://github.com/Khhashi/helse-kvalitet-dashboard.git
cd helse-kvalitet-dashboard
npm ci
npm run dev
```

## Gjør en endring

1. Lag en issue som forklarer hva du vil endre.
2. Lag en egen gren fra `main`.
3. Gjør endringen og legg til tester for ny funksjonalitet.
4. Kjør kontrollene:

   ```bash
   npm run lint
   npx tsc --noEmit
   npm test
   npm run build && npm run e2e
   ```

5. Åpne en pull request som viser til issuen. Hold den gjerne under 300 linjer.

GitHub Actions må vise grønt før pull requesten kan slås sammen.

## Kode og tekst

- Skriv enkelt og tydelig. Brukere skal kunne forstå siden uten å kunne statistikk.
- Legg beregninger i `src/lib`. Da kan de testes uten nettleser.
- Bruk fargene i `src/app/globals.css`.
- Ikke kall et resultat «bedre» eller «svakere» uten å ta hensyn til hvor usikkert tallet er.

## Commit-meldinger

Start med `feat`, `fix`, `docs`, `ci`, `test` eller `chore`. Skriv resten på norsk.

```
feat: vis ett år om gangen
```

## Sikkerhet

Les [sikkerhetspolicyen](SECURITY.md). Ikke legg detaljer om sikkerhetsfeil i en offentlig issue.
