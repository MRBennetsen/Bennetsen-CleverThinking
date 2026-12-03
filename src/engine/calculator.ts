import { get2026HistoricalAverageSurcharge } from '../data/cleverSurchargeHistory';
import { CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS, PROVIDERS } from '../data/providers';
import type {
  BreakEvenPoint,
  CalculationSummary,
  CostLineItem,
  GridTariff,
  HomeElectricitySummary,
  ProviderConfig,
  ProviderResult,
  SpotPriceData,
  UserInputs,
} from './types';

export const DEFAULT_USER_INPUTS: UserInputs = {
  hasHomeCharger: true,
  evPresetId: 'vw-id4',
  whPerKm: 180,
  annualKm: 20000,
  postcode: '2100',
  dsoId: 'radius',
  homeChargingPct: 85,
  chargingHabit: 'night',
  taxRegime: '2026-2027',
  twoEvs: false,
  secondEvKm: 12000,
  chargingLossPct: 10,
  winterOverheadPct: 8,
  solarOffsetPct: 0,
  publicChargingPrice: 3.99,
  chargerPurchaseCost: 6500,
  chargerAmortizationYears: 5,
  includeChargerAmortization: true,
  priceShockMultiplier: 1.0,
  customCleverReimbursement: null,
  energySurchargeMode: '2026-avg',
  customEnergySurcharge: 0.29,
  hasHeatPumpOrSolarExemption: false,
};

export function calculateAnnualEnergyKwh(inputs: UserInputs): {
  totalKm: number;
  baseDrivingKwh: number;
  totalAnnualKwh: number;
  homeKwh: number;
  publicKwh: number;
} {
  const totalKm = inputs.annualKm + (inputs.twoEvs ? inputs.secondEvKm : 0);
  const baseDrivingKwh = totalKm * (inputs.whPerKm / 1000);
  const withWinter = baseDrivingKwh * (1 + inputs.winterOverheadPct / 100);
  const lossFactor = Math.max(0.5, 1 - inputs.chargingLossPct / 100);
  const totalAnnualKwh = withWinter / lossFactor;

  const effectiveHomePct = inputs.hasHomeCharger
    ? Math.min(100, Math.max(0, inputs.homeChargingPct))
    : 0;
  const homeKwh = totalAnnualKwh * (effectiveHomePct / 100);
  const publicKwh = Math.max(0, totalAnnualKwh - homeKwh);

  return {
    totalKm,
    baseDrivingKwh,
    totalAnnualKwh,
    homeKwh,
    publicKwh,
  };
}

export function calculateHomeElectricityPrices(
  inputs: UserInputs,
  spotData: SpotPriceData,
  dso: GridTariff,
): HomeElectricitySummary {
  const elafgiftInklMoms = inputs.taxRegime === '2026-2027' ? 0.01 : 0.9;
  const systemTariffInklMoms = 0.19;

  let rawHabitSpotExVat: number;
  let habitDsoTariffInklMoms: number;

  if (inputs.chargingHabit === 'night') {
    rawHabitSpotExVat = spotData.avgNightExVat;
    habitDsoTariffInklMoms = dso.low;
  } else if (inputs.chargingHabit === 'peak') {
    rawHabitSpotExVat = spotData.avgPeakExVat;
    habitDsoTariffInklMoms = dso.peak;
  } else {
    rawHabitSpotExVat = spotData.avgMixedExVat;
    habitDsoTariffInklMoms = dso.low * 0.5 + dso.high * 0.35 + dso.peak * 0.15;
  }

  const habitSpotExVat = rawHabitSpotExVat * inputs.priceShockMultiplier;
  const habitSpotInklMoms = habitSpotExVat * 1.25;

  const gridHomeKwhPrice =
    habitSpotInklMoms + systemTariffInklMoms + habitDsoTariffInklMoms + elafgiftInklMoms;

  const solarFraction = Math.min(1, Math.max(0, inputs.solarOffsetPct / 100));
  const solarOpportunityCost = Math.max(0, habitSpotExVat);
  const actualHomeKwhPrice =
    gridHomeKwhPrice * (1 - solarFraction) + solarOpportunityCost * solarFraction;

  const avgSpotScaledExVat = spotData.avg24hExVat * inputs.priceShockMultiplier;
  const computedCleverReimbursement =
    avgSpotScaledExVat * 1.25 + systemTariffInklMoms + dso.weightedAvg + elafgiftInklMoms;

  const cleverReimbursementRate =
    inputs.customCleverReimbursement !== null && Number.isFinite(inputs.customCleverReimbursement)
      ? Math.max(0, inputs.customCleverReimbursement)
      : computedCleverReimbursement;

  const liveSurchargePerKwh = Math.max(
    0,
    avgSpotScaledExVat * 1.25 - CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS,
  );

  let cleverEnergySurchargePerKwh = 0;
  if (inputs.energySurchargeMode === 'live') {
    cleverEnergySurchargePerKwh = liveSurchargePerKwh;
  } else if (inputs.energySurchargeMode === 'custom') {
    cleverEnergySurchargePerKwh = Math.max(0, inputs.customEnergySurcharge);
  } else {
    const base2026Avg = get2026HistoricalAverageSurcharge();
    cleverEnergySurchargePerKwh =
      inputs.priceShockMultiplier === 1
        ? base2026Avg
        : Math.max(
            0,
            (base2026Avg + CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS) *
              inputs.priceShockMultiplier -
              CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS,
          );
  }

  return {
    elafgiftInklMoms,
    systemTariffInklMoms,
    habitSpotExVat,
    habitSpotInklMoms,
    habitDsoTariffInklMoms,
    actualHomeKwhPrice,
    cleverReimbursementRate,
    cleverEnergySurchargePerKwh,
  };
}

export function evaluateProvider(
  provider: ProviderConfig,
  inputs: UserInputs,
  energy: ReturnType<typeof calculateAnnualEnergyKwh>,
  homeSummary: HomeElectricitySummary,
): ProviderResult {
  const breakdown: CostLineItem[] = [];
  const tags: string[] = [];
  if (provider.badge) tags.push(provider.badge);

  const solarFraction = Math.min(1, Math.max(0, inputs.solarOffsetPct / 100));
  let cleverArbitrageNet: number | null = null;
  let cleverEnergySurcharge: number | null = null;
  let cleverReimbursementUsed: number | null = null;

  if (provider.isCleverOne) {
    const subCount = inputs.twoEvs ? 2 : 1;
    const annualSub = provider.monthlyFee * 12 * subCount;
    breakdown.push({
      label: inputs.twoEvs ? 'Clever One abonnement (2 biler)' : 'Clever One abonnement',
      amount: annualSub,
      detail: `${provider.monthlyFee} kr./md. × 12${inputs.twoEvs ? ' × 2 biler' : ''}`,
    });

    const surchargeModeLabel =
      inputs.energySurchargeMode === '2026-avg'
        ? '2026-snit'
        : inputs.energySurchargeMode === 'live'
          ? 'Live Energinet'
          : 'Manuel sats';

    cleverEnergySurcharge = homeSummary.cleverEnergySurchargePerKwh * energy.totalAnnualKwh;
    if (cleverEnergySurcharge > 0.5) {
      breakdown.push({
        label: 'Clever energitillæg',
        amount: cleverEnergySurcharge,
        detail: `${homeSummary.cleverEnergySurchargePerKwh.toFixed(2)} kr./kWh (${surchargeModeLabel}, over 0,89 kr. inkl. moms)`,
      });
    } else {
      breakdown.push({
        label: 'Clever energitillæg',
        amount: 0,
        detail: `0,00 kr./kWh (${surchargeModeLabel} — under 0,89 kr. inkl. moms)`,
      });
    }

    if (provider.cleverMode === 'own-el') {
      cleverReimbursementUsed = homeSummary.cleverReimbursementRate;
      const ownElBill = energy.homeKwh * homeSummary.actualHomeKwhPrice;
      const reimbursementCredit = -(energy.homeKwh * homeSummary.cleverReimbursementRate);
      cleverArbitrageNet = ownElBill + reimbursementCredit;

      breakdown.push({
        label: 'Egen elregning til hjemmeladning',
        amount: ownElBill,
        detail: `${Math.round(energy.homeKwh)} kWh × ${homeSummary.actualHomeKwhPrice.toFixed(2)} kr./kWh`,
      });
      breakdown.push({
        label: 'Clever tilbagebetaling',
        amount: reimbursementCredit,
        detail: `${Math.round(energy.homeKwh)} kWh × ${homeSummary.cleverReimbursementRate.toFixed(2)} kr./kWh`,
        isCredit: true,
      });

      if (cleverArbitrageNet < -150) {
        tags.push(`+${Math.round(Math.abs(cleverArbitrageNet))} kr. nat-arbitrage`);
      } else if (cleverArbitrageNet > 150) {
        tags.push(`-${Math.round(cleverArbitrageNet)} kr. spids-tab`);
      }
    } else if (provider.cleverMode === 'clever-power') {
      breakdown.push({
        label: 'Hjemmeladning via Clever Power',
        amount: 0,
        detail: '1:1 afregning — ingen arbitrage',
      });
    } else if (provider.cleverMode === 'no-box') {
      if (energy.homeKwh > 0) {
        const homeCost = energy.homeKwh * homeSummary.actualHomeKwhPrice;
        breakdown.push({
          label: 'Hjemmeladning (egen regning, uden boks-aftale)',
          amount: homeCost,
          detail: `${Math.round(energy.homeKwh)} kWh × ${homeSummary.actualHomeKwhPrice.toFixed(2)} kr./kWh`,
        });
      }
      breakdown.push({
        label: 'Offentlig opladning på Clever-netværk',
        amount: 0,
        detail: `${Math.round(energy.publicKwh)} kWh inkluderet`,
      });
    }

    if (provider.cleverMode !== 'no-box') {
      breakdown.push({
        label: 'Offentlig opladning på Clever-netværk',
        amount: 0,
        detail: `${Math.round(energy.publicKwh)} kWh inkluderet`,
      });
    }
  } else {
    const annualSub = provider.monthlyFee * 12;
    breakdown.push({
      label: 'Abonnement / serviceaftale',
      amount: annualSub,
      detail:
        provider.monthlyFee === 0
          ? '0 kr./md.'
          : `${provider.monthlyFee} kr./md. × 12${inputs.twoEvs ? ' (dækker begge biler hjemme)' : ''}`,
    });

    if (energy.homeKwh > 0) {
      const effectiveAddon = provider.spotAddonInklMoms * (1 - solarFraction);
      const unitHomePrice = homeSummary.actualHomeKwhPrice + effectiveAddon;
      const homeCost = energy.homeKwh * unitHomePrice;
      breakdown.push({
        label: 'Strøm til hjemmeladning',
        amount: homeCost,
        detail: `${Math.round(energy.homeKwh)} kWh × ${unitHomePrice.toFixed(2)} kr./kWh`,
      });

      if (provider.eligibleForRefusion && !inputs.hasHeatPumpOrSolarExemption) {
        const refusionPerKwh = inputs.taxRegime === '2028+' ? 0.89 : 0.005;
        const refusionCredit = -(energy.homeKwh * refusionPerKwh);
        breakdown.push({
          label:
            inputs.taxRegime === '2028+'
              ? 'Elafgiftsrefusion (2028+ sats)'
              : 'Elafgiftsrefusion (2026–2027 sats)',
          amount: refusionCredit,
          detail: `${Math.round(energy.homeKwh)} kWh × ${refusionPerKwh.toFixed(3)} kr./kWh`,
          isCredit: true,
        });
        if (inputs.taxRegime === '2028+') {
          tags.push('Inkl. 2028-refusion');
        }
      }
    }

    if (energy.publicKwh > 0) {
      const effectivePublicPrice = provider.publicDiscountKrPerKwh
        ? Math.max(
            provider.publicMinPriceKrPerKwh ?? 0,
            inputs.publicChargingPrice - provider.publicDiscountKrPerKwh,
          )
        : inputs.publicChargingPrice;
      const publicCost = energy.publicKwh * effectivePublicPrice;
      breakdown.push({
        label: 'Offentlig opladning & lynladning',
        amount: publicCost,
        detail: `${Math.round(energy.publicKwh)} kWh × ${effectivePublicPrice.toFixed(2)} kr./kWh`,
      });
    }

    if (provider.ownsCharger && inputs.hasHomeCharger && inputs.includeChargerAmortization) {
      const annualAmortization =
        inputs.chargerPurchaseCost / Math.max(1, inputs.chargerAmortizationYears);
      breakdown.push({
        label: 'Afskrivning af egen ladeboks',
        amount: annualAmortization,
        detail: `${inputs.chargerPurchaseCost} kr. over ${inputs.chargerAmortizationYears} år`,
      });
    }
  }

  const annualCost = Math.max(
    0,
    breakdown.reduce((sum, item) => sum + item.amount, 0),
  );
  const monthlyCost = annualCost / 12;

  return {
    id: provider.id,
    name: provider.name,
    shortName: provider.shortName,
    subtitle: provider.subtitle,
    category: provider.category,
    annualCost,
    monthlyCost,
    diffVsBest: 0,
    diffVsCleverOne: null,
    effectiveKrPerKwh: energy.totalAnnualKwh > 0 ? annualCost / energy.totalAnnualKwh : 0,
    effectiveKrPerKm: energy.totalKm > 0 ? annualCost / energy.totalKm : 0,
    cleverArbitrageNet,
    cleverEnergySurcharge,
    cleverReimbursementUsed,
    breakdown,
    tags,
  };
}

export function calculateAll(
  inputs: UserInputs,
  spotData: SpotPriceData,
  dso: GridTariff,
): CalculationSummary {
  const energy = calculateAnnualEnergyKwh(inputs);
  const homeSummary = calculateHomeElectricityPrices(inputs, spotData, dso);

  const eligibleProviders = PROVIDERS.filter((p) => {
    if (!inputs.hasHomeCharger) {
      return !p.requiresHomeCharger;
    }
    if (p.requiresNoHomeChargerOnly) {
      return false;
    }
    if (p.cleverMode === 'no-box' && inputs.homeChargingPct > 55) {
      return false;
    }
    return true;
  });

  const rawResults = eligibleProviders.map((p) =>
    evaluateProvider(p, inputs, energy, homeSummary),
  );
  rawResults.sort((a, b) => a.annualCost - b.annualCost);

  const bestCost = rawResults[0]?.annualCost ?? 0;

  // Reference: foretrukken Clever One-variant (egen elaftale hvis boks, ellers uden boks)
  const cleverRef =
    rawResults.find((r) => r.id === (inputs.hasHomeCharger ? 'clever-one-own-el' : 'clever-one-no-box')) ??
    rawResults.find((r) => r.category === 'clever') ??
    null;

  const results = rawResults.map((r) => ({
    ...r,
    diffVsBest: r.annualCost - bestCost,
    diffVsCleverOne: cleverRef ? r.annualCost - cleverRef.annualCost : null,
  }));

  return {
    baseDrivingKwh: energy.baseDrivingKwh,
    totalAnnualKwh: energy.totalAnnualKwh,
    homeKwh: energy.homeKwh,
    publicKwh: energy.publicKwh,
    totalKm: energy.totalKm,
    homeSummary,
    results,
    winner: results[0],
    cleverReference: results.find((r) => r.id === cleverRef?.id) ?? null,
  };
}

function findProvider(id: string): ProviderConfig {
  const found = PROVIDERS.find((p) => p.id === id);
  if (!found) {
    throw new Error(`Ukendt udbyder: ${id}`);
  }
  return found;
}

export function generateKmBreakEvenSeries(
  inputs: UserInputs,
  spotData: SpotPriceData,
  dso: GridTariff,
): BreakEvenPoint[] {
  const points: BreakEvenPoint[] = [];
  const homeSummary = calculateHomeElectricityPrices(inputs, spotData, dso);

  for (let km = 5000; km <= 50000; km += 2500) {
    const simInputs: UserInputs = { ...inputs, annualKm: km };
    const energy = calculateAnnualEnergyKwh(simInputs);

    const cleverOwnEl = evaluateProvider(
      findProvider('clever-one-own-el'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const cleverPower = evaluateProvider(
      findProvider('clever-one-power'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const cleverNoBox = evaluateProvider(
      findProvider('clever-one-no-box'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const ownSpotNoSub = evaluateProvider(
      findProvider(inputs.hasHomeCharger ? 'own-spot-no-sub' : 'public-payg'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;

    const nonCleverProviders = PROVIDERS.filter((p) => {
      if (p.isCleverOne) return false;
      if (!inputs.hasHomeCharger) return !p.requiresHomeCharger;
      return !p.requiresNoHomeChargerOnly;
    });
    const bestNonClever = Math.min(
      ...nonCleverProviders.map((p) => evaluateProvider(p, simInputs, energy, homeSummary).monthlyCost),
    );

    points.push({
      xValue: km,
      xLabel: `${(km / 1000).toFixed(km % 1000 === 0 ? 0 : 1)}k`,
      cleverOwnEl: Math.round(cleverOwnEl),
      cleverPower: Math.round(cleverPower),
      cleverNoBox: Math.round(cleverNoBox),
      ownSpotNoSub: Math.round(ownSpotNoSub),
      bestNonClever: Math.round(bestNonClever),
    });
  }

  return points;
}

export function generatePublicShareBreakEvenSeries(
  inputs: UserInputs,
  spotData: SpotPriceData,
  dso: GridTariff,
): BreakEvenPoint[] {
  const points: BreakEvenPoint[] = [];
  const homeSummary = calculateHomeElectricityPrices(inputs, spotData, dso);

  for (let publicPct = 0; publicPct <= 100; publicPct += 10) {
    const homePct = 100 - publicPct;
    const simInputs: UserInputs = {
      ...inputs,
      hasHomeCharger: homePct > 0,
      homeChargingPct: homePct,
    };
    const energy = calculateAnnualEnergyKwh(simInputs);

    const cleverOwnEl = evaluateProvider(
      findProvider('clever-one-own-el'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const cleverPower = evaluateProvider(
      findProvider('clever-one-power'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const cleverNoBox = evaluateProvider(
      findProvider('clever-one-no-box'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;
    const ownSpotNoSub = evaluateProvider(
      findProvider(homePct > 0 ? 'own-spot-no-sub' : 'public-payg'),
      simInputs,
      energy,
      homeSummary,
    ).monthlyCost;

    const nonCleverProviders = PROVIDERS.filter((p) => {
      if (p.isCleverOne) return false;
      if (homePct === 0) return !p.requiresHomeCharger;
      return !p.requiresNoHomeChargerOnly;
    });
    const bestNonClever = Math.min(
      ...nonCleverProviders.map((p) => evaluateProvider(p, simInputs, energy, homeSummary).monthlyCost),
    );

    points.push({
      xValue: publicPct,
      xLabel: `${publicPct}%`,
      cleverOwnEl: Math.round(cleverOwnEl),
      cleverPower: Math.round(cleverPower),
      cleverNoBox: Math.round(cleverNoBox),
      ownSpotNoSub: Math.round(ownSpotNoSub),
      bestNonClever: Math.round(bestNonClever),
    });
  }

  return points;
}
