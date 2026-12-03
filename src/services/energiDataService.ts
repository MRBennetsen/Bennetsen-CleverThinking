import { buildSpotSummaryFromHourly, getFallbackSpotPrices } from '../data/fallbackPrices';
import type { PriceArea, SpotPriceData } from '../engine/types';

const EDS_ENDPOINT = 'https://api.energidataservice.dk/dataset/DayAheadPrices';
const CACHE_KEY_PREFIX = 'clever_thinking_eds_v1_';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 timer

interface EdsRecord {
  TimeUTC: string;
  TimeDK: string;
  PriceArea: string;
  DayAheadPriceDKK: number | null;
}

interface EdsResponse {
  records?: EdsRecord[];
}

interface CachedPayload {
  savedAt: number;
  data: SpotPriceData;
}

function readCache(priceArea: PriceArea): SpotPriceData | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${CACHE_KEY_PREFIX}${priceArea}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (!parsed?.savedAt || !parsed?.data) return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
    if (!Array.isArray(parsed.data.hourlyProfile) || parsed.data.hourlyProfile.length !== 24) {
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(priceArea: PriceArea, data: SpotPriceData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload: CachedPayload = { savedAt: Date.now(), data };
    window.localStorage.setItem(`${CACHE_KEY_PREFIX}${priceArea}`, JSON.stringify(payload));
  } catch {
    // Ignorer kvote-fejl eller privat browsing
  }
}

function formatEdsDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:00`;
}

export function aggregateEdsRecords(
  priceArea: PriceArea,
  records: EdsRecord[],
): SpotPriceData | null {
  if (!records || records.length === 0) return null;

  const fallback = getFallbackSpotPrices(priceArea);
  const buckets: number[][] = Array.from({ length: 24 }, () => []);
  const uniqueDates = new Set<string>();

  for (const rec of records) {
    if (typeof rec.DayAheadPriceDKK !== 'number' || !Number.isFinite(rec.DayAheadPriceDKK)) {
      continue;
    }
    if (!rec.TimeDK || rec.TimeDK.length < 13) continue;

    const hour = Number(rec.TimeDK.slice(11, 13));
    if (!Number.isInteger(hour) || hour < 0 || hour > 23) continue;

    buckets[hour].push(rec.DayAheadPriceDKK / 1000);
    uniqueDates.add(rec.TimeDK.slice(0, 10));
  }

  const validRecords = buckets.reduce((sum, b) => sum + b.length, 0);
  if (validRecords < 24) return null;

  const hourlyProfile = buckets.map((bucket, idx) => {
    if (bucket.length === 0) return fallback.hourlyProfile[idx];
    return bucket.reduce((sum, v) => sum + v, 0) / bucket.length;
  });

  return buildSpotSummaryFromHourly(priceArea, hourlyProfile, {
    fetchedAt: new Date().toISOString(),
    source: 'live',
    recordCount: validRecords,
    periodDays: Math.max(1, uniqueDates.size),
  });
}

export async function fetchSpotPrices(
  priceArea: PriceArea,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<SpotPriceData> {
  if (!options.forceRefresh) {
    const cached = readCache(priceArea);
    if (cached) return cached;
  }

  const startDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    start: formatEdsDate(startDate),
    filter: JSON.stringify({ PriceArea: [priceArea] }),
    sort: 'TimeUTC desc',
    limit: '1500',
  });

  try {
    const response = await fetch(`${EDS_ENDPOINT}?${params.toString()}`, {
      signal: options.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Energi Data Service HTTP ${response.status}`);
    }

    const json = (await response.json()) as EdsResponse;
    const aggregated = aggregateEdsRecords(priceArea, json.records ?? []);
    if (!aggregated) {
      throw new Error('Ingen gyldige prisdata modtaget');
    }

    writeCache(priceArea, aggregated);
    return aggregated;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return getFallbackSpotPrices(priceArea);
  }
}
