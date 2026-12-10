import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HospitalDetail } from "@/components/HospitalDetail";
import { getAllData, getAvailableYears, getHospitalNames, getIndicators } from "@/lib/data";
import { getFullName } from "@/lib/hospitals";

type Props = {
  params: Promise<{ id: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getHospitalNames().map((name) => ({ id: name }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = getFullName(decodeURIComponent((await params).id));
  return {
    title: name,
    description: `Resultater etter mandeloperasjon ved ${name}, med tall fra Tonsilleregisteret.`,
  };
}

export default async function HospitalDetailPage({ params }: Props) {
  const hospitalName = decodeURIComponent((await params).id);
  if (!getHospitalNames().includes(hospitalName)) notFound();

  return (
    <HospitalDetail
      hospitalName={hospitalName}
      allData={getAllData()}
      indicators={getIndicators()}
      years={getAvailableYears()}
    />
  );
}
