import { describe, expect, it } from 'vitest';
import { get2026HistoricalAverageSurcharge } from '../data/cleverSurchargeHistory';
import { buildSpotSummaryFromHourly, getFallbackSpotPrices } from '../data/fallbackPrices';
import { getDsoById, lookupPostcode } from '../data/gridTariffs';
import { EV_PRESETS, filterEvPresets } from '../data/presets';
import { aggregateEdsRecords } from '../services/energiDataService';
import {
  calculateAll,
  calculateAnnualEnergyKwh,
  calculateHomeElectricityPrices,
  DEFAULT_USER_INPUTS,
  findBreakEvenMetrics,
  generateKmBreakEvenSeries,
  generatePublicShareBreakEvenSeries,
} from './calculator';
import { buildShareSummaryText, generateAiInsights } from './insights';
import { decodeInputsFromSearch, encodeInputsToSearch } from './urlState';

describe('Clever Thinking beregningsmotor', () => {
  const spotDk2 = getFallbackSpotPrices('DK2');
  const radiusDso = getDsoById('radius');

  it('beregner årligt energiforbrug inkl. vintertillæg og ladetab', () => {
    const energy = calculateAnnualEnergyKwh({
      ...DEFAULT_USER_INPUTS,
      annualKm: 20000,
      whPerKm: 180,
      winterOverheadPct: 10,
      chargingLossPct: 10,
      twoEvs: false,
    });

    // 20.000 * 0.18 = 3.600 kWh; * 1.10 = 3.960 kWh; / 0.90 = 4.400 kWh
    expect(energy.baseDrivingKwh).toBeCloseTo(3600, 4);
    expect(energy.totalAnnualKwh).toBeCloseTo(4400, 4);
    expect(energy.homeKwh).toBeCloseTo(4400 * 0.85, 4);
    expect(energy.publicKwh).toBeCloseTo(4400 * 0.15, 4);
  });

  it('giver positiv nat-arbitrage på Clever One når man lader smart om natten', () => {
    const nightResult = calculateAll(
      { ...DEFAULT_USER_INPUTS, chargingHabit: 'night', homeChargingPct: 90 },
      spotDk2,
      radiusDso,
    );
    const peakResult = calculateAll(
      { ...DEFAULT_USER_INPUTS, chargingHabit: 'peak', homeChargingPct: 90 },
      spotDk2,
      radiusDso,
    );

    const cleverNight = nightResult.results.find((r) => r.id === 'clever-one-own-el');
    const cleverPeak = peakResult.results.find((r) => r.id === 'clever-one-own-el');

    expect(cleverNight).toBeDefined();
    expect(cleverPeak).toBeDefined();
    expect(cleverNight!.cleverArbitrageNet!).toBeLessThan(0);
    expect(cleverPeak!.cleverArbitrageNet!).toBeGreaterThan(0);
    expect(cleverNight!.annualCost).toBeLessThan(cleverPeak!.annualCost);
  });

  it('beregner Clever energitillæg korrekt efter 0,89 kr./kWh inkl. moms og alle 3 tilstande', () => {
    const lowSpot = buildSpotSummaryFromHourly(
      'DK2',
      Array.from({ length: 24 }, () => 0.7), // 0,70 ekskl. moms = 0,875 inkl. moms (< 0,89)
      { fetchedAt: '2026-12-01T00:00:00Z', source: 'fallback', recordCount: 24, periodDays: 14 },
    );
    const highSpot = buildSpotSummaryFromHourly(
      'DK2',
      Array.from({ length: 24 }, () => 0.8), // 0,80 ekskl. moms = 1,00 inkl. moms (> 0,89 -> +0,11 kr.)
      { fetchedAt: '2026-12-01T00:00:00Z', source: 'fallback', recordCount: 24, periodDays: 14 },
    );

    const liveLow = calculateHomeElectricityPrices(
      { ...DEFAULT_USER_INPUTS, energySurchargeMode: 'live', priceShockMultiplier: 1.0 },
      lowSpot,
      radiusDso,
    );
    expect(liveLow.cleverEnergySurchargePerKwh).toBe(0);

    const liveHigh = calculateHomeElectricityPrices(
      { ...DEFAULT_USER_INPUTS, energySurchargeMode: 'live', priceShockMultiplier: 1.0 },
      highSpot,
      radiusDso,
    );
    expect(liveHigh.cleverEnergySurchargePerKwh).toBeCloseTo(0.11, 5);

    const avg2026 = calculateHomeElectricityPrices(
      { ...DEFAULT_USER_INPUTS, energySurchargeMode: '2026-avg' },
      lowSpot,
      radiusDso,
    );
    expect(avg2026.cleverEnergySurchargePerKwh).toBeCloseTo(get2026HistoricalAverageSurcharge(), 5);

    const customMode = calculateHomeElectricityPrices(
      { ...DEFAULT_USER_INPUTS, energySurchargeMode: 'custom', customEnergySurcharge: 1.35 },
      lowSpot,
      radiusDso,
    );
    expect(customMode.cleverEnergySurchargePerKwh).toBeCloseTo(1.35, 5);
  });

  it('viser at 2028+ elafgiftsrefusion sænker prisen for refusionsberettigede udbydere', () => {
    const res2026 = calculateAll(
      { ...DEFAULT_USER_INPUTS, taxRegime: '2026-2027', homeChargingPct: 100 },
      spotDk2,
      radiusDso,
    );
    const res2028 = calculateAll(
      { ...DEFAULT_USER_INPUTS, taxRegime: '2028+', homeChargingPct: 100 },
      spotDk2,
      radiusDso,
    );

    const looad2026 = res2026.results.find((r) => r.id === 'looad')!;
    const looad2028 = res2028.results.find((r) => r.id === 'looad')!;
    const ownNoSub2028 = res2028.results.find((r) => r.id === 'own-spot-no-sub')!;

    // Looad har samme effektive strømpris efter refusion i 2028 som i 2026, mens egen boks uden refusion bliver dyrere i 2028+
    expect(Math.abs(looad2028.annualCost - looad2026.annualCost)).toBeLessThan(100);
    expect(ownNoSub2028.annualCost).toBeGreaterThan(looad2028.annualCost);
  });

  it('fordobler Clever One abonnement ved 2 elbiler i husstanden men beholder 1 hjemme-abonnement på konkurrenter', () => {
    const base = { ...DEFAULT_USER_INPUTS, energySurchargeMode: 'custom' as const, customEnergySurcharge: 0 };
    const oneEv = calculateAll({ ...base, twoEvs: false }, spotDk2, radiusDso);
    const twoEv = calculateAll(
      { ...base, twoEvs: true, secondEvKm: 15000 },
      spotDk2,
      radiusDso,
    );

    const cleverOneEv = oneEv.results.find((r) => r.id === 'clever-one-power')!;
    const cleverTwoEv = twoEv.results.find((r) => r.id === 'clever-one-power')!;
    expect(cleverTwoEv.annualCost - cleverOneEv.annualCost).toBeCloseTo(849 * 12, 2);

    const looadSub = twoEv.results
      .find((r) => r.id === 'looad')!
      .breakdown.find((b) => b.label.includes('Abonnement'))!;
    expect(looadSub.amount).toBe(19 * 12);
  });

  it('håndterer brugere uden hjemmelader korrekt', () => {
    const noHome = calculateAll(
      { ...DEFAULT_USER_INPUTS, hasHomeCharger: false, annualKm: 25000 },
      spotDk2,
      radiusDso,
    );

    expect(noHome.homeKwh).toBe(0);
    expect(noHome.results.some((r) => r.id === 'clever-one-own-el')).toBe(false);
    expect(noHome.results.some((r) => r.id === 'clever-one-no-box')).toBe(true);
    expect(noHome.results.some((r) => r.id === 'public-payg')).toBe(true);
  });

  it('mapper postnumre korrekt til DK1 og DK2 netselskaber', () => {
    expect(lookupPostcode('2100')?.priceArea).toBe('DK2');
    expect(lookupPostcode('4000')?.id).toBe('cerius');
    expect(lookupPostcode('8000')?.priceArea).toBe('DK1');
    expect(lookupPostcode('9000')?.id).toBe('n1');
  });

  it('aggregerer Energi Data Service 15-minutter records korrekt til 24-timers profil', () => {
    const records = Array.from({ length: 24 }, (_, hour) => ({
      TimeUTC: `2026-12-01T${String(hour).padStart(2, '0')}:00:00`,
      TimeDK: `2026-12-01T${String(hour).padStart(2, '0')}:00:00`,
      PriceArea: 'DK1',
      DayAheadPriceDKK: hour * 100, // 0 .. 2.3 kr./kWh
    }));

    const aggregated = aggregateEdsRecords('DK1', records);
    expect(aggregated).not.toBeNull();
    expect(aggregated!.source).toBe('live');
    expect(aggregated!.hourlyProfile[0]).toBeCloseTo(0, 5);
    expect(aggregated!.hourlyProfile[10]).toBeCloseTo(1.0, 5);
    expect(aggregated!.avg24hExVat).toBeCloseTo(1.15, 5);
  });

  it('genererer break-even serier for både km og udeladning', () => {
    const kmSeries = generateKmBreakEvenSeries(DEFAULT_USER_INPUTS, spotDk2, radiusDso);
    const pubSeries = generatePublicShareBreakEvenSeries(DEFAULT_USER_INPUTS, spotDk2, radiusDso);

    expect(kmSeries.length).toBeGreaterThan(10);
    expect(pubSeries.length).toBe(11);
    expect(pubSeries[0].xValue).toBe(0);
    expect(pubSeries[10].xValue).toBe(100);
  });

  it('bevarer alle indstillinger gennem URL-serialisering', () => {
    const custom = {
      ...DEFAULT_USER_INPUTS,
      annualKm: 32500,
      twoEvs: true,
      taxRegime: '2028+' as const,
      customCleverReimbursement: 2.15,
      energySurchargeMode: 'custom' as const,
      customEnergySurcharge: 1.35,
      workChargingPct: 30,
      workChargingPrice: 1.5,
      cleverSetupFee: 2499,
      hasHeatPumpOrSolarExemption: true,
    };
    const search = encodeInputsToSearch(custom);
    const decoded = decodeInputsFromSearch(search);
    expect(decoded).toEqual(custom);
  });

  it('genererer relevante AI-indsigter ud fra beregningsresultatet', () => {
    const summary = calculateAll(DEFAULT_USER_INPUTS, spotDk2, radiusDso);
    const insights = generateAiInsights(summary, DEFAULT_USER_INPUTS, radiusDso);

    expect(insights.length).toBeGreaterThanOrEqual(3);
    expect(insights.length).toBeLessThanOrEqual(4);
    expect(insights.some((i) => i.title.includes('Energitillæg'))).toBe(true);
  });

  it('indeholder 100+ unikke elbiler og understøtter multi-ord søgning', () => {
    expect(EV_PRESETS.length).toBeGreaterThanOrEqual(100);
    const ids = new Set(EV_PRESETS.map((ev) => ev.id));
    expect(ids.size).toBe(EV_PRESETS.length);
    expect(EV_PRESETS.every((ev) => ev.whPerKm >= 110 && ev.whPerKm <= 300)).toBe(true);

    expect(filterEvPresets('tesla y').some((ev) => ev.id === 'tesla-model-y')).toBe(true);
    expect(filterEvPresets('skoda').some((ev) => ev.id === 'skoda-elroq')).toBe(true);
    expect(filterEvPresets('id.7').some((ev) => ev.id === 'vw-id7')).toBe(true);
    expect(filterEvPresets('xpeng').length).toBeGreaterThanOrEqual(3);
    expect(filterEvPresets('kgm torres').some((ev) => ev.id === 'kgm-torres-evx')).toBe(true);
    expect(filterEvPresets('ssangyong').some((ev) => ev.id === 'kgm-torres-evx')).toBe(true);
  });

  it('håndterer ladning på arbejdspladsen og afskrivning af Clever-oprettelse korrekt', () => {
    const withWork = calculateAll(
      {
        ...DEFAULT_USER_INPUTS,
        homeChargingPct: 60,
        workChargingPct: 40,
        workChargingPrice: 0,
      },
      spotDk2,
      radiusDso,
    );
    expect(withWork.homeKwh + withWork.workKwh + withWork.publicKwh).toBeCloseTo(
      withWork.totalAnnualKwh,
      4,
    );
    expect(withWork.publicKwh).toBeCloseTo(0, 4);

    const noSetup = calculateAll({ ...DEFAULT_USER_INPUTS, cleverSetupFee: 0 }, spotDk2, radiusDso);
    const withSetup = calculateAll(
      {
        ...DEFAULT_USER_INPUTS,
        cleverSetupFee: 2500,
        chargerAmortizationYears: 5,
        homeChargingPct: 50,
      },
      spotDk2,
      radiusDso,
    );
    const noSetupClever = noSetup.results.find((r) => r.id === 'clever-one-power')!;
    const withSetupClever = withSetup.results.find((r) => r.id === 'clever-one-power')!;
    expect(withSetupClever.annualCost - noSetupClever.annualCost).toBeCloseTo(500, 2);

    const noBoxNoSetup = noSetup.results.find((r) => r.id === 'clever-one-no-box');
    const noBoxWithSetup = withSetup.results.find((r) => r.id === 'clever-one-no-box');
    if (noBoxNoSetup && noBoxWithSetup) {
      expect(noBoxWithSetup.annualCost).toBeCloseTo(noBoxNoSetup.annualCost, 2);
    }
  });

  it('beregner eksakt break-even og formaterer Facebook-opsummering', () => {
    const metrics = findBreakEvenMetrics(DEFAULT_USER_INPUTS, spotDk2, radiusDso);
    expect(metrics.publicShareBreakEven).not.toBeNull();
    expect(metrics.publicShareBreakEven!).toBeGreaterThan(0);
    expect(metrics.publicShareBreakEven!).toBeLessThanOrEqual(100);

    const summary = calculateAll(DEFAULT_USER_INPUTS, spotDk2, radiusDso);
    const text = buildShareSummaryText(
      summary,
      DEFAULT_USER_INPUTS,
      'https://clever-thinking.bennetsen.dk/',
    );
    expect(text).toContain('Clever Thinking');
    expect(text).toContain('Billigst:');
    expect(text).toContain('https://clever-thinking.bennetsen.dk/');
  });
});
