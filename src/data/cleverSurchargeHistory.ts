export interface MonthlySurchargeEntry {
  month: string;
  shortLabel: string;
  rateKrPerKwh: number;
  isEstimate?: boolean;
}

/**
 * Clevers offentliggjorte månedlige energitillæg for 2026 (kr./kWh inkl. moms),
 * opgjort som månedens gennemsnitlige elindkøbspris inkl. moms minus 0,89 kr./kWh.
 */
export const CLEVER_2026_SURCHARGE_HISTORY: MonthlySurchargeEntry[] = [
  { month: 'Januar 2026', shortLabel: 'Jan', rateKrPerKwh: 0.12 },
  { month: 'Februar 2026', shortLabel: 'Feb', rateKrPerKwh: 0.09 },
  { month: 'Marts 2026', shortLabel: 'Mar', rateKrPerKwh: 0.02 },
  { month: 'April 2026', shortLabel: 'Apr', rateKrPerKwh: 0.0 },
  { month: 'Maj 2026', shortLabel: 'Maj', rateKrPerKwh: 0.04 },
  { month: 'Juni 2026', shortLabel: 'Jun', rateKrPerKwh: 0.13 },
  { month: 'Juli 2026', shortLabel: 'Jul', rateKrPerKwh: 0.07 },
  { month: 'August 2026', shortLabel: 'Aug', rateKrPerKwh: 0.29 },
  { month: 'September 2026', shortLabel: 'Sep', rateKrPerKwh: 0.44 },
  { month: 'Oktober 2026', shortLabel: 'Okt', rateKrPerKwh: 0.62 },
  { month: 'November 2026', shortLabel: 'Nov', rateKrPerKwh: 1.35 },
];

export function get2026HistoricalAverageSurcharge(): number {
  const sum = CLEVER_2026_SURCHARGE_HISTORY.reduce((acc, item) => acc + item.rateKrPerKwh, 0);
  return sum / CLEVER_2026_SURCHARGE_HISTORY.length;
}
