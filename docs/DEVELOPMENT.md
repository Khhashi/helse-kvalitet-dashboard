# Kjør appen på din maskin

**[README](../README.md)** | **[Funksjoner](FEATURES.md)** | **[Arkitektur](ARCHITECTURE.md)**

Du trenger Node.js 22.

```bash
npm ci
npm run dev
```

Åpne `http://localhost:3000`.

## Kjør testene

```bash
npm test
npm run lint
npx playwright install chromium
npm run build && npm run e2e
```

Du trenger bare å installere Chromium første gang du kjører nettlesertestene.

GitHub Actions kjører sjekkene på hver pull request. Vercel lager en testversjon for hver pull request og publiserer appen fra `main`.
