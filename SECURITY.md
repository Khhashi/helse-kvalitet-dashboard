# Sikkerhetspolicy

## Melde fra om en sårbarhet

Ikke legg detaljer om sårbarheten i en offentlig issue.

1. Bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/helse-kvalitet-dashboard/security), hvis valget er tilgjengelig.
2. Ellers kan du åpne en issue der du ber om privat kontakt, uten å beskrive sårbarheten.

Ta med hva som kan skje, hvordan det gjenskapes og eventuelt forslag til løsning.

## Slik er siden sikret

### Data
- Siden har ingen innlogging eller database
- Spørsmål til KI-en sendes til Anthropic gjennom vår egen server og Vercel AI Gateway. Siden lagrer eller logger dem ikke
- Den setter ingen informasjonskapsler og bruker ikke sporing
- Dataene er samlede tall per helseforetak, uten opplysninger om enkeltpasienter
- Datafilene kontrolleres når siden bygges, og ugyldige verdier stopper bygget

### Nettleser og nettverk
- `Content-Security-Policy` tillater bare innhold fra eget domene, og siden kan ikke vises inne i andre nettsteder
- `'unsafe-inline'` er tillatt for skript og stil, fordi ferdigbygde sider ikke kan bruke nonce. Se ADR-9 i [arkitekturdokumentet](docs/ARCHITECTURE.md)
- `X-Content-Type-Options: nosniff`, `Referrer-Policy` og `Permissions-Policy` er satt
- Valg i lenken må være kjente helseforetak. Alt annet gir standardvisningen
- Skrifttypen ligger i prosjektet, så ingenting hentes fra Google. Kartet ligger også i prosjektet

### KI-ruten
- I drift brukes et kortlivet OIDC-bevis fra Vercel, så ingen fast nøkkel kan lekke. Beviset sendes aldri til nettleseren
- Ruten godtar bare spørsmål fra siden selv, med grenser for lengde og ti spørsmål i minuttet per IP-adresse. Grensen teller per serverinstans, så kontoen bør også ha et budsjett
- Svar vises som ren tekst. Modellen har ingen verktøy og bare tilgang til de åpne tallene
- Spørsmål om egen blødning får et fast svar med 113, uten språkmodell

### Avhengigheter
- `npm audit` kjøres på hver pull request og stopper ved alvorlige funn i pakker som brukes i produksjon
- CodeQL leter etter sårbarheter i koden på hver pull request og hver uke
- Dependabot foreslår oppdateringer hver uke
- Actions er låst til en bestemt commit og har bare lesetilgang, bortsett fra CodeQL som kan levere funn

## Eksterne tjenester

| Tjeneste | Brukes til | Får se |
|---|---|---|
| Vercel | Drift og formidling av KI-spørsmål | IP-adresse, hvilke sider som åpnes og spørsmålene |
| Anthropic | KI-svar | Spørsmålene og de siste meldingene i samtalen |

## Versjoner

Bare den nyeste versjonen på `main` får sikkerhetsoppdateringer.
