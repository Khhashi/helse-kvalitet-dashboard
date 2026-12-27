# Sikkerhet

## Meld fra om en sikkerhetsfeil

Ikke legg detaljer om feilen i en offentlig issue.

1. Hvis du kan, bruk **Report a vulnerability** under [Security](https://github.com/Khhashi/helse-kvalitet-dashboard/security).
2. Hvis valget ikke vises, opprett en issue og be om privat kontakt. Ikke beskriv feilen der.

Fortell hva som kan skje, hvordan feilen kan gjenskapes, og gjerne hvordan den kan løses.

## Slik beskytter siden dataene

### Data
- Siden har ingen innlogging eller database.
- Spørsmål i «Spør om tallene» besvares i nettleseren fra de åpne tallene. De sendes ikke til noen server.
- Siden bruker ikke sporing. Den husker foretaket du sammenligner med i en informasjonskapsel i opptil ett år, og hvilke år du har åpnet i nettleserens lagring. Valgene brukes bare til å vise siden slik du forlot den.
- Tallene er samlet per helseforetak. De viser ikke opplysninger om enkeltpasienter.
- Data sjekkes når siden bygges. Ugyldige verdier stopper bygget.

### Nettleser og nettverk
- `Content-Security-Policy` tillater bare innhold fra sidens eget domene. Andre nettsteder kan ikke vise siden i en ramme.
- Skript og stil kan bruke `'unsafe-inline'` fordi ferdigbygde sider ikke kan bruke nonce. Se ADR-9 i [arkitekturdokumentet](docs/ARCHITECTURE.md).
- Siden bruker også `X-Content-Type-Options: nosniff`, `Referrer-Policy` og `Permissions-Policy`.
- Lenker kan bare velge kjente helseforetak. Ukjente verdier åpner standardvisningen.
- Skrifttypen og kartet ligger i prosjektet. Siden henter ikke disse fra Google.

### Spør om tallene
- Svarene lages i nettleseren fra de åpne tallene. Det finnes ingen server eller KI-tjeneste som får spørsmålene.
- Svarene vises som ren tekst, aldri som HTML.
- Spørsmål om egen blødning får et fast svar med telefonnummeret 113.

### Pakker og bygging
- `npm audit` kjøres på hver pull request og stopper ved alvorlige feil i pakker som brukes i produksjon.
- Gitleaks leter etter nøkler i hele git-historikken på hver pull request.
- CodeQL leter etter sikkerhetsfeil ved hver pull request og hver uke.
- Gitleaks leter etter hemmeligheter i hele historikken til `main` og i hver pull request.
- Semgrep stopper pull requests som legger til kjente usikre mønstre.
- Dependabot foreslår oppdateringer hver uke.
- GitHub Actions bruker faste versjoner og har bare lesetilgang, bortsett fra CodeQL som kan sende inn funn.

## Tjenester som brukes

| Tjeneste | Bruk | Hvilke data tjenesten får |
|---|---|---|
| Vercel | Drift | IP-adresse og sider som besøkes |

## Versjoner

Bare den nyeste versjonen på `main` får sikkerhetsoppdateringer.
