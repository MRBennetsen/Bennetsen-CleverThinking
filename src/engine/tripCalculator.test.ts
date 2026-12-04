import { describe, expect, it } from 'vitest';
import { buildTripShareText, calculateTrip, DEFAULT_TRIP_INPUTS } from './tripCalculator';
import { decodeTripInputsFromSearch, encodeTripInputsToSearch } from './tripUrlState';

describe('Clever Thinking Trip Planner', () => {
  it('gør eksisterende Clever One billigst på 100% Danmark-tur', () => {
    const dkTrip = calculateTrip({
      ...DEFAULT_TRIP_INPUTS,
      totalDistanceKm: 900,
      dkSharePct: 100,
      alreadyHasCleverOne: true,
    });

    expect(dkTrip.abroadFastChargeKwh).toBe(0);
    expect(dkTrip.winner.id).toBe('clever-one');
  });

  it('viser at IONITY Power / Hybrid / Tesla slår Ad-hoc og Clever roaming på Europatur', () => {
    const italyTrip = calculateTrip({
      ...DEFAULT_TRIP_INPUTS,
      totalDistanceKm: 2900,
      dkSharePct: 12,
      abroadRegion: 'south-europe',
      alreadyHasCleverOne: false,
      isTeslaCar: false,
    });

    expect(italyTrip.winner.id).not.toBe('ad-hoc');
    expect(italyTrip.winner.id).not.toBe('clever-one');
    expect(italyTrip.winner.totalCost).toBeLessThan(italyTrip.adHocStrategy!.totalCost);
    expect(italyTrip.winner.totalCost).toBeLessThan(italyTrip.cleverStrategy!.totalCost);

    const cleverOwnerTrip = calculateTrip({
      ...DEFAULT_TRIP_INPUTS,
      totalDistanceKm: 2900,
      dkSharePct: 12,
      abroadRegion: 'south-europe',
      alreadyHasCleverOne: true,
    });
    expect(cleverOwnerTrip.results.some((r) => r.id === 'hybrid-clever-ionity')).toBe(true);
    expect(cleverOwnerTrip.winner.id).toBe('hybrid-clever-ionity');
  });

  it('giver Tesla-ejere 0 kr. i medlemskab på Supercharger mens andre betaler 75 kr.', () => {
    const nonTesla = calculateTrip({ ...DEFAULT_TRIP_INPUTS, isTeslaCar: false });
    const teslaOwner = calculateTrip({ ...DEFAULT_TRIP_INPUTS, isTeslaCar: true });

    const nonTeslaPass = nonTesla.results.find((r) => r.id === 'tesla-supercharger')!.passFee;
    const teslaPass = teslaOwner.results.find((r) => r.id === 'tesla-supercharger')!.passFee;

    expect(nonTeslaPass).toBe(75);
    expect(teslaPass).toBe(0);
  });

  it('øger reelt forbrug og antal ladestop markant med tagboks, vinter og 140 km/t', () => {
    const calmSummer = calculateTrip({
      ...DEFAULT_TRIP_INPUTS,
      highwaySpeed: '110',
      loadExtra: 'none',
      season: 'summer',
    });
    const fastWinterRoofbox = calculateTrip({
      ...DEFAULT_TRIP_INPUTS,
      highwaySpeed: '140',
      loadExtra: 'roofbox',
      season: 'winter',
    });

    expect(fastWinterRoofbox.effectiveWhPerKm).toBeGreaterThan(calmSummer.effectiveWhPerKm);
    expect(fastWinterRoofbox.estimatedStops).toBeGreaterThan(calmSummer.estimatedStops);
  });

  it('bevarer alle Trip Planner indstillinger gennem URL-serialisering og formaterer delingstekst', () => {
    const custom = {
      ...DEFAULT_TRIP_INPUTS,
      routePresetId: 'austria-ski',
      totalDistanceKm: 2300,
      dkSharePct: 15,
      abroadRegion: 'south-europe' as const,
      highwaySpeed: '140' as const,
      loadExtra: 'roofbox' as const,
      season: 'winter' as const,
      alreadyHasCleverOne: true,
      isTeslaCar: true,
      destinationChargeKwh: 80,
    };

    const search = encodeTripInputsToSearch(custom);
    const decoded = decodeTripInputsFromSearch(search);
    expect(decoded).toEqual(custom);

    const summary = calculateTrip(custom);
    const shareText = buildTripShareText(
      summary,
      custom,
      'https://clever-thinking.bennetsen.dk/trip-planner',
    );
    expect(shareText).toContain('Bilferie');
    expect(shareText).toContain('Billigste strategi:');
  });
});
