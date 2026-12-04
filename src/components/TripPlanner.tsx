import {
  Activity,
  BatteryCharging,
  Car,
  Check,
  ChevronDown,
  Compass,
  Copy,
  Gauge,
  Globe,
  Info,
  Luggage,
  RotateCcw,
  Snowflake,
  Sun,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EV_PRESETS } from '../data/presets';
import { REGION_CHARGING_RATES, TRIP_ROUTE_PRESETS } from '../data/tripPresets';
import { buildTripShareText, calculateTrip, DEFAULT_TRIP_INPUTS } from '../engine/tripCalculator';
import type {
  AbroadRegion,
  HighwaySpeed,
  LoadExtra,
  TripInputs,
  TripSeason,
} from '../engine/tripTypes';
import { formatDkk, formatInt, formatKrPerUnit } from '../utils/format';
import { EvSearchPicker } from './EvSearchPicker';

interface TripPlannerProps {
  tripInputs: TripInputs;
  onChange: (patch: Partial<TripInputs>) => void;
  onReset: () => void;
  isDark: boolean;
}

export function TripPlanner({ tripInputs, onChange, onReset, isDark }: TripPlannerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const summary = useMemo(() => calculateTrip(tripInputs), [tripInputs]);
  const activeExpandedId = expandedId ?? summary.winner.id;

  const handleEvSelect = (presetId: string) => {
    const found = EV_PRESETS.find((p) => p.id === presetId);
    if (found && presetId !== 'custom') {
      onChange({
        evPresetId: presetId,
        whPerKm: found.whPerKm,
        isTeslaCar: found.brand === 'Tesla',
      });
    } else {
      onChange({ evPresetId: 'custom' });
    }
  };

  const handleCopySummary = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? window.location.href
        : 'https://clever-thinking.bennetsen.dk/trip-planner';
    const text = buildTripShareText(summary, tripInputs, shareUrl);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      window.prompt('Kopiér din ferieplan:', text);
    }
  };

  const chartData = summary.results.map((r) => ({
    name: r.shortName,
    abonnement: Math.round(r.passFee),
    danmark: Math.round(r.dkCost),
    udland: Math.round(r.abroadCost),
  }));

  const gridStroke = isDark ? '#2a2a2a' : '#e2e8f0';
  const axisTick = isDark ? '#8c8c8c' : '#64748b';
  const tooltipBg = isDark ? '#161616' : '#ffffff';
  const tooltipBorder = isDark ? '#333333' : '#cbd5e1';

  const adHocSavings =
    summary.adHocStrategy && summary.winner.id !== 'ad-hoc'
      ? summary.adHocStrategy.totalCost - summary.winner.totalCost
      : 0;
  const cleverDiff =
    summary.cleverStrategy && summary.winner.id !== 'clever-one'
      ? summary.cleverStrategy.totalCost - summary.winner.totalCost
      : 0;

  return (
    <div className="space-y-5">
      {/* 1-kliks ferieruter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#9c9c9c] mr-1">
          <Compass className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
          Vælg ferierute:
        </span>
        {TRIP_ROUTE_PRESETS.map((route) => {
          const active =
            tripInputs.routePresetId === route.id &&
            tripInputs.totalDistanceKm === route.totalDistanceKm &&
            tripInputs.dkSharePct === route.dkSharePct &&
            tripInputs.abroadRegion === route.abroadRegion;
          return (
            <button
              key={route.id}
              type="button"
              title={route.description}
              onClick={() =>
                onChange({
                  routePresetId: route.id,
                  totalDistanceKm: route.totalDistanceKm,
                  dkSharePct: route.dkSharePct,
                  abroadRegion: route.abroadRegion,
                  season: route.season,
                  loadExtra: route.loadExtra,
                })
              }
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                active
                  ? 'bg-[#0078d4] border-[#0078d4] text-white shadow-sm shadow-[#0078d4]/30'
                  : 'cv-pill hover:border-[#0078d4]'
              }`}
            >
              {route.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Venstre kolonne: Tur-indstillinger */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <section className="cv-card rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#0078d4] dark:text-[#3898ff]" />
                Bilferie & Udland
                <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
                  (Trip Planner)
                </span>
              </h2>
              <button
                type="button"
                onClick={onReset}
                disabled={JSON.stringify(tripInputs) === JSON.stringify(DEFAULT_TRIP_INPUTS)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#9c9c9c] hover:text-[#0078d4] dark:hover:text-[#3898ff] disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Nulstil
              </button>
            </div>

            {/* Bil */}
            <div className="space-y-2.5">
              <label
                htmlFor="ev-preset"
                className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]"
              >
                <span className="flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
                  Bilmodel & basisforbrug
                </span>
                <span className="tabular-nums font-semibold text-[#0078d4] dark:text-[#3898ff]">
                  {tripInputs.whPerKm} Wh/km
                </span>
              </label>
              <EvSearchPicker
                selectedId={tripInputs.evPresetId}
                whPerKm={tripInputs.whPerKm}
                onSelect={handleEvSelect}
              />
              <input
                type="range"
                min={130}
                max={250}
                step={2}
                value={tripInputs.whPerKm}
                aria-label="Basisforbrug i Wh/km"
                onChange={(e) =>
                  onChange({ evPresetId: 'custom', whPerKm: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
            </div>

            {/* Eksisterende Clever One & Tesla-ejer */}
            <div className="space-y-2.5">
              <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3">
                <label className="flex items-center justify-between cursor-pointer gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Jeg har allerede Clever One i Danmark
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                      DK-ladning koster 0 kr. i ekstra abonnement (udland betales pr. kWh)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={tripInputs.alreadyHasCleverOne}
                    onChange={(e) => onChange({ alreadyHasCleverOne: e.target.checked })}
                    className="h-4 w-4 accent-[#0078d4] rounded cursor-pointer shrink-0"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414] p-3">
                <label className="flex items-center justify-between cursor-pointer gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      Jeg kører i en Tesla
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                      Giver adgang til Tesla Supercharger-priser uden 75 kr./md. medlemskab
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={tripInputs.isTeslaCar}
                    onChange={(e) => onChange({ isTeslaCar: e.target.checked })}
                    className="h-4 w-4 accent-[#0078d4] rounded cursor-pointer shrink-0"
                  />
                </label>
              </div>
            </div>

            {/* Samlet distance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]">
                <span>Samlet ferietur (tur/retur)</span>
                <span className="tabular-nums text-sm font-bold text-slate-900 dark:text-white">
                  {formatInt(tripInputs.totalDistanceKm)} km
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={5000}
                step={100}
                value={tripInputs.totalDistanceKm}
                onChange={(e) =>
                  onChange({ routePresetId: 'custom', totalDistanceKm: Number(e.target.value) })
                }
                className="w-full cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
                <span>300 km</span>
                <span>1.500 km</span>
                <span>3.000 km</span>
                <span>5.000 km</span>
              </div>
            </div>

            {/* DK-andel & Udlandsregion */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-[#b5b5b5]">
                  <span>Andel af turen i Danmark vs. udland</span>
                  <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                    {tripInputs.dkSharePct}% DK · {100 - tripInputs.dkSharePct}% udland
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={tripInputs.dkSharePct}
                  onChange={(e) =>
                    onChange({ routePresetId: 'custom', dkSharePct: Number(e.target.value) })
                  }
                  className="w-full cursor-pointer"
                />
              </div>

              {tripInputs.dkSharePct < 100 && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-1.5 flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
                    Primært udlandsområde
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'germany', label: 'Tyskland' },
                        { id: 'south-europe', label: 'Sydeuropa' },
                        { id: 'nordics', label: 'Norden' },
                      ] as { id: AbroadRegion; label: string }[]
                    ).map((reg) => (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => onChange({ abroadRegion: reg.id })}
                        className={`px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                          tripInputs.abroadRegion === reg.id
                            ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                            : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                        }`}
                      >
                        {reg.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Motorvej, oppakning & sæson */}
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-[#2a2a2a]">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-1.5 flex items-center gap-1.5">
                  <Gauge className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
                  Motorvejshastighed
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: '110', label: '110 km/t' },
                      { id: '130', label: '130 km/t' },
                      { id: '140', label: '140+ km/t' },
                    ] as { id: HighwaySpeed; label: string }[]
                  ).map((spd) => (
                    <button
                      key={spd.id}
                      type="button"
                      onClick={() => onChange({ highwaySpeed: spd.id })}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        tripInputs.highwaySpeed === spd.id
                          ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                          : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                      }`}
                    >
                      {spd.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-[#b5b5b5] mb-1.5 flex items-center gap-1.5">
                  <Luggage className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
                  Oppakning / anhænger
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'Ingen' },
                      { id: 'roofbox', label: 'Tagboks' },
                      { id: 'trailer', label: 'Trailer' },
                      { id: 'caravan', label: 'Camping' },
                    ] as { id: LoadExtra; label: string }[]
                  ).map((ld) => (
                    <button
                      key={ld.id}
                      type="button"
                      onClick={() => onChange({ loadExtra: ld.id })}
                      className={`px-2 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        tripInputs.loadExtra === ld.id
                          ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                          : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                      }`}
                    >
                      {ld.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'summer', label: 'Sommerferie', icon: Sun },
                    { id: 'winter', label: 'Vinter / Skiferie', icon: Snowflake },
                  ] as { id: TripSeason; label: string; icon: typeof Sun }[]
                ).map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onChange({ season: s.id })}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        tripInputs.season === s.id
                          ? 'bg-[#0078d4]/15 border-[#0078d4] text-[#0066b8] dark:text-[#3898ff]'
                          : 'bg-slate-50 dark:bg-[#141414] border-slate-200 dark:border-[#2e2e2e] text-slate-600 dark:text-[#9c9c9c]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {s.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-[#8f8f8f] mb-1">
                    Start med fuldt batteri (kWh)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    step={5}
                    value={tripInputs.startFullBatteryKwh}
                    onChange={(e) =>
                      onChange({ startFullBatteryKwh: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-[#8f8f8f] mb-1">
                    Gratis hotel-ladning (kWh)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    step={10}
                    value={tripInputs.destinationChargeKwh}
                    onChange={(e) =>
                      onChange({ destinationChargeKwh: Math.max(0, Number(e.target.value)) })
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-slate-50 dark:bg-[#141414] px-2.5 py-1.5 text-xs tabular-nums"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Højre kolonne: Resultat, graf & sammenligning */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hero Winner Banner */}
          <section className="ai-shimmer-border rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cv-pill">
                    <Trophy className="h-3.5 w-3.5" />
                    Bedste ferie-strategi
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-[#333333] bg-white/80 dark:bg-[#141414] hover:border-[#0078d4] text-slate-700 dark:text-[#cccccc] transition-colors cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3 w-3 text-[#3898ff]" />
                        <span className="text-[#0078d4] dark:text-[#3898ff]">Ferieplan kopieret!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[#0078d4] dark:text-[#3898ff]" />
                        <span>Kopiér ferieplan</span>
                      </>
                    )}
                  </button>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {summary.winner.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-[#cccccc]">
                  {adHocSavings > 10 ? (
                    <>
                      Du sparer{' '}
                      <strong className="tabular-nums text-[#0078d4] dark:text-[#3898ff]">
                        {formatDkk(adHocSavings)}
                      </strong>{' '}
                      på denne tur ift. almindelig ad-hoc betaling
                      {cleverDiff > 10 && (
                        <>
                          {' '}
                          — og{' '}
                          <strong className="tabular-nums text-[#0078d4] dark:text-[#3898ff]">
                            {formatDkk(cleverDiff)}
                          </strong>{' '}
                          ift. Clever One-prisen på ruten
                        </>
                      )}
                      .
                    </>
                  ) : (
                    'Billigste ladeløsning til din planlagte bilferie.'
                  )}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-[#888888] font-medium">
                  Samlet ladepris på turen
                </div>
                <div className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatDkk(summary.winner.totalCost)}
                </div>
                <div className="text-xs tabular-nums text-slate-500 dark:text-[#9c9c9c]">
                  {formatKrPerUnit(summary.winner.effectiveKrPerKwh)}/kWh i snit
                </div>
              </div>
            </div>

            {/* 4 KPI tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80 dark:border-[#2a2a2a]">
              <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
                <div className="text-[11px] text-slate-500 dark:text-[#888888]">Lynladning på ruten</div>
                <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatInt(summary.fastChargeKwhNeeded)} kWh
                </div>
                <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
                  ({formatInt(summary.totalTripKwh)} kWh total inkl. start)
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
                <div className="text-[11px] text-slate-500 dark:text-[#888888]">Estimerede ladestop</div>
                <div className="text-sm font-bold tabular-nums text-[#0078d4] dark:text-[#3898ff] flex items-center gap-1">
                  <BatteryCharging className="h-3.5 w-3.5" />
                  ca. {summary.estimatedStops} stop
                </div>
                <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
                  ~{Math.round(summary.estimatedChargingMinutes / 60)}t{' '}
                  {summary.estimatedChargingMinutes % 60}m samlet ladetid
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
                <div className="text-[11px] text-slate-500 dark:text-[#888888]">Reelt forbrug</div>
                <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {Math.round(summary.effectiveWhPerKm)} Wh/km
                </div>
                <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a]">
                  Inkl. {tripInputs.highwaySpeed} km/t & {tripInputs.season === 'winter' ? 'vinter' : 'sommer'}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
                <div className="text-[11px] text-slate-500 dark:text-[#888888]">Fordeling på ruten</div>
                <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatInt(summary.abroadFastChargeKwh)} kWh ude
                </div>
                <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
                  {formatInt(summary.dkFastChargeKwh)} kWh DK ·{' '}
                  {REGION_CHARGING_RATES[tripInputs.abroadRegion].label}
                </div>
              </div>
            </div>

            {/* Rejseindsigter */}
            <div className="rounded-xl bg-slate-50/90 dark:bg-[#141414] border border-slate-200 dark:border-[#282828] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                  <Activity className="h-4 w-4 text-[#0078d4] dark:text-[#3898ff]" />
                  <span>Rejseindsigter</span>
                  <span className="font-normal text-slate-400 dark:text-[#888888]">
                    (Ferie & Roaming)
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full cv-pill">
                  2026-takster
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {summary.insights.map((item) => {
                  const borderColor =
                    item.tone === 'amber'
                      ? 'border-l-amber-500'
                      : item.tone === 'cyan'
                        ? 'border-l-[#00b7c3]'
                        : 'border-l-[#0078d4]';
                  const titleColor =
                    item.tone === 'amber'
                      ? 'text-amber-600 dark:text-amber-400'
                      : item.tone === 'cyan'
                        ? 'text-[#0099a8] dark:text-[#00b7c3]'
                        : 'text-[#0066b8] dark:text-[#3898ff]';

                  return (
                    <div key={item.title} className={`pl-3 border-l-2 ${borderColor} space-y-0.5`}>
                      <div className={`text-xs font-semibold ${titleColor}`}>{item.title}</div>
                      <p className="text-[11px] leading-relaxed text-slate-600 dark:text-[#b5b5b5]">
                        {item.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Graf over tur-pris */}
          <section className="cv-card rounded-2xl p-5 space-y-4">
            <div className="border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Samlet feriepris pr. strategi{' '}
                <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
                  (Cost Breakdown)
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
                Fordelt på ferie-abonnement, strøm i Danmark og strøm i udlandet
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="name" stroke={axisTick} tick={{ fontSize: 10 }} />
                  <YAxis
                    stroke={axisTick}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `${v} kr.`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '0.75rem',
                      fontSize: '12px',
                    }}
                    formatter={(value: number, name: string) => [formatDkk(value), name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="abonnement" name="Ferie-abonnement" stackId="a" fill="#818cf8" />
                  <Bar dataKey="danmark" name="Lynladning i DK" stackId="a" fill="#00b7c3" />
                  <Bar
                    dataKey="udland"
                    name="Lynladning i udlandet"
                    stackId="a"
                    fill="#3898ff"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Rangliste af feriestrategier */}
          <section className="cv-card rounded-2xl p-5 space-y-4">
            <div className="border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Alle ferie-alternativer{' '}
                <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
                  (Strategy Matrix)
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
                Klik på en strategi for at se mellemregning mellem Danmark og udland
              </p>
            </div>

            <div className="space-y-2.5">
              {summary.results.map((item, idx) => {
                const isWinner = idx === 0;
                const isExpanded = activeExpandedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition-all ${
                      isWinner
                        ? 'border-[#0078d4]/60 bg-[#0078d4]/8 dark:bg-[#0078d4]/10'
                        : 'border-slate-200 dark:border-[#2a2a2a] bg-slate-50/70 dark:bg-[#141414]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? '' : item.id)}
                      className="w-full px-4 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                            isWinner
                              ? 'bg-[#0078d4] text-white shadow-sm shadow-[#0078d4]/40'
                              : 'bg-slate-200 dark:bg-[#252525] text-slate-700 dark:text-[#b5b5b5]'
                          }`}
                        >
                          #{idx + 1}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {item.name}
                            </span>
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium cv-pill"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-[#9c9c9c] truncate sm:whitespace-normal">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 ml-auto shrink-0">
                        <div className="text-right">
                          <div className="text-base font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatDkk(item.totalCost)}
                          </div>
                          <div className="text-[11px] tabular-nums text-slate-500 dark:text-[#9c9c9c]">
                            {isWinner ? (
                              <span className="text-[#0078d4] dark:text-[#3898ff] font-semibold">
                                Billigst
                              </span>
                            ) : (
                              <span className="text-rose-600 dark:text-rose-400">
                                +{formatDkk(item.diffVsBest)}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 text-slate-400 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-3 border-t border-slate-200/80 dark:border-[#262626]">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#0078d4] dark:text-[#3898ff] mb-2 flex items-center gap-1.5">
                          <Info className="h-3.5 w-3.5" />
                          Mellemregning for hele turen ({formatKrPerUnit(item.effectiveKrPerKwh)}/kWh effektivt)
                        </div>
                        <div className="space-y-1.5 pl-3 border-l-2 border-[#0078d4]/60">
                          {item.breakdown.map((line) => (
                            <div
                              key={line.label}
                              className="flex items-center justify-between gap-3 text-xs py-1 border-b border-dashed border-slate-200/70 dark:border-[#2a2a2a] last:border-0"
                            >
                              <div>
                                <div className="font-medium text-slate-800 dark:text-[#e5e5e5]">
                                  {line.label}
                                </div>
                                {line.detail && (
                                  <div className="text-[11px] text-slate-500 dark:text-[#8f8f8f]">
                                    {line.detail}
                                  </div>
                                )}
                              </div>
                              <div className="tabular-nums font-semibold shrink-0 text-slate-900 dark:text-white">
                                {formatDkk(line.amount)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
