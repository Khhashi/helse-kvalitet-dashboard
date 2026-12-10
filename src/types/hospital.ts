export type HospitalDataPoint = {
  id: number;
  indicator_name: string;
  unit_name: string;
  year: number;
  patients: number;
  score: number; 
};

export type IndicatorMeta = {
  indicator_id: string;
  score_direction: "lower_is_better" | "higher_is_better";
  /** Registerets egne tekster. */
  title: string;
  description: string;
  /** Klarspråk, skrevet for dette dashboardet. */
  plain_title: string;
  plain_result: string;
  plain_description: string;
};