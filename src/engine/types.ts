export type PriceArea = 'DK1' | 'DK2';

export type ChargingHabit = 'night' | 'mixed' | 'peak';

export type TaxRegime = '2026-2027' | '2028+';

export type EnergySurchargeMode = '2026-avg' | 'live' | 'custom';

export interface EvPreset {
  id: string;
  brand: string;
  name: string;
  whPerKm: number;
  note: string;
}

export interface GridTariff {
  id: string;
  name: string;
  priceArea: PriceArea;
  regionLabel: string;
  /** Inkl. moms kr./kWh (00–06) */
  low: number;
  /** Inkl. moms kr./kWh (06–17 & 21–24) */
  high: number;
  /** Inkl. moms kr./kWh (17–21) */
  peak: number;
  /** Vægtet gennemsnit på tværs af døgnet inkl. moms kr./kWh */
  weightedAvg: number;
}

export interface SpotPriceData {
  priceArea: PriceArea;
  /** 24-timers profil, indeks 0..23, i kr./kWh ekskl. moms */
  hourlyProfile: number[];
  /** Døgnets gennemsnit i kr./kWh ekskl. moms */
  avg24hExVat: number;
  /** Gennemsnit 00–06 i kr./kWh ekskl. moms */
  avgNightExVat: number;
  /** Vægtet blandet døgn (50% nat, 35% dag, 15% spids) ekskl. moms */
  avgMixedExVat: number;
  /** Gennemsnit 17–21 i kr./kWh ekskl. moms */
  avgPeakExVat: number;
  fetchedAt: string;
  source: 'live' | 'fallback';
  recordCount: number;
  periodDays: number;
}

export interface UserInputs {
  hasHomeCharger: boolean;
  evPresetId: string;
  whPerKm: number;
  annualKm: number;
  postcode: string;
  dsoId: string;
  homeChargingPct: number;
  workChargingPct: number;
  workChargingPrice: number;
  chargingHabit: ChargingHabit;
  taxRegime: TaxRegime;
  twoEvs: boolean;
  secondEvKm: number;
  chargingLossPct: number;
  winterOverheadPct: number;
  solarOffsetPct: number;
  publicChargingPrice: number;
  chargerPurchaseCost: number;
  cleverSetupFee: number;
  chargerAmortizationYears: number;
  includeChargerAmortization: boolean;
  priceShockMultiplier: number;
  customCleverReimbursement: number | null;
  energySurchargeMode: EnergySurchargeMode;
  customEnergySurcharge: number;
  hasHeatPumpOrSolarExemption: boolean;
}

export interface ProviderConfig {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  category: 'clever' | 'spot-own' | 'subscription' | 'public-pass';
  monthlyFee: number;
  requiresHomeCharger: boolean;
  requiresNoHomeChargerOnly?: boolean;
  ownsCharger: boolean;
  eligibleForRefusion: boolean;
  spotAddonInklMoms: number;
  isCleverOne?: boolean;
  cleverMode?: 'own-el' | 'clever-power' | 'no-box';
  publicDiscountKrPerKwh?: number;
  publicMinPriceKrPerKwh?: number;
  badge?: string;
}

export interface CostLineItem {
  label: string;
  amount: number;
  detail?: string;
  isCredit?: boolean;
}

export interface ProviderResult {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  category: ProviderConfig['category'];
  annualCost: number;
  monthlyCost: number;
  diffVsBest: number;
  diffVsCleverOne: number | null;
  effectiveKrPerKwh: number;
  effectiveKrPerKm: number;
  cleverArbitrageNet: number | null;
  cleverEnergySurcharge: number | null;
  cleverReimbursementUsed: number | null;
  breakdown: CostLineItem[];
  tags: string[];
}

export interface HomeElectricitySummary {
  elafgiftInklMoms: number;
  systemTariffInklMoms: number;
  habitSpotExVat: number;
  habitSpotInklMoms: number;
  habitDsoTariffInklMoms: number;
  actualHomeKwhPrice: number;
  cleverReimbursementRate: number;
  cleverEnergySurchargePerKwh: number;
}

export interface BreakEvenMetrics {
  kmBreakEven: number | null;
  publicShareBreakEven: number | null;
}

export interface CalculationSummary {
  baseDrivingKwh: number;
  totalAnnualKwh: number;
  homeKwh: number;
  workKwh: number;
  publicKwh: number;
  totalKm: number;
  homeSummary: HomeElectricitySummary;
  results: ProviderResult[];
  winner: ProviderResult;
  cleverReference: ProviderResult | null;
  breakEven: BreakEvenMetrics;
}

export interface BreakEvenPoint {
  xValue: number;
  xLabel: string;
  cleverOwnEl: number;
  cleverPower: number;
  cleverNoBox: number;
  ownSpotNoSub: number;
  bestNonClever: number;
}
