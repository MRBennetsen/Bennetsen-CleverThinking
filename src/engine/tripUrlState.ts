import { DEFAULT_TRIP_INPUTS } from './tripCalculator';
import type { AbroadRegion, HighwaySpeed, LoadExtra, TripInputs, TripSeason } from './tripTypes';

function clampNumber(value: string | null, fallback: number, min: number, max: number): number {
  if (value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function parseBool(value: string | null, fallback: boolean): boolean {
  if (value === '1' || value === 'true') return true;
  if (value === '0' || value === 'false') return false;
  return fallback;
}

export function encodeTripInputsToSearch(inputs: TripInputs): string {
  const params = new URLSearchParams();
  params.set('rt', inputs.routePresetId);
  params.set('ev', inputs.evPresetId);
  params.set('wh', String(inputs.whPerKm));
  params.set('dist', String(inputs.totalDistanceKm));
  params.set('dk', String(inputs.dkSharePct));
  params.set('reg', inputs.abroadRegion);
  params.set('spd', inputs.highwaySpeed);
  params.set('load', inputs.loadExtra);
  params.set('sea', inputs.season);
  params.set('bat', String(inputs.startFullBatteryKwh));
  params.set('loss', String(inputs.chargingLossPct));
  params.set('co', inputs.alreadyHasCleverOne ? '1' : '0');
  params.set('tsl', inputs.isTeslaCar ? '1' : '0');
  if (inputs.destinationChargeKwh > 0) {
    params.set('dst', String(inputs.destinationChargeKwh));
  }
  return `?${params.toString()}`;
}

export function decodeTripInputsFromSearch(search: string): TripInputs {
  const params = new URLSearchParams(search);
  if (Array.from(params.keys()).length === 0 || !params.has('dist')) {
    return { ...DEFAULT_TRIP_INPUTS };
  }

  const regRaw = params.get('reg');
  const abroadRegion: AbroadRegion =
    regRaw === 'germany' || regRaw === 'south-europe' || regRaw === 'nordics'
      ? regRaw
      : DEFAULT_TRIP_INPUTS.abroadRegion;

  const spdRaw = params.get('spd');
  const highwaySpeed: HighwaySpeed =
    spdRaw === '110' || spdRaw === '130' || spdRaw === '140'
      ? spdRaw
      : DEFAULT_TRIP_INPUTS.highwaySpeed;

  const loadRaw = params.get('load');
  const loadExtra: LoadExtra =
    loadRaw === 'none' || loadRaw === 'roofbox' || loadRaw === 'trailer' || loadRaw === 'caravan'
      ? loadRaw
      : DEFAULT_TRIP_INPUTS.loadExtra;

  const seaRaw = params.get('sea');
  const season: TripSeason =
    seaRaw === 'summer' || seaRaw === 'winter' ? seaRaw : DEFAULT_TRIP_INPUTS.season;

  return {
    routePresetId: params.get('rt') || DEFAULT_TRIP_INPUTS.routePresetId,
    evPresetId: params.get('ev') || DEFAULT_TRIP_INPUTS.evPresetId,
    whPerKm: clampNumber(params.get('wh'), DEFAULT_TRIP_INPUTS.whPerKm, 110, 350),
    totalDistanceKm: clampNumber(params.get('dist'), DEFAULT_TRIP_INPUTS.totalDistanceKm, 200, 10000),
    dkSharePct: clampNumber(params.get('dk'), DEFAULT_TRIP_INPUTS.dkSharePct, 0, 100),
    abroadRegion,
    highwaySpeed,
    loadExtra,
    season,
    startFullBatteryKwh: clampNumber(
      params.get('bat'),
      DEFAULT_TRIP_INPUTS.startFullBatteryKwh,
      0,
      120,
    ),
    chargingLossPct: clampNumber(params.get('loss'), DEFAULT_TRIP_INPUTS.chargingLossPct, 0, 25),
    alreadyHasCleverOne: parseBool(params.get('co'), DEFAULT_TRIP_INPUTS.alreadyHasCleverOne),
    isTeslaCar: parseBool(params.get('tsl'), DEFAULT_TRIP_INPUTS.isTeslaCar),
    destinationChargeKwh: clampNumber(
      params.get('dst'),
      DEFAULT_TRIP_INPUTS.destinationChargeKwh,
      0,
      1000,
    ),
  };
}
