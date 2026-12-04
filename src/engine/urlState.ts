import { DEFAULT_USER_INPUTS } from './calculator';
import type { ChargingHabit, EnergySurchargeMode, TaxRegime, UserInputs } from './types';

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

export function encodeInputsToSearch(inputs: UserInputs): string {
  const params = new URLSearchParams();
  params.set('hc', inputs.hasHomeCharger ? '1' : '0');
  params.set('ev', inputs.evPresetId);
  params.set('wh', String(inputs.whPerKm));
  params.set('km', String(inputs.annualKm));
  params.set('zip', inputs.postcode);
  params.set('dso', inputs.dsoId);
  params.set('home', String(inputs.homeChargingPct));
  if (inputs.workChargingPct > 0) {
    params.set('wp', String(inputs.workChargingPct));
    params.set('wpr', String(inputs.workChargingPrice));
  }
  params.set('habit', inputs.chargingHabit);
  params.set('tax', inputs.taxRegime);
  params.set('two', inputs.twoEvs ? '1' : '0');
  if (inputs.twoEvs) {
    params.set('km2', String(inputs.secondEvKm));
  }
  params.set('loss', String(inputs.chargingLossPct));
  params.set('win', String(inputs.winterOverheadPct));
  params.set('sol', String(inputs.solarOffsetPct));
  params.set('pub', String(inputs.publicChargingPrice));
  params.set('box', String(inputs.chargerPurchaseCost));
  if (inputs.cleverSetupFee > 0) {
    params.set('csf', String(inputs.cleverSetupFee));
  }
  params.set('yrs', String(inputs.chargerAmortizationYears));
  params.set('amort', inputs.includeChargerAmortization ? '1' : '0');
  params.set('shock', String(inputs.priceShockMultiplier));
  if (inputs.customCleverReimbursement !== null) {
    params.set('creimb', String(inputs.customCleverReimbursement));
  }
  params.set('esm', inputs.energySurchargeMode);
  if (inputs.energySurchargeMode === 'custom') {
    params.set('esv', String(inputs.customEnergySurcharge));
  }
  if (inputs.hasHeatPumpOrSolarExemption) {
    params.set('hp', '1');
  }
  return `?${params.toString()}`;
}

export function decodeInputsFromSearch(search: string): UserInputs {
  const params = new URLSearchParams(search);
  if (Array.from(params.keys()).length === 0) {
    return { ...DEFAULT_USER_INPUTS };
  }

  const habitRaw = params.get('habit');
  const chargingHabit: ChargingHabit =
    habitRaw === 'night' || habitRaw === 'mixed' || habitRaw === 'peak'
      ? habitRaw
      : DEFAULT_USER_INPUTS.chargingHabit;

  const taxRaw = params.get('tax');
  const taxRegime: TaxRegime =
    taxRaw === '2026-2027' || taxRaw === '2028+' ? taxRaw : DEFAULT_USER_INPUTS.taxRegime;

  const esmRaw = params.get('esm');
  const energySurchargeMode: EnergySurchargeMode =
    esmRaw === '2026-avg' || esmRaw === 'live' || esmRaw === 'custom'
      ? esmRaw
      : DEFAULT_USER_INPUTS.energySurchargeMode;

  const creimbRaw = params.get('creimb');
  const customCleverReimbursement =
    creimbRaw !== null && creimbRaw !== '' && Number.isFinite(Number(creimbRaw))
      ? Math.min(10, Math.max(0, Number(creimbRaw)))
      : null;

  return {
    hasHomeCharger: parseBool(params.get('hc'), DEFAULT_USER_INPUTS.hasHomeCharger),
    evPresetId: params.get('ev') || DEFAULT_USER_INPUTS.evPresetId,
    whPerKm: clampNumber(params.get('wh'), DEFAULT_USER_INPUTS.whPerKm, 100, 350),
    annualKm: clampNumber(params.get('km'), DEFAULT_USER_INPUTS.annualKm, 2500, 80000),
    postcode: params.get('zip') || DEFAULT_USER_INPUTS.postcode,
    dsoId: params.get('dso') || DEFAULT_USER_INPUTS.dsoId,
    homeChargingPct: clampNumber(params.get('home'), DEFAULT_USER_INPUTS.homeChargingPct, 0, 100),
    workChargingPct: clampNumber(params.get('wp'), DEFAULT_USER_INPUTS.workChargingPct, 0, 100),
    workChargingPrice: clampNumber(params.get('wpr'), DEFAULT_USER_INPUTS.workChargingPrice, 0, 8),
    chargingHabit,
    taxRegime,
    twoEvs: parseBool(params.get('two'), DEFAULT_USER_INPUTS.twoEvs),
    secondEvKm: clampNumber(params.get('km2'), DEFAULT_USER_INPUTS.secondEvKm, 2500, 60000),
    chargingLossPct: clampNumber(params.get('loss'), DEFAULT_USER_INPUTS.chargingLossPct, 0, 25),
    winterOverheadPct: clampNumber(params.get('win'), DEFAULT_USER_INPUTS.winterOverheadPct, 0, 30),
    solarOffsetPct: clampNumber(params.get('sol'), DEFAULT_USER_INPUTS.solarOffsetPct, 0, 100),
    publicChargingPrice: clampNumber(params.get('pub'), DEFAULT_USER_INPUTS.publicChargingPrice, 1, 8),
    chargerPurchaseCost: clampNumber(params.get('box'), DEFAULT_USER_INPUTS.chargerPurchaseCost, 0, 25000),
    cleverSetupFee: clampNumber(params.get('csf'), DEFAULT_USER_INPUTS.cleverSetupFee, 0, 25000),
    chargerAmortizationYears: clampNumber(
      params.get('yrs'),
      DEFAULT_USER_INPUTS.chargerAmortizationYears,
      1,
      15,
    ),
    includeChargerAmortization: parseBool(
      params.get('amort'),
      DEFAULT_USER_INPUTS.includeChargerAmortization,
    ),
    priceShockMultiplier: clampNumber(
      params.get('shock'),
      DEFAULT_USER_INPUTS.priceShockMultiplier,
      0.5,
      3.0,
    ),
    customCleverReimbursement,
    energySurchargeMode,
    customEnergySurcharge: clampNumber(
      params.get('esv'),
      DEFAULT_USER_INPUTS.customEnergySurcharge,
      0,
      5,
    ),
    hasHeatPumpOrSolarExemption: parseBool(
      params.get('hp'),
      DEFAULT_USER_INPUTS.hasHeatPumpOrSolarExemption,
    ),
  };
}
