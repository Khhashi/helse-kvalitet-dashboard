# Sikkerhetspolicy

## Slik melder du fra om en sårbarhet

Ikke legg detaljer om en sårbarhet i en offentlig issue.

1. Bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/helse-kvalitet-dashboard/security), hvis valget er tilgjengelig.
2. Hvis valget ikke er tilgjengelig, åpne en issue og be om privat kontakt. Ikke beskriv sårbarheten i issuet.

Ta med hva som kan skje, hvordan problemet kan gjenskapes og eventuelt forslag til løsning.

## Slik er siden sikret

### Data

- Siden har ingen innlogging eller database.
- Spørsmål til KI-en sendes til Anthropic via vår egen server og Vercel AI Gateway. Spørsmålene lagres eller logges ikke av siden.
- Siden setter ingen informasjonskapsler og bruker ikke sporing.
- Dataene er samlede tall per helseforetak, uten opplysninger om enkeltpasienter.
- Datafilene valideres når siden bygges. Ugyldige verdier stopper bygget.

### Nettleser og nettverk

- `Content-Security-Policy` tillater bare innhold fra eget domene, og siden kan ikke vises inne i andre nettsteder.
- `'unsafe-inline'` er tillatt for skript og stil fordi ferdigbygde sider ikke kan bruke nonce. Se ADR-9 i [arkitekturdokumentet](docs/ARCHITECTURE.md).
- `X-Content-Type-Options: nosniff`, `Referrer-Policy` og `Permissions-Policy` er satt.
- Valg i lenken må vise til kjente helseforetak. Andre verdier gir standardvisningen.
- Skrifttypen og kartet ligger i prosjektet. Ingenting hentes fra Google.

### KI-ruten

- I drift brukes et kortlivet OIDC-bevis fra Vercel, slik at ingen fast nøkkel kan lekke. Beviset sendes aldri til nettleseren.
- Ruten godtar bare spørsmål fra siden selv. Den har grenser for lengde og ti spørsmål i minuttet per IP-adresse. Grensen gjelder per serverinstans, så kontoen bør også ha et eget budsjett.
- Svar vises som ren tekst. Modellen har ingen verktøy og får bare tilgang til de åpne tallene.
- Spørsmål om egen blødning får et fast svar med telefonnummeret 113, uten bruk av språkmodell.

### Avhengigheter

- `npm audit` kjøres på hver pull request og stopper ved alvorlige sårbarheter i produksjonspakker.
- CodeQL leter etter sårbarheter i koden på hver pull request og hver uke.
- Dependabot foreslår oppdateringer hver uke.
- GitHub Actions er låst til bestemte commits og har bare lesetilgang, bortsett fra CodeQL som kan levere funn.

## Eksterne tjenester

| Tjeneste | Brukes til | Opplysninger tjenesten mottar |
|---|---|---|
| Vercel | Drift og formidling av KI-spørsmål | IP-adresse, besøkte sider og spørsmålene |
| Anthropic | KI-svar | Spørsmålene og de siste meldingene i samtalen |

## Versjoner

Bare den nyeste versjonen på `main` får sikkerhetsoppdateringer.
