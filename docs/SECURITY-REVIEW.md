# Sikkerhetsgjennomgang

**[README](../README.md)** | **[Sikkerhetspolicy](../SECURITY.md)** | **[Arkitektur](ARCHITECTURE.md)**

Gjennomgått 27. desember 2026 ved å lese koden, kjøre tester og søke i git-historikken. Den kjørende nettsiden er ikke angrepet, og dette er ikke en uavhengig sikkerhetstest.

## Funnet og rettet

| Funn | Løsning |
|---|---|
| Sikkerhetspolicyen sa at siden ikke bruker informasjonskapsler. Siden husker valgt sammenligning i en cookie, og åpne år i nettleserens lagring | Dokumentasjonen forklarer nå hva som lagres |

Det ble ikke funnet sikkerhetsfeil i koden.

## Hva som er sjekket

| Tema | Resultat |
|---|---|
| Tilgang | Ingen innlogging, adminside eller private data |
| Databasespørringer | Ingen database |
| Skript i adressen (XSS) | React viser teksten som tekst. Lenker og cookies kan bare velge kjente foretak |
| Falske lenker | Tilbakelenken godtar bare adresser på forsiden |
| Sikkerhetsheadere | CSP tillater bare eget domene. `'unsafe-inline'` er et bevisst valg, se ADR-9 |
| Nøkler i git | Ingen nøkler funnet. Gitleaks sjekker nå hele historikken i CI |
| KI | «Spør om tallene» bruker ikke KI |

## Kilder

- [OWASP API Security Top 10](https://owasp.org/API-Security/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security): gratis øvelser for de fleste angrepene i tabellen
- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/): en øvingsbutikk det er lov å angripe
- [Gitleaks](https://github.com/gitleaks/gitleaks): leter etter nøkler i git-historikken
- Videoer: «Vibe Coding Has a Security Problem» (Chris Raroque), «Broken Access Control» (Rana Khalil), «SQL Injection» (Computerphile), «XSS Explained» (PwnFunction), «Securing Systems» (Harvard CS50)

Test bare dine egne prosjekter.
