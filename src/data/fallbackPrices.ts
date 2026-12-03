import type { PriceArea, SpotPriceData } from '../engine/types';

// Realistiske danske timeprofiler (kr./kWh ekskl. moms) som instant fallback / offline backup
const DK1_HOURLY_EX_VAT = [
  0.42, 0.37, 0.34, 0.33, 0.36, 0.46,
  0.66, 0.86, 0.92, 0.84, 0.74, 0.67,
  0.61, 0.57, 0.59, 0.68, 0.88, 1.18,
  1.28, 1.16, 0.94, 0.77, 0.63, 0.50,
];

const DK2_HOURLY_EX_VAT = [
  0.46, 0.41, 0.38, 0.37, 0.40, 0.50,
  0.71, 0.91, 0.97, 0.89, 0.78, 0.71,
  0.65, 0.61, 0.63, 0.73, 0.94, 1.24,
  1.34, 1.21, 0.99, 0.81, 0.67, 0.54,
];

function average(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((sum, n) => sum + n, 0) / nums.length;
}

export function buildSpotSummaryFromHourly(
  priceArea: PriceArea,
  hourlyProfile: number[],
  meta: { fetchedAt: string; source: 'live' | 'fallback'; recordCount: number; periodDays: number },
): SpotPriceData {
  const avg24hExVat = average(hourlyProfile);
  const avgNightExVat = average(hourlyProfile.slice(0, 6));
  const avgDayExVat = average([...hourlyProfile.slice(6, 17), ...hourlyProfile.slice(21, 24)]);
  const avgPeakExVat = average(hourlyProfile.slice(17, 21));
  const avgMixedExVat = avgNightExVat * 0.5 + avgDayExVat * 0.35 + avgPeakExVat * 0.15;

  return {
    priceArea,
    hourlyProfile,
    avg24hExVat,
    avgNightExVat,
    avgMixedExVat,
    avgPeakExVat,
    fetchedAt: meta.fetchedAt,
    source: meta.source,
    recordCount: meta.recordCount,
    periodDays: meta.periodDays,
  };
}

export function getFallbackSpotPrices(priceArea: PriceArea): SpotPriceData {
  const profile = priceArea === 'DK1' ? [...DK1_HOURLY_EX_VAT] : [...DK2_HOURLY_EX_VAT];
  return buildSpotSummaryFromHourly(priceArea, profile, {
    fetchedAt: new Date().toISOString(),
    source: 'fallback',
    recordCount: 24,
    periodDays: 14,
  });
}
