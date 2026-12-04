import type { AiInsightItem } from './insights';
import type { CostLineItem } from './types';

export type AbroadRegion = 'germany' | 'south-europe' | 'nordics';
export type TripRegion = 'dk' | AbroadRegion;
export type HighwaySpeed = '110' | '130' | '140';
export type LoadExtra = 'none' | 'roofbox' | 'trailer' | 'caravan';
export type TripSeason = 'summer' | 'winter';

export interface TripRoutePreset {
  id: string;
  label: string;
  description: string;
  totalDistanceKm: number;
  dkSharePct: number;
  abroadRegion: AbroadRegion;
  season: TripSeason;
  loadExtra: LoadExtra;
}

export interface RegionChargingRates {
  region: TripRegion;
  label: string;
  cleverRoaming: number;
  ionityPower: number;
  ionityMotion: number;
  teslaMember: number;
  adHoc: number;
}

export interface TripInputs {
  routePresetId: string;
  evPresetId: string;
  whPerKm: number;
  totalDistanceKm: number;
  dkSharePct: number;
  abroadRegion: AbroadRegion;
  highwaySpeed: HighwaySpeed;
  loadExtra: LoadExtra;
  season: TripSeason;
  startFullBatteryKwh: number;
  chargingLossPct: number;
  alreadyHasCleverOne: boolean;
  isTeslaCar: boolean;
  destinationChargeKwh: number;
}

export interface TripStrategyResult {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  totalCost: number;
  passFee: number;
  dkCost: number;
  abroadCost: number;
  diffVsBest: number;
  effectiveKrPerKwh: number;
  tags: string[];
  breakdown: CostLineItem[];
}

export interface TripCalculationSummary {
  effectiveWhPerKm: number;
  totalTripKwh: number;
  fastChargeKwhNeeded: number;
  dkFastChargeKwh: number;
  abroadFastChargeKwh: number;
  estimatedStops: number;
  estimatedChargingMinutes: number;
  results: TripStrategyResult[];
  winner: TripStrategyResult;
  cleverStrategy: TripStrategyResult | null;
  adHocStrategy: TripStrategyResult | null;
  insights: AiInsightItem[];
}
