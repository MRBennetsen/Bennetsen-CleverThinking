import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { get2026HistoricalAverageSurcharge } from '../data/cleverSurchargeHistory';
import { DEFAULT_USER_INPUTS } from '../engine/calculator';
import type { EnergySurchargeMode, HomeElectricitySummary, UserInputs } from '../engine/types';
import { formatInt, formatKrPerUnit } from '../utils/format';

interface AdvancedInputsProps {
  inputs: UserInputs;
  homeSummary: HomeElectricitySummary;
  onChange: (patch: Partial<UserInputs>) => void;
  onReset: () => void;
}

export function AdvancedInputs({
  inputs,
  homeSummary,
  onChange,
  onReset,
}: AdvancedInputsProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="cv-card rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-[#232323] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="h-4 w-4 text-[#0078d4] dark:text-[#3898ff]" />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Nørd-tilstand{' '}
              <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
                (Advanced Config)
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-[#9c9c9c]">
              {inputs.taxRegime === '2026-2027' ? '2026–2027 afgift (~1 øre)' : '2028+ afgift + refusion'} ·{' '}
              {inputs.chargingLossPct}% ladetab ·{' '}
              {inputs.twoEvs ? '2 elbiler' : '1 elbil'} ·{' '}
              {inputs.priceShockMultiplier !== 1 ? `${inputs.priceShockMultiplier.toFixed(1)}x elpris` : 'normal elpris'}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="px-5 pb-5 pt-4 border-t border-slate-200 dark:border-[#2a2a2a] space-y-5">
          {/* Afgiftsregime */}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-2">
              Elafgift-regime
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ taxRegime: '2026-2027' })}
                className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  inputs.taxRegime === '2026-2027'
                    ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                    : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                }`}
              >
                <div className="font-semibold">2026–2027 (Nu)</div>
                <div className="opacity-80">Elafgift ~1 øre/kWh · Ingen reel refusion</div>
              </button>
              <button
                type="button"
                onClick={() => onChange({ taxRegime: '2028+' })}
                className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  inputs.taxRegime === '2028+'
                    ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                    : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                }`}
              >
                <div className="font-semibold">2028+ (Forventet)</div>
                <div className="opacity-80">Elafgift ~90 øre/kWh · Refusion genopstår</div>
              </button>
            </div>
          </div>

          {/* 2 Elbiler */}
          <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3.5 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  2 elbiler i husstanden
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                  Clever One kræver 2 abonnementer — egen ladeboks kræver kun 1
                </div>
              </div>
              <input
                type="checkbox"
                checked={inputs.twoEvs}
                onChange={(e) => onChange({ twoEvs: e.target.checked })}
                className="h-4 w-4 accent-[#0078d4] rounded cursor-pointer"
              />
            </label>
            {inputs.twoEvs && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                  <span>Bil nr. 2 kørsel</span>
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatInt(inputs.secondEvKm)} km/år
                  </span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={40000}
                  step={1000}
                  value={inputs.secondEvKm}
                  onChange={(e) => onChange({ secondEvKm: Number(e.target.value) })}
                  className="w-full cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Ladetab & Vintertillæg */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Ladetab (varme/AC-DC)</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {inputs.chargingLossPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={inputs.chargingLossPct}
                onChange={(e) => onChange({ chargingLossPct: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Vinterforbrug tillæg</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  +{inputs.winterOverheadPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={inputs.winterOverheadPct}
                onChange={(e) => onChange({ winterOverheadPct: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Solceller & Ude-pris */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Solceller (dækker hjemmeladning)</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {inputs.solarOffsetPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!inputs.hasHomeCharger}
                value={inputs.solarOffsetPct}
                onChange={(e) => onChange({ solarOffsetPct: Number(e.target.value) })}
                className="w-full cursor-pointer disabled:opacity-40"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Offentlig lynladepris</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {formatKrPerUnit(inputs.publicChargingPrice)}/kWh
                </span>
              </div>
              <input
                type="range"
                min={2.0}
                max={6.0}
                step={0.1}
                value={inputs.publicChargingPrice}
                onChange={(e) => onChange({ publicChargingPrice: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>

          {/* Ladning på arbejdspladsen */}
          <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3.5 space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Ladning på arbejdspladsen</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {inputs.workChargingPct}% af forbruget
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={80}
                step={5}
                value={inputs.workChargingPct}
                onChange={(e) => onChange({ workChargingPct: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>

            {inputs.workChargingPct > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                    Pris på arbejdspladsen (kr./kWh):
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    step={0.1}
                    value={inputs.workChargingPrice}
                    onChange={(e) =>
                      onChange({ workChargingPrice: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-24 rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] px-2 py-1 text-xs tabular-nums text-right"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '0,00 kr. (Gratis)', val: 0 },
                    { label: '1,50 kr.', val: 1.5 },
                    { label: '2,50 kr.', val: 2.5 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChange({ workChargingPrice: preset.val })}
                      className="px-2.5 py-1 rounded-full text-[11px] cv-pill hover:border-[#0078d4] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Ladeboks afskrivning */}
          {inputs.hasHomeCharger && (
            <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3.5 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Medregn afskrivning af egen ladeboks
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                    Slå fra hvis du allerede ejer din ladeboks
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={inputs.includeChargerAmortization}
                  onChange={(e) => onChange({ includeChargerAmortization: e.target.checked })}
                  className="h-4 w-4 accent-[#0078d4] rounded cursor-pointer"
                />
              </label>

              {inputs.includeChargerAmortization && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-[#8f8f8f] mb-1">
                        Egen boks + inst. (kr.)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={25000}
                        step={500}
                        value={inputs.chargerPurchaseCost}
                        onChange={(e) =>
                          onChange({ chargerPurchaseCost: Math.max(0, Number(e.target.value)) })
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] px-2.5 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-[#8f8f8f] mb-1">
                        Clever oprettelse (kr.)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={25000}
                        step={500}
                        value={inputs.cleverSetupFee}
                        onChange={(e) =>
                          onChange({ cleverSetupFee: Math.max(0, Number(e.target.value)) })
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] px-2.5 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 dark:text-[#8f8f8f] mb-1">
                        Afskrivning (år)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        step={1}
                        value={inputs.chargerAmortizationYears}
                        onChange={(e) =>
                          onChange({
                            chargerAmortizationYears: Math.max(1, Number(e.target.value)),
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] px-2.5 py-1.5 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                      Clever oprettelse:
                    </span>
                    {[
                      { label: '0 kr.', val: 0 },
                      { label: '2.499 kr.', val: 2499 },
                      { label: '7.499 kr.', val: 7499 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onChange({ cleverSetupFee: preset.val })}
                        className="px-2 py-0.5 rounded-full text-[11px] cv-pill hover:border-[#0078d4] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Elpris chok & Clever tilbagebetaling */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#b5b5b5]">
                <span>Elpris-stresstest (spot)</span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {inputs.priceShockMultiplier.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3.0}
                step={0.1}
                value={inputs.priceShockMultiplier}
                onChange={(e) => onChange({ priceShockMultiplier: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-[#b5b5b5] mb-1">
                <span>Clever tilbagebetaling</span>
                <span className="tabular-nums text-[11px] text-slate-400 dark:text-[#888888]">
                  Auto: {formatKrPerUnit(homeSummary.cleverReimbursementRate)}/kWh
                </span>
              </div>
              <input
                type="number"
                min={0}
                max={8}
                step={0.05}
                placeholder={`Auto (${homeSummary.cleverReimbursementRate.toFixed(2)} kr.)`}
                value={inputs.customCleverReimbursement ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange({
                    customCleverReimbursement: val === '' ? null : Math.max(0, Number(val)),
                  });
                }}
                className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] px-2.5 py-1.5 text-xs tabular-nums"
              />
            </div>
          </div>

          {/* Clever Energitillæg */}
          <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Clever Energitillæg (over 0,89 kr./kWh inkl. moms)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                  Aktuelt aktiv sats:{' '}
                  <span className="font-semibold text-[#0078d4] dark:text-[#3898ff] tabular-nums">
                    {formatKrPerUnit(homeSummary.cleverEnergySurchargePerKwh)}/kWh
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: '2026-avg', label: `2026-snit (${get2026HistoricalAverageSurcharge().toFixed(2)} kr.)` },
                  { id: 'live', label: 'Live Energinet' },
                  { id: 'custom', label: 'Manuel sats' },
                ] as { id: EnergySurchargeMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ energySurchargeMode: opt.id })}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    inputs.energySurchargeMode === opt.id
                      ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                      : 'bg-white dark:bg-[#1c1c1c] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {inputs.energySurchargeMode === 'custom' && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                    Vælg tillæg (kr./kWh):
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.05}
                    value={inputs.customEnergySurcharge}
                    onChange={(e) =>
                      onChange({ customEnergySurcharge: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-24 rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] px-2 py-1 text-xs tabular-nums text-right"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '0,00 kr. (Ingen)', val: 0 },
                    { label: '0,29 kr. (2026-snit)', val: 0.29 },
                    { label: '0,62 kr. (Okt 2026)', val: 0.62 },
                    { label: '1,35 kr. (Nov 2026)', val: 1.35 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChange({ customEnergySurcharge: preset.val })}
                      className="px-2.5 py-1 rounded-full text-[11px] cv-pill hover:border-[#0078d4] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {inputs.taxRegime === '2028+' && (
            <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3 cursor-pointer">
              <div>
                <div className="text-xs font-medium text-slate-900 dark:text-white">
                  Har varmepumpe eller solceller (nedsat elafgift)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                  Fjerner ekstra 2028+-refusion, da du ikke betaler fuld afgift
                </div>
              </div>
              <input
                type="checkbox"
                checked={inputs.hasHeatPumpOrSolarExemption}
                onChange={(e) => onChange({ hasHeatPumpOrSolarExemption: e.target.checked })}
                className="h-4 w-4 accent-[#0078d4] rounded cursor-pointer"
              />
            </label>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onReset}
              disabled={JSON.stringify(inputs) === JSON.stringify(DEFAULT_USER_INPUTS)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#9c9c9c] hover:text-slate-900 dark:hover:text-[#3898ff] disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Nulstil til standard
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
