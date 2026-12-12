import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { HospitalDetail } from "@/components/HospitalDetail";
import { getAllData, getAvailableYears, getHospitalNames, getIndicators } from "@/lib/data";
import { getFullName } from "@/lib/hospitals";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[]; compare?: string | string[] }>;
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

export default async function HospitalDetailPage({ params, searchParams }: Props) {
  const [{ id }, search, cookieStore] = await Promise.all([params, searchParams, cookies()]);
  const hospitalName = decodeURIComponent(id);
  const hospitalNames = getHospitalNames();
  if (!hospitalNames.includes(hospitalName)) notFound();

  // Only accept a same-site overview URL; normalize unsupported query values.
  const requestedReturnTo = search.returnTo;
  const returnTo =
    typeof requestedReturnTo === "string" && requestedReturnTo.startsWith("/?")
      ? requestedReturnTo
      : "/";
  const comparisonCookieName = "helse_compare_" + encodeURIComponent(hospitalName).replace(/%/g, "_");
  const savedComparison = cookieStore.get(comparisonCookieName)?.value;
  let decodedSavedComparison: string | undefined;
  try {
    decodedSavedComparison = savedComparison ? decodeURIComponent(savedComparison) : undefined;
  } catch {
    decodedSavedComparison = undefined;
  }
  const requestedComparison = typeof search.compare === "string" ? search.compare : decodedSavedComparison;
  const comparisonName =
    typeof requestedComparison === "string" &&
    requestedComparison !== hospitalName &&
    hospitalNames.includes(requestedComparison)
      ? requestedComparison
      : null;

  return (
    <HospitalDetail
      hospitalName={hospitalName}
      hospitalNames={hospitalNames}
      initialComparisonName={comparisonName}
      allData={getAllData()}
      indicators={getIndicators()}
      years={getAvailableYears()}
      returnTo={returnTo}
    />
  );
}
