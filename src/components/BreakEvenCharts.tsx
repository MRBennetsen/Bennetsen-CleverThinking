import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CLEVER_2026_SURCHARGE_HISTORY } from '../data/cleverSurchargeHistory';
import { CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS } from '../data/providers';
import type { BreakEvenPoint, GridTariff, SpotPriceData, UserInputs } from '../engine/types';
import { formatDkk, formatInt, formatKrPerUnit } from '../utils/format';

interface BreakEvenChartsProps {
  kmSeries: BreakEvenPoint[];
  publicSeries: BreakEvenPoint[];
  monthlyKwh: number;
  inputs: UserInputs;
  spotData: SpotPriceData;
  dso: GridTariff;
  isDark: boolean;
}

type ChartTab = 'km' | 'public' | 'hourly' | 'surcharge';

export function BreakEvenCharts({
  kmSeries,
  publicSeries,
  monthlyKwh,
  inputs,
  spotData,
  dso,
  isDark,
}: BreakEvenChartsProps) {
  const [tab, setTab] = useState<ChartTab>('km');

  const gridStroke = isDark ? '#2a2a2a' : '#e2e8f0';
  const axisTick = isDark ? '#8c8c8c' : '#64748b';
  const tooltipBg = isDark ? '#161616' : '#ffffff';
  const tooltipBorder = isDark ? '#333333' : '#cbd5e1';

  const hourlyData = spotData.hourlyProfile.map((spotExVat, hour) => {
    const tariff =
      hour < 6 ? dso.low : hour >= 17 && hour < 21 ? dso.peak : dso.high;
    const spotInklMoms = Math.max(0, spotExVat * inputs.priceShockMultiplier * 1.25);
    const elafgift = inputs.taxRegime === '2026-2027' ? 0.01 : 0.9;
    return {
      hourLabel: `${String(hour).padStart(2, '0')}:00`,
      spot: Number(spotInklMoms.toFixed(2)),
      tarifOgAfgift: Number((tariff + 0.19 + elafgift).toFixed(2)),
      total: Number((spotInklMoms + tariff + 0.19 + elafgift).toFixed(2)),
    };
  });

  const decLiveEstimate = Number(
    Math.max(
      0,
      spotData.avg24hExVat * inputs.priceShockMultiplier * 1.25 -
        CLEVER_ENERGY_SURCHARGE_THRESHOLD_INKL_MOMS,
    ).toFixed(2),
  );

  const surchargeData = [
    ...CLEVER_2026_SURCHARGE_HISTORY.map((m) => ({
      shortLabel: m.shortLabel,
      month: m.month,
      rateKrPerKwh: m.rateKrPerKwh,
      extraMonthlyCost: Math.round(m.rateKrPerKwh * monthlyKwh),
    })),
    {
      shortLabel: 'Dec*',
      month: `Dec 2026 (Live ${spotData.priceArea}-estimat)`,
      rateKrPerKwh: decLiveEstimate,
      extraMonthlyCost: Math.round(decLiveEstimate * monthlyKwh),
    },
  ];

  return (
    <section className="cv-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Break-even & Live Telemetri{' '}
            <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
              (Analytics)
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
            Se præcis hvor Clever One krydser alternativerne — og månedlige energitillæg
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-[#141414] p-1 border border-slate-200 dark:border-[#2a2a2a]">
          {(
            [
              { id: 'km', label: 'Kørsel (km/år)' },
              { id: 'public', label: 'Udeladning (%)' },
              { id: 'hourly', label: 'Døgnets elpriser' },
              { id: 'surcharge', label: 'Energitillæg 2026' },
            ] as { id: ChartTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#0078d4] text-white shadow-xs'
                  : 'text-slate-600 dark:text-[#9c9c9c] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 sm:h-80 w-full">
        {tab === 'km' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={kmSeries} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="xLabel" stroke={axisTick} tick={{ fontSize: 11 }} />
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
                labelFormatter={(label) => `Kørsel: ${label} km/år`}
                formatter={(value: number, name: string) => [
                  `${formatDkk(value)}/md.`,
                  name,
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <ReferenceLine
                x={`${(inputs.annualKm / 1000).toFixed(inputs.annualKm % 1000 === 0 ? 0 : 1)}k`}
                stroke="#3898ff"
                strokeDasharray="4 4"
                label={{
                  value: 'Dig',
                  position: 'top',
                  fill: '#3898ff',
                  fontSize: 11,
                }}
              />
              {inputs.hasHomeCharger ? (
                <>
                  <Line
                    type="monotone"
                    dataKey="cleverOwnEl"
                    name="Clever One (egen el)"
                    stroke="#818cf8"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="cleverPower"
                    name="Clever One + Power"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                </>
              ) : (
                <Line
                  type="monotone"
                  dataKey="cleverNoBox"
                  name="Clever One (uden boks)"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  dot={false}
                />
              )}
              <Line
                type="monotone"
                dataKey="bestNonClever"
                name="Bedste alternativ"
                stroke="#3898ff"
                strokeWidth={2.75}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {tab === 'public' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={publicSeries} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="xLabel" stroke={axisTick} tick={{ fontSize: 11 }} />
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
                labelFormatter={(label) =>
                  `Offentlig ladning: ${label} (ved ${formatInt(inputs.annualKm)} km/år)`
                }
                formatter={(value: number, name: string) => [
                  `${formatDkk(value)}/md.`,
                  name,
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="cleverOwnEl"
                name="Clever One (egen el)"
                stroke="#818cf8"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="cleverNoBox"
                name="Clever One (uden boks)"
                stroke="#00b7c3"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="bestNonClever"
                name="Bedste alternativ"
                stroke="#3898ff"
                strokeWidth={2.75}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {tab === 'hourly' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hourlyData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="hourLabel" stroke={axisTick} tick={{ fontSize: 10 }} interval={2} />
              <YAxis
                stroke={axisTick}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v.toFixed(1)} kr.`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                }}
                formatter={(value: number, name: string) => [
                  `${formatKrPerUnit(value)}/kWh`,
                  name,
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="spot"
                name={`Spotpris ${spotData.priceArea} inkl. moms`}
                stackId="a"
                fill="#3898ff"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="tarifOgAfgift"
                name={`${dso.name} tarif + afgift`}
                stackId="a"
                fill="#818cf8"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}

        {tab === 'surcharge' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={surchargeData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="shortLabel" stroke={axisTick} tick={{ fontSize: 11 }} />
              <YAxis
                stroke={axisTick}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => `${v.toFixed(2)} kr.`}
              />
              <Tooltip<number, string>
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                }}
                labelFormatter={(_, payload) =>
                  (payload?.[0]?.payload?.month as string) ?? ''
                }
                formatter={(value: number, _name: string, item) => {
                  const extra = (item?.payload?.extraMonthlyCost as number) ?? 0;
                  return [
                    `${formatKrPerUnit(value)}/kWh (≈ +${formatDkk(extra)}/md. ved ${formatInt(monthlyKwh)} kWh)`,
                    'Clever energitillæg',
                  ];
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="rateKrPerKwh"
                name="Clever energitillæg (kr./kWh over 0,89 kr. inkl. moms)"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
