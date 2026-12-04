import { REGION_CHARGING_RATES, TRIP_PASS_PRICES } from '../data/tripPresets';
import { formatDkk, formatInt, formatKrPerUnit } from '../utils/format';
import type { AiInsightItem } from './insights';
import type {
  HighwaySpeed,
  LoadExtra,
  TripCalculationSummary,
  TripInputs,
  TripSeason,
  TripStrategyResult,
} from './tripTypes';
import type { CostLineItem } from './types';

export const DEFAULT_TRIP_INPUTS: TripInputs = {
  routePresetId: 'garda-italy',
  evPresetId: 'vw-id4',
  whPerKm: 180,
  totalDistanceKm: 2900,
  dkSharePct: 12,
  abroadRegion: 'south-europe',
  highwaySpeed: '130',
  loadExtra: 'none',
  season: 'summer',
  startFullBatteryKwh: 55,
  chargingLossPct: 10,
  alreadyHasCleverOne: false,
  isTeslaCar: false,
  destinationChargeKwh: 0,
};

const SPEED_MULTIPLIER: Record<HighwaySpeed, number> = {
  '110': 1.04,
  '130': 1.18,
  '140': 1.3,
};

const LOAD_MULTIPLIER: Record<LoadExtra, number> = {
  none: 1.0,
  roofbox: 1.15,
  trailer: 1.35,
  caravan: 1.65,
};

const SEASON_MULTIPLIER: Record<TripSeason, number> = {
  summer: 1.0,
  winter: 1.15,
};

export function calculateTrip(inputs: TripInputs): TripCalculationSummary {
  const effectiveWhPerKm =
    inputs.whPerKm *
    SPEED_MULTIPLIER[inputs.highwaySpeed] *
    LOAD_MULTIPLIER[inputs.loadExtra] *
    SEASON_MULTIPLIER[inputs.season];

  const drivingKwh = (inputs.totalDistanceKm * effectiveWhPerKm) / 1000;
  const lossFactor = Math.max(0.5, 1 - inputs.chargingLossPct / 100);
  const totalTripKwh = drivingKwh / lossFactor;

  const fastChargeKwhNeeded = Math.max(
    0,
    totalTripKwh - inputs.startFullBatteryKwh - inputs.destinationChargeKwh,
  );
  const clampedDkShare = Math.min(100, Math.max(0, inputs.dkSharePct));
  const dkFastChargeKwh = fastChargeKwhNeeded * (clampedDkShare / 100);
  const abroadFastChargeKwh = Math.max(0, fastChargeKwhNeeded - dkFastChargeKwh);

  const estimatedStops = fastChargeKwhNeeded > 0 ? Math.ceil(fastChargeKwhNeeded / 45) : 0;
  const estimatedChargingMinutes = estimatedStops * 28;

  const dkRates = REGION_CHARGING_RATES.dk;
  const abroadRates = REGION_CHARGING_RATES[inputs.abroadRegion];

  const buildResult = (params: {
    id: string;
    name: string;
    shortName: string;
    subtitle: string;
    passFee: number;
    passDetail: string;
    dkRate: number;
    dkDetail: string;
    abroadRate: number;
    abroadDetail: string;
    tags?: string[];
  }): TripStrategyResult => {
    const dkCost = dkFastChargeKwh * params.dkRate;
    const abroadCost = abroadFastChargeKwh * params.abroadRate;
    const totalCost = params.passFee + dkCost + abroadCost;
    const breakdown: CostLineItem[] = [
      {
        label: 'Ferie-abonnement / medlemskab',
        amount: params.passFee,
        detail: params.passDetail,
      },
    ];
    if (dkFastChargeKwh > 0.5) {
      breakdown.push({
        label: 'Lynladning i Danmark',
        amount: dkCost,
        detail: `${Math.round(dkFastChargeKwh)} kWh × ${params.dkRate.toFixed(2)} kr. (${params.dkDetail})`,
      });
    }
    if (abroadFastChargeKwh > 0.5) {
      breakdown.push({
        label: `Lynladning i ${abroadRates.label}`,
        amount: abroadCost,
        detail: `${Math.round(abroadFastChargeKwh)} kWh × ${params.abroadRate.toFixed(2)} kr. (${params.abroadDetail})`,
      });
    }

    return {
      id: params.id,
      name: params.name,
      shortName: params.shortName,
      subtitle: params.subtitle,
      totalCost,
      passFee: params.passFee,
      dkCost,
      abroadCost,
      diffVsBest: 0,
      effectiveKrPerKwh: fastChargeKwhNeeded > 0 ? totalCost / fastChargeKwhNeeded : 0,
      tags: params.tags ?? [],
      breakdown,
    };
  };

  const candidates: TripStrategyResult[] = [];

  // 1. Clever One (enten allerede aktiv eller 1 måned uden boks)
  candidates.push(
    buildResult({
      id: 'clever-one',
      name: inputs.alreadyHasCleverOne
        ? 'Dit eksisterende Clever One (inkl. roaming)'
        : 'Clever One (1 md. uden boks)',
      shortName: 'Clever One',
      subtitle: inputs.alreadyHasCleverOne
        ? 'Fri ladning i DK (+ energitillæg) · Roaming-takst pr. kWh i udlandet'
        : '999 kr./md. for DK-ladning · Betal ekstra pr. kWh hos partnere i udlandet',
      passFee: inputs.alreadyHasCleverOne ? 0 : TRIP_PASS_PRICES.cleverOneNoBoxMonthly,
      passDetail: inputs.alreadyHasCleverOne
        ? '0 kr. ekstra (du har allerede abonnementet)'
        : '999 kr. for 1 måneds Clever One uden boks',
      dkRate: TRIP_PASS_PRICES.cleverDkEnergySurcharge2026,
      dkDetail: 'Inkluderet + ~0,29 kr. 2026-energitillæg',
      abroadRate: abroadRates.cleverRoaming,
      abroadDetail: 'Clever roaming (Allego / Aral / IONITY)',
      tags: abroadFastChargeKwh > 0 ? ['Udland IKKE inkluderet'] : ['Fri ladning i DK'],
    }),
  );

  // 2. Hybrid: Clever One i DK + IONITY Power i udlandet (kun når bruger allerede har Clever One og kører udenlands)
  if (inputs.alreadyHasCleverOne && abroadFastChargeKwh > 0.5) {
    candidates.push(
      buildResult({
        id: 'hybrid-clever-ionity',
        name: 'Hybrid: Clever One (DK) + IONITY Power (udland)',
        shortName: 'Clever DK + IONITY udland',
        subtitle: 'Brug dit Clever One hjemme/i DK og tegn IONITY Power for 90 kr. i feriemåneden',
        passFee: TRIP_PASS_PRICES.ionityPowerMonthly,
        passDetail: '90 kr. (1 md. IONITY Power uden binding)',
        dkRate: TRIP_PASS_PRICES.cleverDkEnergySurcharge2026,
        dkDetail: 'Dit Clever One i DK (~0,29 kr. tillæg)',
        abroadRate: abroadRates.ionityPower,
        abroadDetail: 'IONITY Passport Power udland',
        tags: ['Bedste trick til Clever-ejere'],
      }),
    );
  }

  // 3. IONITY Power
  candidates.push(
    buildResult({
      id: 'ionity-power',
      name: 'IONITY Passport Power (1 md.)',
      shortName: 'IONITY Power',
      subtitle: '90 kr. for 1 måned · Laveste IONITY-pris i hele Europa · Opsiges efter ferien',
      passFee: TRIP_PASS_PRICES.ionityPowerMonthly,
      passDetail: '90 kr. (1 md. uden binding)',
      dkRate: dkRates.ionityPower,
      dkDetail: 'IONITY Power DK',
      abroadRate: abroadRates.ionityPower,
      abroadDetail: 'IONITY Power udland',
      tags: ['Ingen binding'],
    }),
  );

  // 4. IONITY Motion
  candidates.push(
    buildResult({
      id: 'ionity-motion',
      name: 'IONITY Passport Motion (1 md.)',
      shortName: 'IONITY Motion',
      subtitle: '45 kr. for 1 måned · God til mellem-korte ture i Europa',
      passFee: TRIP_PASS_PRICES.ionityMotionMonthly,
      passDetail: '45 kr. (1 md. uden binding)',
      dkRate: dkRates.ionityMotion,
      dkDetail: 'IONITY Motion DK',
      abroadRate: abroadRates.ionityMotion,
      abroadDetail: 'IONITY Motion udland',
    }),
  );

  // 5. Tesla Supercharger
  candidates.push(
    buildResult({
      id: 'tesla-supercharger',
      name: inputs.isTeslaCar
        ? 'Tesla Supercharger (Tesla-ejer)'
        : 'Tesla Supercharger-medlemskab (1 md.)',
      shortName: 'Tesla Supercharger',
      subtitle: inputs.isTeslaCar
        ? '0 kr. i medlemskab · Direkte adgang til Teslas laveste ferietakster'
        : '75 kr. for 1 måned · Åbne V3/V4 lynladere langs motorvejene i hele Europa',
      passFee: inputs.isTeslaCar ? 0 : TRIP_PASS_PRICES.teslaNonTeslaMonthly,
      passDetail: inputs.isTeslaCar
        ? '0 kr. (inkluderet for Tesla-biler)'
        : '75 kr. (1 md. medlemskab i Tesla-appen)',
      dkRate: dkRates.teslaMember,
      dkDetail: 'Tesla medlemspris DK',
      abroadRate: abroadRates.teslaMember,
      abroadDetail: 'Tesla medlemspris udland',
      tags: inputs.isTeslaCar ? ['Tesla-fordel: 0 kr.'] : ['Stort EU-netværk'],
    }),
  );

  // 6. Ad-hoc / Betalingskort
  candidates.push(
    buildResult({
      id: 'ad-hoc',
      name: 'Ad-hoc / Betalingskort (uden ferie-abonnement)',
      shortName: 'Ad-hoc / Kreditkort',
      subtitle: '0 kr. i abonnement · Betal fuld standerpris ved hver lynladning',
      passFee: 0,
      passDetail: '0 kr. i abonnement',
      dkRate: dkRates.adHoc,
      dkDetail: 'Standard ad-hoc lynlader DK',
      abroadRate: abroadRates.adHoc,
      abroadDetail: 'Standard ad-hoc lynlader udland',
    }),
  );

  candidates.sort((a, b) => a.totalCost - b.totalCost);
  const bestCost = candidates[0]?.totalCost ?? 0;

  const results = candidates.map((item) => ({
    ...item,
    diffVsBest: item.totalCost - bestCost,
  }));

  const winner = results[0];
  const cleverStrategy = results.find((r) => r.id === 'clever-one') ?? null;
  const adHocStrategy = results.find((r) => r.id === 'ad-hoc') ?? null;

  const insights = generateTripInsights(
    {
      effectiveWhPerKm,
      totalTripKwh,
      fastChargeKwhNeeded,
      dkFastChargeKwh,
      abroadFastChargeKwh,
      estimatedStops,
      estimatedChargingMinutes,
      results,
      winner,
      cleverStrategy,
      adHocStrategy,
    },
    inputs,
  );

  return {
    effectiveWhPerKm,
    totalTripKwh,
    fastChargeKwhNeeded,
    dkFastChargeKwh,
    abroadFastChargeKwh,
    estimatedStops,
    estimatedChargingMinutes,
    results,
    winner,
    cleverStrategy,
    adHocStrategy,
    insights,
  };
}

function generateTripInsights(
  summary: Omit<TripCalculationSummary, 'insights'>,
  inputs: TripInputs,
): AiInsightItem[] {
  const items: AiInsightItem[] = [];
  const { winner, cleverStrategy, adHocStrategy, abroadFastChargeKwh, effectiveWhPerKm } = summary;

  // 1. Clever One i udlandet
  if (abroadFastChargeKwh > 0.5) {
    items.push({
      title: 'Clever One gælder IKKE frit i udlandet',
      body: inputs.alreadyHasCleverOne
        ? `Uden for Danmark betaler du roaming-pris pr. kWh (${formatKrPerUnit(
            REGION_CHARGING_RATES[inputs.abroadRegion].cleverRoaming,
          )}/kWh i ${REGION_CHARGING_RATES[inputs.abroadRegion].label}). Et 1-md. feriepas sparer dig ${formatDkk(
            (cleverStrategy?.totalCost ?? winner.totalCost) - winner.totalCost,
          )} på denne tur.`
        : `At tegne Clever One (999 kr.) til udlandsferie kan sjældent betale sig, fordi udlandsladning betales oveni pr. kWh. ${winner.shortName} er ${formatDkk(
            (cleverStrategy?.totalCost ?? winner.totalCost) - winner.totalCost,
          )} billigere.`,
      tone: 'amber',
    });
  } else {
    items.push({
      title: '100% ferie i Danmark',
      body: inputs.alreadyHasCleverOne
        ? 'Når hele turen foregår i Danmark, er lynladning dækket af dit eksisterende Clever One (kun evt. energitillæg).'
        : `På en ren DK-tur på ${formatInt(inputs.totalDistanceKm)} km koster ${winner.shortName} ${formatDkk(
            winner.totalCost,
          )} — det er kun værd at købe Clever One for 1 md. (999 kr.), hvis du skal lade over ~400 kWh i DK.`,
      tone: 'blue',
    });
  }

  // 2. Besparelse mod ad-hoc
  if (adHocStrategy && winner.id !== 'ad-hoc') {
    items.push({
      title: 'Ferie-abonnement betaler sig hurtigt hjem',
      body: `Ved at vælge ${winner.shortName} fremfor almindelig ad-hoc betalingskort sparer du ${formatDkk(
        adHocStrategy.totalCost - winner.totalCost,
      )} på turen — husk blot at opsige efter hjemkomst.`,
      tone: 'cyan',
    });
  }

  // 3. Reelt motorvejsforbrug
  const extraPct = Math.round(((effectiveWhPerKm / inputs.whPerKm) - 1) * 100);
  items.push({
    title: `Forbrug ved ${inputs.highwaySpeed} km/t`,
    body: `Med ${inputs.highwaySpeed} km/t${
      inputs.loadExtra !== 'none' ? ', ekstra oppakning' : ''
    }${inputs.season === 'winter' ? ' og vintervejr' : ''} stiger forbruget ca. +${extraPct}% til ${Math.round(
      effectiveWhPerKm,
    )} Wh/km.`,
    tone: 'blue',
  });

  // 4. Backup-råd til Europa
  if (abroadFastChargeKwh > 0.5) {
    items.push({
      title: 'Køre-tip langs Autobahn',
      body: 'Hent både IONITY-appen og Tesla-appen før afrejse som backup til betalingskortet — det sikrer dig mod dyre standerpriser på rastepladser.',
      tone: 'cyan',
    });
  }

  return items.slice(0, 4);
}

export function buildTripShareText(
  summary: TripCalculationSummary,
  inputs: TripInputs,
  shareUrl: string,
): string {
  const { winner, adHocStrategy, fastChargeKwhNeeded, estimatedStops } = summary;
  const savedVsAdHoc = adHocStrategy ? adHocStrategy.totalCost - winner.totalCost : 0;

  return [
    `🗺️ Clever Thinking Bilferie (${formatInt(inputs.totalDistanceKm)} km, ${Math.round(
      fastChargeKwhNeeded,
    )} kWh lynladning · ca. ${estimatedStops} stop):`,
    `🏆 Billigste strategi: ${winner.name} (${formatDkk(winner.totalCost)} total)`,
    savedVsAdHoc > 0
      ? `💰 Sparer ${formatDkk(savedVsAdHoc)} ift. ad-hoc betalingskort på turen.`
      : `💰 Samlet ladepris: ${formatDkk(winner.totalCost)}`,
    `🔗 Se hele ferieplanen: ${shareUrl}`,
  ].join('\n');
}
