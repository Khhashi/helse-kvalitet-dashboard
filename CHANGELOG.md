# Endringslogg

Viktige endringer i prosjektet.

## 27. desember 2026

### Sikkerhet
- Gitleaks leter etter nøkler i git-historikken på hver pull request
- [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md) av koden

### Dokumentasjon
- Sikkerhetspolicyen forklarer hva siden lagrer i nettleseren

## 11. desember 2026 — v0.1.0

### Utgivelse
- Første versjonstag for prosjektet. Taggen peker på `main`-commit `1f66785`.

### Dokumentasjon
- README viser nå animerte forhåndsvisninger av dashboardet på nett og mobil, med lenke til hele MP4-videoene.
- README lenker til utgivelsen `v0.1.0`.

## 10. desember 2026

### Nytt
- Enkel forside med ett tema, ett stort tall og én liste
- Helse Nord vises først, og listen kan utvides til hele landet
- Snitt vektet etter antall pasienter, og usikkerhet som 95 %-intervall
- Valgene ligger i lenken, så en visning kan deles
- Nettlesertester på mobil og stor skjerm, med sjekk av tilgjengelighet

### Endret
- Nytt design i lyseblått og hvitt
- Detaljsidene viser stolper for hvert år i stedet for linjegraf
- README i ny stil, med lisens, sikkerhetspolicy og bidragsguide

### Fjernet
- Søk, sortering og visning av alle årene samlet
- Recharts

### Sikkerhet
- Next.js oppgradert til 16.5.1
- CodeQL, Dependabot og `npm audit` i CI
- Content-Security-Policy og andre sikkerhetsheadere
- GitHub Actions låst til eksakte commits
