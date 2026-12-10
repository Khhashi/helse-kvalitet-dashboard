const questions = [
  {
    question: "Hva er snittet?",
    answer:
      "Resultatet for alle pasientene ved helseforetakene i datasettet. Private sykehus er ikke med.",
  },
  {
    question: "Hva betyr fargene?",
    answer:
      "Rødt er svakere enn snittet, og mørkeblått er bedre. Lyseblått betyr at forskjellen kan være tilfeldig, ofte fordi det er få pasienter. Også de andre kan en sjelden gang skyldes tilfeldigheter.",
  },
  {
    question: "Kan jeg bruke tallene til å velge sykehus?",
    answer: "Ikke alene. Noen steder kan ha sykere pasienter enn andre. Snakk med legen din.",
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <div className="mx-auto max-w-3xl px-4 pb-10 text-muted sm:px-8">
        <details className="rounded-3xl border border-line bg-white p-5 sm:px-8">
          <summary className="cursor-pointer text-lg font-semibold text-ink">Om tallene</summary>
          <dl className="mt-4 grid gap-6">
            {questions.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold text-ink">{question}</dt>
                <dd className="mt-1 leading-relaxed">{answer}</dd>
              </div>
            ))}
          </dl>
        </details>
        <p className="mt-6 text-sm">
          Tall fra Tonsilleregisteret, publisert av SKDE. Uavhengig prosjekt, ikke utgitt av Helse
          Nord eller SKDE.
        </p>
      </div>
    </footer>
  );
}
