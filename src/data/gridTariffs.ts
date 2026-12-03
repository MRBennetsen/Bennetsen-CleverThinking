import type { GridTariff } from '../engine/types';

export const GRID_TARIFFS: GridTariff[] = [
  {
    id: 'radius',
    name: 'Radius Elnet',
    priceArea: 'DK2',
    regionLabel: 'København, Nordsjælland & Østsjælland',
    low: 0.14,
    high: 0.42,
    peak: 1.26,
    weightedAvg: 0.46,
  },
  {
    id: 'cerius',
    name: 'Cerius',
    priceArea: 'DK2',
    regionLabel: 'Midt-, Vest- & Sydsjælland, Lolland-Falster',
    low: 0.15,
    high: 0.45,
    peak: 1.35,
    weightedAvg: 0.49,
  },
  {
    id: 'n1',
    name: 'N1',
    priceArea: 'DK1',
    regionLabel: 'Vest-, Midt- & Nordjylland, Sydjylland',
    low: 0.16,
    high: 0.48,
    peak: 1.44,
    weightedAvg: 0.52,
  },
  {
    id: 'konstant',
    name: 'Konstant Net',
    priceArea: 'DK1',
    regionLabel: 'Aarhus, Djursland & Østjylland',
    low: 0.13,
    high: 0.39,
    peak: 1.17,
    weightedAvg: 0.43,
  },
  {
    id: 'trefor',
    name: 'TREFOR El-Net',
    priceArea: 'DK1',
    regionLabel: 'Trekantområdet (Kolding, Vejle, Fredericia)',
    low: 0.14,
    high: 0.41,
    peak: 1.23,
    weightedAvg: 0.45,
  },
  {
    id: 'vores-elnet',
    name: 'Vores Elnet',
    priceArea: 'DK1',
    regionLabel: 'Fyn & Øer',
    low: 0.14,
    high: 0.42,
    peak: 1.26,
    weightedAvg: 0.46,
  },
  {
    id: 'dinel',
    name: 'DinEL',
    priceArea: 'DK1',
    regionLabel: 'Horsens, Odder & Midtjylland',
    low: 0.13,
    high: 0.38,
    peak: 1.14,
    weightedAvg: 0.42,
  },
  {
    id: 'dk1-default',
    name: 'Standard DK1 (Vest for Storebælt)',
    priceArea: 'DK1',
    regionLabel: 'Jylland & Fyn (gennemsnit)',
    low: 0.15,
    high: 0.43,
    peak: 1.29,
    weightedAvg: 0.47,
  },
  {
    id: 'dk2-default',
    name: 'Standard DK2 (Øst for Storebælt)',
    priceArea: 'DK2',
    regionLabel: 'Sjælland & Øer (gennemsnit)',
    low: 0.15,
    high: 0.43,
    peak: 1.29,
    weightedAvg: 0.47,
  },
];

export function getDsoById(dsoId: string): GridTariff {
  return GRID_TARIFFS.find((d) => d.id === dsoId) ?? GRID_TARIFFS[0];
}

export function lookupPostcode(rawPostcode: string): GridTariff | null {
  const cleaned = rawPostcode.trim();
  if (!/^\d{4}$/.test(cleaned)) {
    return null;
  }

  const num = Number(cleaned);
  if (num < 1000 || num > 9999) {
    return null;
  }

  // Bornholm (3700-3799) er DK2
  if (num >= 3700 && num <= 3799) {
    return getDsoById('dk2-default');
  }

  // Storkøbenhavn & Nordsjælland (1000-3699) -> Radius
  if (num >= 1000 && num <= 3699) {
    return getDsoById('radius');
  }

  // Øvrige Sjælland, Lolland-Falster (4000-4999) -> Cerius
  if (num >= 4000 && num <= 4999) {
    return getDsoById('cerius');
  }

  // Fyn & øer (5000-5999) -> Vores Elnet
  if (num >= 5000 && num <= 5999) {
    return getDsoById('vores-elnet');
  }

  // Trekantområdet (6000-6199, 7000-7199) -> TREFOR
  if ((num >= 6000 && num <= 6199) || (num >= 7000 && num <= 7199)) {
    return getDsoById('trefor');
  }

  // Aarhus, Østjylland (8000-8699) -> Konstant / DinEL
  if (num >= 8700 && num <= 8799) {
    return getDsoById('dinel');
  }
  if (num >= 8000 && num <= 8699) {
    return getDsoById('konstant');
  }

  // Resten af Jylland (6200-6999, 7200-7999, 8800-9999) -> N1
  return getDsoById('n1');
}
