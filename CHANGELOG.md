# Endringslogg

Viktige endringer i prosjektet.

## 10. desember 2026

### Nytt
- Tabell med alle sykehus, med søk på navn eller by, filter på år og sortering på resultat
- Kart som viser hvem som er bedre eller svakere enn snittet, og som følger sykehuset man peker på
- Sammenligning av flere sykehus ved å trykke på kartet
- «Spør KI», med svar som bygger på tallene i datasettet
- Snitt vektet etter antall pasienter, og usikkerhet som 95 %-intervall
- Valgene ligger i lenken, så en visning kan deles
- Nettlesertester på mobil og stor skjerm, med sjekk av tilgjengelighet

### Endret
- Nytt design i lyseblått og hvitt
- Detaljsidene viser stolper for hvert år i stedet for linjegraf
- README i ny stil, med lisens, sikkerhetspolicy og bidragsguide

### Fjernet
- Visning av alle årene samlet
- Recharts

### Sikkerhet
- KI-ruten bruker et kortlivet bevis fra Vercel i stedet for en fast nøkkel, og har grenser for lengde og antall spørsmål
- Next.js oppgradert til 16.5.1
- CodeQL, Dependabot og `npm audit` i CI
- Content-Security-Policy og andre sikkerhetsheadere
- GitHub Actions låst til eksakte commits
