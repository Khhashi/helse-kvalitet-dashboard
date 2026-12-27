# Funksjoner og sikkerhet

**[README](../README.md)** | **[Kom i gang](DEVELOPMENT.md)** | **[Arkitektur](ARCHITECTURE.md)**

## Dette kan du gjøre

**Kvalitetsdata for foretak**
- Se tall for blødning, smerter og symptomfrihet.
- Søk etter et helseforetak eller sted. Velg år og sorter listen.
- Velg foretak i tabellen eller på kartet for å se tallene deres.
- Søk etter en by eller et foretak for å zoome inn på kartet.
- Åpne et foretak for å se stolpediagrammer med tall for hvert år.
- Del valgene dine med en lenke.
- Se tallene opp mot snittet for alle foretak.
- På mobil vises valgte foretak som kort, uten sideveis rulling.
- Få beskjed hvis det mangler tall for valgt år eller resultat.

**Se detaljer**
- Se hvordan tallene har endret seg fra år til år.
- Velg et annet foretak og se gjennomsnittet for hele perioden ved siden av hverandre.
- Se foretakenes tall opp mot landssnittet.
- Velg et år for å se tallene i panelet under grafen.
- Se usikkerheten i tallene og hvor mange pasienter de bygger på.
- Forskjeller fra snittet vises bare når tallene gir grunnlag for det.

**Spør om tallene**
- Still spørsmål om tallene i dashboardet, for eksempel «Hvem er svakere enn snittet?» eller «Sammenlign UNN og Bergen».
- Svarene lages i nettleseren, rett fra datasettet. Spørsmålene sendes ikke videre, og det brukes ingen KI-tjeneste.
- Tabellen og kartet viser sykehusene svaret handler om.

## Sikkerhet og bruk av tall

- Datasettet inneholder samlede tall per helseforetak, ikke opplysninger om enkeltpasienter.
- Spørsmål i «Spør om tallene» besvares i nettleseren og sendes ikke videre.
- Nettleseren laster bare innhold fra appens eget domene.
- Data sjekkes når appen bygges. Lenker kan bare velge kjente foretak.
- CodeQL ser etter sikkerhetsfeil. CI stopper ved alvorlig sårbare pakker.
- GitHub Actions bruker faste versjoner.
- Siden husker valgt sammenligning og åpne år i nettleseren. Den sporer deg ikke.

Les [sikkerhetsgjennomgangen](SECURITY-REVIEW.md), [sikkerhetspolicyen](../SECURITY.md) og [arkitekturdokumentet](ARCHITECTURE.md) for flere detaljer.
