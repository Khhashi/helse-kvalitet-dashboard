import { HospitalOverview } from "@/components/HospitalOverview";
import { getAllData, getAvailableYears, getHospitalNames, getIndicators } from "@/lib/data";

export default function Home() {
  return (
    <main>
      <HospitalOverview
        allData={getAllData()}
        indicators={getIndicators()}
        years={getAvailableYears()}
        unitNames={getHospitalNames()}
      />
    </main>
  );
}
