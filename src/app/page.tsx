import { getAllData, getIndicators, getAvailableYears } from "@/lib/data";
import { HospitalOverview } from "@/components/HospitalOverview";

export default function Home() {
  return (
    <main>
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
      />
    </main>
  );
}
