import { Car, Home, MapPin, MoonStar, PlugZap } from 'lucide-react';
import { GRID_TARIFFS, lookupPostcode } from '../data/gridTariffs';
import { EV_PRESETS } from '../data/presets';
import type { ChargingHabit, GridTariff, UserInputs } from '../engine/types';
import { formatInt } from '../utils/format';
import { EvSearchPicker } from './EvSearchPicker';

interface QuickInputsProps {
  inputs: UserInputs;
  dso: GridTariff;
  onChange: (patch: Partial<UserInputs>) => void;
}

const HABITS: { id: ChargingHabit; title: string; subtitle: string }[] = [
  { id: 'night', title: 'Smart nat (00–06)', subtitle: 'Laveste spot & tarif' },
  { id: 'mixed', title: 'Blandet døgn', subtitle: '50% nat · 35% dag · 15% spids' },
  { id: 'peak', title: 'Efter arbejde (17–21)', subtitle: 'Dyreste kogespids' },
];

export function QuickInputs({ inputs, dso, onChange }: QuickInputsProps) {
  const handlePresetChange = (presetId: string) => {
    const found = EV_PRESETS.find((p) => p.id === presetId);
    if (found && presetId !== 'custom') {
      onChange({ evPresetId: presetId, whPerKm: found.whPerKm });
    } else {
      onChange({ evPresetId: 'custom' });
    }
  };

  const handlePostcodeChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 4);
    const matched = lookupPostcode(digitsOnly);
    if (matched) {
      onChange({ postcode: digitsOnly, dsoId: matched.id });
    } else {
      onChange({ postcode: digitsOnly });
    }
  };

  return (
    <section className="cv-card rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <PlugZap className="h-4 w-4 text-[#0078d4] dark:text-[#3898ff]" />
          Din hverdag & bil
          <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
            (Core Inputs)
          </span>
        </h2>
        <span className="text-[11px] px-2 py-0.5 rounded-full cv-pill font-medium">30 sek.</span>
      </div>

      {/* Hjemmelader toggle */}
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-2">
          Kan du få egen ladeboks derhjemme?
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange({ hasHomeCharger: true })}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
              inputs.hasHomeCharger
                ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c] hover:border-slate-300 dark:hover:border-[#444444]'
            }`}
          >
            <Home className="h-4 w-4" />
            Ja, hjemmelader
          </button>
          <button
            type="button"
            onClick={() => onChange({ hasHomeCharger: false })}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
              !inputs.hasHomeCharger
                ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c] hover:border-slate-300 dark:hover:border-[#444444]'
            }`}
          >
            <PlugZap className="h-4 w-4" />
            Nej, kun ude
          </button>
        </div>
      </div>

      {/* Bil & forbrug */}
      <div className="space-y-2.5">
        <label
          htmlFor="ev-preset"
          className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]"
        >
          <span className="flex items-center gap-1.5">
            <Car className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
            Bilmodel & forbrug
          </span>
          <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
            {inputs.whPerKm} Wh/km ({(1000 / inputs.whPerKm).toFixed(1)} km/kWh)
          </span>
        </label>
        <EvSearchPicker
          selectedId={inputs.evPresetId}
          whPerKm={inputs.whPerKm}
          onSelect={handlePresetChange}
        />
        <input
          type="range"
          min={130}
          max={250}
          step={2}
          value={inputs.whPerKm}
          aria-label="Energiforbrug i Wh/km"
          onChange={(e) =>
            onChange({ evPresetId: 'custom', whPerKm: Number(e.target.value) })
          }
          className="w-full cursor-pointer"
        />
      </div>

      {/* Årlige kilometer */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]">
          <span>Årligt kørselsbehov</span>
          <span className="tabular-nums text-sm font-bold text-slate-900 dark:text-white">
            {formatInt(inputs.annualKm)} km/år
          </span>
        </div>
        <input
          type="range"
          min={5000}
          max={50000}
          step={1000}
          value={inputs.annualKm}
          aria-label="Årlige kilometer"
          onChange={(e) => onChange({ annualKm: Number(e.target.value) })}
          className="w-full cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
          <span>5.000 km</span>
          <span>20.000 km</span>
          <span>35.000 km</span>
          <span>50.000 km</span>
        </div>
      </div>

      {/* Postnummer & Netselskab */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <div className="sm:col-span-2">
          <label
            htmlFor="postcode-input"
            className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-1.5 flex items-center gap-1"
          >
            <MapPin className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
            Postnummer
          </label>
          <input
            id="postcode-input"
            type="text"
            inputMode="numeric"
            value={inputs.postcode}
            placeholder="fx 9000"
            onChange={(e) => handlePostcodeChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] px-3 py-2 text-sm tabular-nums text-slate-900 dark:text-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#0078d4]/50"
          />
        </div>
        <div className="sm:col-span-3">
          <label
            htmlFor="dso-select"
            className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-1.5"
          >
            Netselskab ({dso.priceArea})
          </label>
          <select
            id="dso-select"
            value={inputs.dsoId}
            onChange={(e) => onChange({ dsoId: e.target.value })}
            className="w-full rounded-xl border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] px-3 py-2 text-sm text-slate-900 dark:text-[#e5e5e5] focus:outline-none focus:ring-2 focus:ring-[#0078d4]/50"
          >
            {GRID_TARIFFS.map((grid) => (
              <option key={grid.id} value={grid.id}>
                {grid.name} ({grid.priceArea})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Hjemme vs Ude & Ladevaner */}
      {inputs.hasHomeCharger && (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]">
              <span>Hvor meget lader du hjemme?</span>
              <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                {(() => {
                  const effWork = Math.min(100, Math.max(0, inputs.workChargingPct));
                  const effHome = Math.min(100 - effWork, Math.max(0, inputs.homeChargingPct));
                  const effPub = Math.max(0, 100 - effWork - effHome);
                  return effWork > 0
                    ? `${effHome}% hjemme · ${effWork}% job · ${effPub}% ude`
                    : `${effHome}% hjemme · ${effPub}% ude`;
                })()}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={inputs.homeChargingPct}
              aria-label="Andel af hjemmeladning"
              onChange={(e) => onChange({ homeChargingPct: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] flex items-center gap-1.5">
              <MoonStar className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
              Hvornår lader du typisk hjemme?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {HABITS.map((habit) => {
                const active = inputs.chargingHabit === habit.id;
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onChange({ chargingHabit: habit.id })}
                    className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                        : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c] hover:border-slate-300 dark:hover:border-[#444444]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{habit.title}</div>
                    <div className="text-[11px] opacity-80">{habit.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
