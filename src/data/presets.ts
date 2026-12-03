import type { EvPreset } from '../engine/types';

export const EV_PRESETS: EvPreset[] = [
  { id: 'tesla-model-y', name: 'Tesla Model Y (RWD / LR)', whPerKm: 168, note: 'Meget effektiv SUV' },
  { id: 'vw-id4', name: 'Volkswagen ID.4', whPerKm: 180, note: 'Typisk familie-SUV' },
  { id: 'skoda-enyaq', name: 'Skoda Enyaq iV', whPerKm: 178, note: 'Populær dansk pendlerbil' },
  { id: 'volvo-ex30', name: 'Volvo EX30', whPerKm: 172, note: 'Kompakt crossover' },
  { id: 'kia-ev3', name: 'Kia EV3', whPerKm: 162, note: 'Effektiv kompakt SUV' },
  { id: 'hyundai-ioniq5', name: 'Hyundai Ioniq 5', whPerKm: 185, note: 'Hurtigoplader, lidt højere forbrug' },
  { id: 'polestar-2', name: 'Polestar 2', whPerKm: 176, note: 'Fastback' },
  { id: 'audi-q4', name: 'Audi Q4 e-tron', whPerKm: 185, note: 'Mellemklasse SUV' },
  { id: 'byd-atto3', name: 'BYD Atto 3', whPerKm: 175, note: 'Kompakt SUV' },
  { id: 'renault-megane', name: 'Renault Megane E-Tech', whPerKm: 165, note: 'Let og effektiv' },
  { id: 'custom', name: 'Brugerdefineret forbrug', whPerKm: 180, note: 'Indtast selv Wh/km' },
];
