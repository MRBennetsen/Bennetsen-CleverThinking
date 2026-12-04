import { Sparkles } from 'lucide-react';
import { DEFAULT_USER_INPUTS } from '../engine/calculator';
import type { UserInputs } from '../engine/types';

export interface QuickScenario {
  id: string;
  label: string;
  patch: Partial<UserInputs>;
}

export const QUICK_SCENARIOS: QuickScenario[] = [
  {
    id: 'commuter',
    label: 'Typisk pendler (20.000 km)',
    patch: {
      hasHomeCharger: true,
      annualKm: 20000,
      homeChargingPct: 85,
      workChargingPct: 0,
      chargingHabit: 'night',
      twoEvs: false,
      solarOffsetPct: 0,
    },
  },
  {
    id: 'apartment',
    label: 'Lejlighed (uden hjemmelader)',
    patch: {
      hasHomeCharger: false,
      annualKm: 18000,
      homeChargingPct: 0,
      workChargingPct: 0,
      twoEvs: false,
      solarOffsetPct: 0,
    },
  },
  {
    id: 'highway-sales',
    label: 'Sælger på motorvej (40.000 km)',
    patch: {
      hasHomeCharger: true,
      annualKm: 40000,
      homeChargingPct: 55,
      workChargingPct: 0,
      chargingHabit: 'mixed',
      twoEvs: false,
      solarOffsetPct: 0,
    },
  },
  {
    id: 'two-evs-solar',
    label: '2 elbiler + solceller',
    patch: {
      hasHomeCharger: true,
      annualKm: 22000,
      twoEvs: true,
      secondEvKm: 14000,
      homeChargingPct: 90,
      workChargingPct: 0,
      solarOffsetPct: 35,
      chargingHabit: 'night',
    },
  },
  {
    id: 'work-free',
    label: 'Gratis ladning på job (40%)',
    patch: {
      hasHomeCharger: true,
      annualKm: 22000,
      homeChargingPct: 50,
      workChargingPct: 40,
      workChargingPrice: 0,
      twoEvs: false,
      solarOffsetPct: 0,
      chargingHabit: 'night',
    },
  },
];

interface QuickScenariosProps {
  inputs: UserInputs;
  onApply: (nextInputs: UserInputs) => void;
}

export function QuickScenarios({ inputs, onApply }: QuickScenariosProps) {
  const isScenarioActive = (patch: Partial<UserInputs>): boolean =>
    (Object.keys(patch) as (keyof UserInputs)[]).every(
      (key) => inputs[key] === patch[key],
    );

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#9c9c9c] mr-1">
        <Sparkles className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
        Prøv et scenarie:
      </span>
      {QUICK_SCENARIOS.map((scenario) => {
        const active = isScenarioActive(scenario.patch);
        return (
          <button
            key={scenario.id}
            type="button"
            onClick={() =>
              onApply({
                ...DEFAULT_USER_INPUTS,
                evPresetId: inputs.evPresetId,
                whPerKm: inputs.whPerKm,
                postcode: inputs.postcode,
                dsoId: inputs.dsoId,
                taxRegime: inputs.taxRegime,
                energySurchargeMode: inputs.energySurchargeMode,
                customEnergySurcharge: inputs.customEnergySurcharge,
                ...scenario.patch,
              })
            }
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              active
                ? 'bg-[#0078d4] border-[#0078d4] text-white shadow-sm shadow-[#0078d4]/30'
                : 'cv-pill hover:border-[#0078d4]'
            }`}
          >
            {scenario.label}
          </button>
        );
      })}
    </div>
  );
}
