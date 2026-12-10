import { getAllData, getIndicators, getAvailableYears } from "@/lib/data";
import { HospitalOverview } from "@/components/HospitalOverview";
import { PageHeader } from "@/components/PageHeader";

export default function Home() {
  const allData = getAllData();
  const indicators = getIndicators();
  const years = getAvailableYears();

  return (
    <main>
      <PageHeader>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
          Kvalitetsdata for helseforetak
        </h1>
        <p className="mt-3 text-lg text-muted">Klikk på et helseforetak for detaljer.</p>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <HospitalOverview allData={allData} indicators={indicators} years={years} />
      </div>
    </main>
  );
}
