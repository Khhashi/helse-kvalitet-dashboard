import { FEW_PATIENTS } from "@/lib/stats";

const questions = [
  {
    question: "Hva er snittet?",
    answer:
      "Resultatet for alle pasientene i tallene samlet. Store helseforetak teller derfor mer enn små.",
  },
  {
    question: "Hva betyr «ingen sikker forskjell»?",
    answer: `At forskjellen fra snittet kan skyldes tilfeldigheter. Med få pasienter kan noen få tilfeller endre tallet mye. Derfor kan et helseforetak ha et godt tall uten å stå som «bedre». Vi skriver «få pasienter» når det er under ${FEW_PATIENTS}. Når mange sammenlignes samtidig, kan også noen få havne i «bedre» eller «svakere» ved en tilfeldighet.`,
  },
  {
    question: "Hva er et helseforetak?",
    answer:
      "En offentlig virksomhet som driver ett eller flere sykehus i et område. Tallene gjelder hele helseforetaket, ikke hvert enkelt sykehus.",
  },
  {
    question: "Kan jeg bruke tallene til å velge sykehus?",
    answer:
      "Ikke alene. Noen steder kan ha sykere pasienter enn andre, og det er ikke regnet med her. Snakk med legen din om hva som passer for deg.",
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Slik leser du tallene</h2>
        <dl className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {questions.map(({ question, answer }) => (
            <div key={question}>
              <dt className="text-lg font-semibold">{question}</dt>
              <dd className="mt-1 leading-relaxed text-muted">{answer}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted">
          Tallene kommer fra Tonsilleregisteret og er publisert av SKDE. Dette er et uavhengig
          sideprosjekt, ikke laget av eller for SKDE. Usikkerheten er regnet ut som 95 %
          konfidensintervall (Wilson).{" "}
          <a
            href="https://github.com/Khhashi/helse-kvalitet-dashboard"
            className="font-medium text-brand underline underline-offset-2"
          >
            Se koden på GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
