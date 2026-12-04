import type { EvPreset } from '../engine/types';

export const EV_PRESETS: EvPreset[] = [
  // Tesla
  { id: 'tesla-model-3-rwd', brand: 'Tesla', name: 'Tesla Model 3 (RWD Highland)', whPerKm: 145, note: 'Ekstremt effektiv sedan' },
  { id: 'tesla-model-3-lr', brand: 'Tesla', name: 'Tesla Model 3 Long Range AWD', whPerKm: 156, note: 'Lang rækkevidde sedan' },
  { id: 'tesla-model-y', brand: 'Tesla', name: 'Tesla Model Y (RWD / LR)', whPerKm: 168, note: 'Danmarks mest solgte SUV' },
  { id: 'tesla-model-y-perf', brand: 'Tesla', name: 'Tesla Model Y Performance', whPerKm: 182, note: 'Sporty SUV med brede dæk' },
  { id: 'tesla-model-s', brand: 'Tesla', name: 'Tesla Model S', whPerKm: 185, note: 'Stor luksussedan' },
  { id: 'tesla-model-x', brand: 'Tesla', name: 'Tesla Model X', whPerKm: 215, note: 'Stor 6/7-personers SUV' },

  // Volkswagen
  { id: 'vw-id3', brand: 'Volkswagen', name: 'Volkswagen ID.3', whPerKm: 162, note: 'Kompakt hatchback' },
  { id: 'vw-id4', brand: 'Volkswagen', name: 'Volkswagen ID.4', whPerKm: 180, note: 'Typisk familie-SUV' },
  { id: 'vw-id5', brand: 'Volkswagen', name: 'Volkswagen ID.5', whPerKm: 176, note: 'Coupé-SUV' },
  { id: 'vw-id7', brand: 'Volkswagen', name: 'Volkswagen ID.7 / Tourer', whPerKm: 165, note: 'Aerodynamisk firmabil' },
  { id: 'vw-id-buzz', brand: 'Volkswagen', name: 'Volkswagen ID. Buzz', whPerKm: 215, note: 'Stor familie-MPV' },

  // Skoda
  { id: 'skoda-elroq', brand: 'Skoda', name: 'Skoda Elroq', whPerKm: 168, note: 'Kompakt SUV' },
  { id: 'skoda-enyaq', brand: 'Skoda', name: 'Skoda Enyaq iV', whPerKm: 178, note: 'Populær dansk pendlerbil' },
  { id: 'skoda-enyaq-coupe', brand: 'Skoda', name: 'Skoda Enyaq Coupé', whPerKm: 172, note: 'Lidt lavere luftmodstand' },

  // Audi
  { id: 'audi-q4', brand: 'Audi', name: 'Audi Q4 e-tron', whPerKm: 185, note: 'Mellemklasse SUV' },
  { id: 'audi-q6', brand: 'Audi', name: 'Audi Q6 e-tron', whPerKm: 186, note: 'Ny 800V mellemklasse SUV' },
  { id: 'audi-q8', brand: 'Audi', name: 'Audi Q8 e-tron', whPerKm: 225, note: 'Stor luksus-SUV' },
  { id: 'audi-a6', brand: 'Audi', name: 'Audi A6 Sportback / Avant e-tron', whPerKm: 162, note: 'Effektiv 800V firmabil' },

  // Cupra
  { id: 'cupra-born', brand: 'Cupra', name: 'Cupra Born', whPerKm: 164, note: 'Sporty kompakt elbil' },
  { id: 'cupra-tavascan', brand: 'Cupra', name: 'Cupra Tavascan', whPerKm: 180, note: 'Sporty coupé-SUV' },

  // Volvo
  { id: 'volvo-ex30', brand: 'Volvo', name: 'Volvo EX30', whPerKm: 172, note: 'Kompakt crossover' },
  { id: 'volvo-ex40', brand: 'Volvo', name: 'Volvo EX40 (XC40)', whPerKm: 188, note: 'Klassisk mellemklasse SUV' },
  { id: 'volvo-ec40', brand: 'Volvo', name: 'Volvo EC40 (C40)', whPerKm: 182, note: 'Crossover coupé' },
  { id: 'volvo-ex90', brand: 'Volvo', name: 'Volvo EX90', whPerKm: 218, note: 'Stor 7-personers flagskibs-SUV' },

  // Polestar
  { id: 'polestar-2', brand: 'Polestar', name: 'Polestar 2', whPerKm: 176, note: 'Skandinavisk fastback' },
  { id: 'polestar-3', brand: 'Polestar', name: 'Polestar 3', whPerKm: 208, note: 'Stor performance SUV' },
  { id: 'polestar-4', brand: 'Polestar', name: 'Polestar 4', whPerKm: 185, note: 'SUV-coupé uden bagrude' },

  // BMW
  { id: 'bmw-ix1', brand: 'BMW', name: 'BMW iX1', whPerKm: 180, note: 'Kompakt premium SUV' },
  { id: 'bmw-ix2', brand: 'BMW', name: 'BMW iX2', whPerKm: 176, note: 'Coupé-udgave af iX1' },
  { id: 'bmw-ix3', brand: 'BMW', name: 'BMW iX3', whPerKm: 188, note: 'Klassisk mellemklasse SUV' },
  { id: 'bmw-i4', brand: 'BMW', name: 'BMW i4 (eDrive35 / 40)', whPerKm: 168, note: 'Sporty gran coupé' },
  { id: 'bmw-i5', brand: 'BMW', name: 'BMW i5 (Sedan / Touring)', whPerKm: 182, note: 'Business-klasse' },
  { id: 'bmw-ix', brand: 'BMW', name: 'BMW iX', whPerKm: 210, note: 'Stor luksus-SUV' },

  // Mercedes-Benz
  { id: 'mercedes-eqa', brand: 'Mercedes-Benz', name: 'Mercedes-Benz EQA', whPerKm: 176, note: 'Kompakt SUV' },
  { id: 'mercedes-eqb', brand: 'Mercedes-Benz', name: 'Mercedes-Benz EQB', whPerKm: 186, note: 'Plads til op til 7 personer' },
  { id: 'mercedes-eqe', brand: 'Mercedes-Benz', name: 'Mercedes-Benz EQE Sedan', whPerKm: 175, note: 'Aerodynamisk sedan' },
  { id: 'mercedes-eqe-suv', brand: 'Mercedes-Benz', name: 'Mercedes-Benz EQE SUV', whPerKm: 206, note: 'Stor komfort-SUV' },
  { id: 'mercedes-eqs', brand: 'Mercedes-Benz', name: 'Mercedes-Benz EQS', whPerKm: 192, note: 'Luksus-flagskib' },

  // Hyundai
  { id: 'hyundai-inster', brand: 'Hyundai', name: 'Hyundai Inster', whPerKm: 150, note: 'Mikro-SUV til by & pendling' },
  { id: 'hyundai-kona', brand: 'Hyundai', name: 'Hyundai Kona Electric', whPerKm: 162, note: 'Meget økonomisk crossover' },
  { id: 'hyundai-ioniq5', brand: 'Hyundai', name: 'Hyundai Ioniq 5', whPerKm: 185, note: '800V hurtigoplader' },
  { id: 'hyundai-ioniq6', brand: 'Hyundai', name: 'Hyundai Ioniq 6', whPerKm: 154, note: 'Ultrastrømlinet sedan' },

  // Kia
  { id: 'kia-ev3', brand: 'Kia', name: 'Kia EV3', whPerKm: 162, note: 'Effektiv kompakt SUV' },
  { id: 'kia-niro', brand: 'Kia', name: 'Kia Niro EV', whPerKm: 166, note: 'Pålidelig pendlerbil' },
  { id: 'kia-ev6', brand: 'Kia', name: 'Kia EV6', whPerKm: 180, note: '800V crossover' },
  { id: 'kia-ev9', brand: 'Kia', name: 'Kia EV9', whPerKm: 222, note: 'Stor 6/7-personers SUV' },

  // Renault
  { id: 'renault-5', brand: 'Renault', name: 'Renault 5 E-Tech', whPerKm: 155, note: 'Kompakt retro-elbil' },
  { id: 'renault-megane', brand: 'Renault', name: 'Renault Megane E-Tech', whPerKm: 165, note: 'Let og effektiv' },
  { id: 'renault-scenic', brand: 'Renault', name: 'Renault Scenic E-Tech', whPerKm: 174, note: 'Familiebil med lang rækkevidde' },

  // Peugeot
  { id: 'peugeot-e208', brand: 'Peugeot', name: 'Peugeot e-208', whPerKm: 156, note: 'Lille bybil' },
  { id: 'peugeot-e2008', brand: 'Peugeot', name: 'Peugeot e-2008', whPerKm: 170, note: 'Kompakt crossover' },
  { id: 'peugeot-e308', brand: 'Peugeot', name: 'Peugeot e-308 / SW', whPerKm: 160, note: 'Stationcar / hatchback' },
  { id: 'peugeot-e3008', brand: 'Peugeot', name: 'Peugeot E-3008', whPerKm: 182, note: 'Fastback SUV' },
  { id: 'peugeot-e5008', brand: 'Peugeot', name: 'Peugeot E-5008', whPerKm: 194, note: '7-personers SUV' },

  // Citroën & Opel
  { id: 'citroen-ec3', brand: 'Citroën', name: 'Citroën ë-C3', whPerKm: 165, note: 'Prisvenlig minibil' },
  { id: 'citroen-ec4', brand: 'Citroën', name: 'Citroën ë-C4', whPerKm: 168, note: 'Komfortabel kompaktbil' },
  { id: 'opel-corsa', brand: 'Opel', name: 'Opel Corsa Electric', whPerKm: 158, note: 'Kompakt pendlerbil' },
  { id: 'opel-astra', brand: 'Opel', name: 'Opel Astra Electric / Sports Tourer', whPerKm: 162, note: 'Fås som stationcar' },

  // Ford
  { id: 'ford-explorer', brand: 'Ford', name: 'Ford Explorer EV', whPerKm: 178, note: 'Mellemklasse SUV' },
  { id: 'ford-capri', brand: 'Ford', name: 'Ford Capri EV', whPerKm: 174, note: 'Coupé-SUV' },
  { id: 'ford-mach-e', brand: 'Ford', name: 'Ford Mustang Mach-E', whPerKm: 192, note: 'Sporty crossover' },

  // BYD
  { id: 'byd-dolphin', brand: 'BYD', name: 'BYD Dolphin', whPerKm: 162, note: 'Kompakt hatchback' },
  { id: 'byd-atto3', brand: 'BYD', name: 'BYD Atto 3', whPerKm: 175, note: 'Populær kompakt SUV' },
  { id: 'byd-seal', brand: 'BYD', name: 'BYD Seal', whPerKm: 168, note: 'Sporty sedan' },
  { id: 'byd-seal-u', brand: 'BYD', name: 'BYD Seal U', whPerKm: 194, note: 'Rummelig familie-SUV' },
  { id: 'byd-sealion7', brand: 'BYD', name: 'BYD Sealion 7', whPerKm: 198, note: 'Performance SUV-coupé' },

  // MG
  { id: 'mg4', brand: 'MG', name: 'MG4 Electric', whPerKm: 164, note: 'Prisvenlig baghjulstrækker' },
  { id: 'mg5', brand: 'MG', name: 'MG5 Electric', whPerKm: 175, note: 'Praktisk stationcar' },
  { id: 'mg-zs', brand: 'MG', name: 'MG ZS EV', whPerKm: 182, note: 'Kompakt budget-SUV' },

  // XPENG
  { id: 'xpeng-g6', brand: 'XPENG', name: 'XPENG G6', whPerKm: 176, note: '800V coupé-SUV' },
  { id: 'xpeng-g9', brand: 'XPENG', name: 'XPENG G9', whPerKm: 205, note: 'Stor 800V luksus-SUV' },
  { id: 'xpeng-p7', brand: 'XPENG', name: 'XPENG P7', whPerKm: 178, note: 'Sporty sedan' },

  // Nissan, Toyota, Porsche, Mini, Fiat, Dacia
  { id: 'nissan-leaf', brand: 'Nissan', name: 'Nissan Leaf', whPerKm: 172, note: 'Klassisk elbil' },
  { id: 'nissan-ariya', brand: 'Nissan', name: 'Nissan Ariya', whPerKm: 188, note: 'Komfortabel SUV' },
  { id: 'toyota-bz4x', brand: 'Toyota', name: 'Toyota bZ4X', whPerKm: 186, note: 'Mellemklasse SUV' },
  { id: 'porsche-taycan', brand: 'Porsche', name: 'Porsche Taycan', whPerKm: 202, note: 'Sportsvogn / Cross Turismo' },
  { id: 'porsche-macan', brand: 'Porsche', name: 'Porsche Macan Electric', whPerKm: 194, note: '800V sport-SUV' },
  { id: 'mini-cooper', brand: 'Mini', name: 'Mini Cooper Electric', whPerKm: 154, note: 'Kompakt by-ikon' },
  { id: 'fiat-500e', brand: 'Fiat', name: 'Fiat 500e', whPerKm: 146, note: 'Lille bybil' },
  { id: 'dacia-spring', brand: 'Dacia', name: 'Dacia Spring', whPerKm: 138, note: 'Ultralet bybil' },

  // KGM (tidl. SsangYong)
  { id: 'kgm-torres-evx', brand: 'KGM', name: 'KGM Torres EVX', whPerKm: 187, note: 'Rummelig familie-SUV (tidl. SsangYong)' },

  // Smart & Zeekr
  { id: 'smart-1', brand: 'Smart', name: 'Smart #1', whPerKm: 174, note: 'Kompakt SUV' },
  { id: 'smart-3', brand: 'Smart', name: 'Smart #3', whPerKm: 170, note: 'Sporty crossover coupé' },
  { id: 'smart-5', brand: 'Smart', name: 'Smart #5', whPerKm: 192, note: 'Stor 800V SUV' },
  { id: 'zeekr-x', brand: 'Zeekr', name: 'Zeekr X', whPerKm: 173, note: 'Kompakt premium SUV' },
  { id: 'zeekr-001', brand: 'Zeekr', name: 'Zeekr 001', whPerKm: 182, note: 'Shooting brake med lang rækkevidde' },
  { id: 'zeekr-7x', brand: 'Zeekr', name: 'Zeekr 7X', whPerKm: 186, note: '800V familie-SUV' },

  // NIO & Hongqi
  { id: 'nio-et5', brand: 'NIO', name: 'NIO ET5 / ET5 Touring', whPerKm: 184, note: 'Fås som stationcar' },
  { id: 'nio-el6', brand: 'NIO', name: 'NIO EL6', whPerKm: 204, note: 'Mellemklasse SUV med batteriskift' },
  { id: 'hongqi-ehs9', brand: 'Hongqi', name: 'Hongqi E-HS9', whPerKm: 245, note: 'Stor 6/7-personers luksus-SUV' },
  { id: 'hongqi-ehs7', brand: 'Hongqi', name: 'Hongqi EHS7', whPerKm: 196, note: '800V mellemklasse SUV' },

  // Øvrige mærker i Danmark
  { id: 'jeep-avenger', brand: 'Jeep', name: 'Jeep Avenger Electric', whPerKm: 158, note: 'Kompakt crossover' },
  { id: 'subaru-solterra', brand: 'Subaru', name: 'Subaru Solterra', whPerKm: 190, note: 'AWD mellemklasse SUV' },
  { id: 'mazda-mx30', brand: 'Mazda', name: 'Mazda MX-30', whPerKm: 178, note: 'Kompakt by-crossover' },
  { id: 'mazda-6e', brand: 'Mazda', name: 'Mazda 6e', whPerKm: 164, note: 'Strømlinet liftback' },
  { id: 'honda-eny1', brand: 'Honda', name: 'Honda e:Ny1', whPerKm: 182, note: 'Kompakt SUV' },
  { id: 'lexus-rz450e', brand: 'Lexus', name: 'Lexus RZ 450e', whPerKm: 196, note: 'Premium AWD SUV' },
  { id: 'leapmotor-t03', brand: 'Leapmotor', name: 'Leapmotor T03', whPerKm: 144, note: 'Prisvenlig bybil' },
  { id: 'leapmotor-c10', brand: 'Leapmotor', name: 'Leapmotor C10', whPerKm: 185, note: 'Rummelig familie-SUV' },
  { id: 'omoda-e5', brand: 'Omoda', name: 'Omoda E5', whPerKm: 176, note: 'Kompakt SUV' },
  { id: 'maxus-euniq6', brand: 'Maxus', name: 'Maxus Euniq 6', whPerKm: 205, note: 'Stor familie-SUV' },
  { id: 'maxus-mifa9', brand: 'Maxus', name: 'Maxus MIFA 9', whPerKm: 235, note: '7-personers el-MPV' },
  { id: 'voyah-free', brand: 'Voyah', name: 'Voyah Free', whPerKm: 215, note: 'Stor 4WD luksus-SUV' },

  // Custom
  { id: 'custom', brand: 'Brugerdefineret', name: 'Brugerdefineret forbrug', whPerKm: 180, note: 'Indtast selv Wh/km med slideren' },
];

export function filterEvPresets(query: string): EvPreset[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return EV_PRESETS;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return EV_PRESETS.filter((ev) => {
    const haystack = `${ev.brand} ${ev.name} ${ev.note}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}
