import { Activity, Check, Copy, Trophy } from 'lucide-react';
import { useState } from 'react';
import { buildShareSummaryText, generateAiInsights } from '../engine/insights';
import type { CalculationSummary, GridTariff, UserInputs } from '../engine/types';
import { formatDkk, formatInt, formatKrPerUnit } from '../utils/format';

interface WinnerBannerProps {
  summary: CalculationSummary;
  inputs: UserInputs;
  dso: GridTariff;
}

export function WinnerBanner({ summary, inputs, dso }: WinnerBannerProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const { winner, cleverReference, homeSummary } = summary;
  const winnerIsClever = winner.category === 'clever';
  const cleverSavingsOrLoss = cleverReference
    ? cleverReference.annualCost - winner.annualCost
    : 0;
  const insights = generateAiInsights(summary, inputs, dso);

  const handleCopySummary = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://clever-thinking.bennetsen.dk';
    const text = buildShareSummaryText(summary, inputs, shareUrl);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      window.prompt('Kopiér opsummering til kommentar:', text);
    }
  };

  return (
    <section className="ai-shimmer-border rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cv-pill">
              <Trophy className="h-3.5 w-3.5" />
              Anbefaling · Optimal Ladeløsning
            </div>
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-[#333333] bg-white/80 dark:bg-[#141414] hover:border-[#0078d4] text-slate-700 dark:text-[#cccccc] transition-colors cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3 w-3 text-[#3898ff]" />
                  <span className="text-[#0078d4] dark:text-[#3898ff]">Opsummering kopieret!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-[#0078d4] dark:text-[#3898ff]" />
                  <span>Kopiér opsummering</span>
                </>
              )}
            </button>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {winner.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#cccccc]">
            {winnerIsClever ? (
              cleverReference && summary.results.find((r) => r.category !== 'clever') ? (
                <>
                  Clever One kan{' '}
                  <strong className="text-[#0078d4] dark:text-[#3898ff]">godt betale sig</strong> —
                  du sparer{' '}
                  <strong className="tabular-nums text-[#0078d4] dark:text-[#3898ff]">
                    {formatDkk(
                      (summary.results.find((r) => r.category !== 'clever')?.annualCost ?? 0) -
                        winner.annualCost,
                    )}
                    /år
                  </strong>{' '}
                  i forhold til det bedste alternativ uden abonnement.
                </>
              ) : (
                'Clever One er billigst i dette scenarie.'
              )
            ) : cleverReference ? (
              <>
                Clever One kan{' '}
                <strong className="text-amber-600 dark:text-amber-400">ikke betale sig</strong> — du
                sparer{' '}
                <strong className="tabular-nums text-[#0078d4] dark:text-[#3898ff]">
                  {formatDkk(cleverSavingsOrLoss)}/år
                </strong>{' '}
                ({formatDkk(cleverSavingsOrLoss / 12)}/md.) ved at vælge{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {winner.shortName}
                </span>{' '}
                fremfor {cleverReference.shortName}.
              </>
            ) : (
              'Billigste ladeløsning ud fra dine indstillinger.'
            )}
          </p>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-[#888888] font-medium">
            Samlet estimeret pris
          </div>
          <div className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {formatDkk(winner.monthlyCost)}
            <span className="text-sm font-medium text-slate-500 dark:text-[#888888]">/md.</span>
          </div>
          <div className="text-xs tabular-nums text-slate-500 dark:text-[#9c9c9c]">
            {formatDkk(winner.annualCost)} om året · {formatKrPerUnit(winner.effectiveKrPerKm)}/km
          </div>
        </div>
      </div>

      {/* Nøgletal */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200/80 dark:border-[#2a2a2a]">
        <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
          <div className="text-[11px] text-slate-500 dark:text-[#888888]">Strøm fra væggen</div>
          <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {formatInt(summary.totalAnnualKwh)} kWh/år
          </div>
          <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
            {summary.workKwh > 0
              ? `(${formatInt(summary.homeKwh)} hjemme · ${formatInt(summary.workKwh)} job · ${formatInt(summary.publicKwh)} ude)`
              : `(${formatInt(summary.homeKwh)} hjemme · ${formatInt(summary.publicKwh)} ude)`}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
          <div className="text-[11px] text-slate-500 dark:text-[#888888]">Din hjemme-kWh pris</div>
          <div className="text-sm font-bold tabular-nums text-[#0078d4] dark:text-[#3898ff]">
            {formatKrPerUnit(homeSummary.actualHomeKwhPrice)}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a]">
            Inkl. moms, tarif & afgift
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
          <div className="text-[11px] text-slate-500 dark:text-[#888888]">Clever tilbagebetaling</div>
          <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {formatKrPerUnit(homeSummary.cleverReimbursementRate)}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a]">
            Døgnsnit inkl. tariffer
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#292929] px-3 py-2.5">
          <div className="text-[11px] text-slate-500 dark:text-[#888888]">Clever energitillæg</div>
          <div className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
            {homeSummary.cleverEnergySurchargePerKwh > 0
              ? `${formatKrPerUnit(homeSummary.cleverEnergySurchargePerKwh)}/kWh`
              : '0,00 kr./kWh'}
          </div>
          <div className="text-[11px] text-slate-400 dark:text-[#7a7a7a] tabular-nums">
            {inputs.energySurchargeMode === '2026-avg'
              ? '2026-snit'
              : inputs.energySurchargeMode === 'live'
                ? 'Live Energinet'
                : 'Manuel'}{' '}
            · {formatDkk(homeSummary.cleverEnergySurchargePerKwh * summary.totalAnnualKwh)}/år
          </div>
        </div>
      </div>

      {/* AI Analyse (Live Telemetry) — inspireret af CV Deployment History */}
      <div className="rounded-xl bg-slate-50/90 dark:bg-[#141414] border border-slate-200 dark:border-[#282828] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <Activity className="h-4 w-4 text-[#0078d4] dark:text-[#3898ff]" />
            <span>Nøgleindsigter</span>
            <span className="font-normal text-slate-400 dark:text-[#888888]">
              (Live Telemetry)
            </span>
          </div>
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full cv-pill">
            Realtid
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {insights.map((item) => {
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
              <div
                key={item.title}
                className={`pl-3 border-l-2 ${borderColor} space-y-0.5`}
              >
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
  );
}
