# Sikkerhet

## Meld fra om en sikkerhetsfeil

Ikke legg detaljer om feilen i en offentlig issue.

1. Hvis du kan, bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/helse-kvalitet-dashboard/security).
2. Hvis valget ikke vises, opprett en issue og be om privat kontakt. Ikke beskriv feilen der.

Fortell hva som kan skje, hvordan feilen kan gjenskapes, og gjerne hvordan den kan løses.

## Slik beskytter siden dataene

### Data
- Siden har ingen innlogging eller database.
- Spørsmål til KI-en går gjennom vår server og Vercel AI Gateway til Anthropic. Siden lagrer eller logger ikke spørsmålene.
- Siden bruker ikke informasjonskapsler eller sporing.
- Tallene er samlet per helseforetak. De viser ikke opplysninger om enkeltpasienter.
- Data sjekkes når siden bygges. Ugyldige verdier stopper bygget.

### Nettleser og nettverk
- `Content-Security-Policy` tillater bare innhold fra sidens eget domene. Andre nettsteder kan ikke vise siden i en ramme.
- Skript og stil kan bruke `'unsafe-inline'` fordi ferdigbygde sider ikke kan bruke nonce. Se ADR-9 i [arkitekturdokumentet](docs/ARCHITECTURE.md).
- Siden bruker også `X-Content-Type-Options: nosniff`, `Referrer-Policy` og `Permissions-Policy`.
- Lenker kan bare velge kjente helseforetak. Ukjente verdier åpner standardvisningen.
- Skrifttypen og kartet ligger i prosjektet. Siden henter ikke disse fra Google.

### KI-spørsmål
- Vercel sender et kortvarig OIDC-bevis til serveren. Det brukes ikke en fast nøkkel, og beviset sendes aldri til nettleseren.
- Serveren godtar bare spørsmål fra siden selv.
- Spørsmålene har en maks lengde. Hver IP-adresse kan sende 10 spørsmål i minuttet. Grensen gjelder per serverinstans, så kontoen bør også ha et eget kostnadsbudsjett.
- KI-en får bare åpne tall og kan ikke bruke verktøy. Svarene vises som ren tekst.
- Spørsmål om egen blødning får et fast svar med telefonnummeret 113. KI-modellen brukes ikke til disse spørsmålene.

### Pakker og bygging
- `npm audit` kjøres på hver pull request og stopper ved alvorlige feil i pakker som brukes i produksjon.
- CodeQL leter etter sikkerhetsfeil ved hver pull request og hver uke.
- Dependabot foreslår oppdateringer hver uke.
- GitHub Actions bruker faste versjoner og har bare lesetilgang, bortsett fra CodeQL som kan sende inn funn.

## Tjenester som brukes

| Tjeneste | Bruk | Hvilke data tjenesten får |
|---|---|---|
| Vercel | Drift og formidler KI-spørsmål | IP-adresse, sider som besøkes og spørsmålene |
| Anthropic | Lager KI-svar | Spørsmål og de siste meldingene i samtalen |

## Versjoner

Bare den nyeste versjonen på `main` får sikkerhetsoppdateringer.
