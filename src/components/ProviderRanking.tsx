import { ChevronDown, Info } from 'lucide-react';
import { useState } from 'react';
import type { ProviderResult } from '../engine/types';
import { formatDkk, formatKrPerUnit } from '../utils/format';

interface ProviderRankingProps {
  results: ProviderResult[];
}

export function ProviderRanking({ results }: ProviderRankingProps) {
  const [expandedId, setExpandedId] = useState<string | null>(results[0]?.id ?? null);

  return (
    <section className="cv-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#2a2a2a] pb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Sammenligning af alle løsninger{' '}
            <span className="text-xs font-normal text-slate-400 dark:text-[#888888]">
              (Provider Matrix)
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
            Klik på en udbyder for at se fuld mellemregning (inkl. strøm, tariffer, afskrivning & refusion)
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {results.map((item, idx) => {
          const isWinner = idx === 0;
          const isExpanded = expandedId === item.id;
          const isClever = item.category === 'clever';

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
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="w-full px-4 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      isWinner
                        ? 'bg-[#0078d4] text-white shadow-sm shadow-[#0078d4]/40'
                        : isClever
                          ? 'bg-[#252525] text-[#3898ff] border border-[#0078d4]/40'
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
                      {formatDkk(item.monthlyCost)}
                      <span className="text-xs font-normal text-slate-500 dark:text-[#888888]">
                        /md.
                      </span>
                    </div>
                    <div className="text-[11px] tabular-nums text-slate-500 dark:text-[#9c9c9c]">
                      {formatDkk(item.annualCost)}/år ·{' '}
                      {isWinner ? (
                        <span className="text-[#0078d4] dark:text-[#3898ff] font-semibold">
                          Billigst
                        </span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400">
                          +{formatDkk(item.diffVsBest)}/år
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
                    Mellemregning pr. år ({formatKrPerUnit(item.effectiveKrPerKwh)}/kWh effektivt)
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
                        <div
                          className={`tabular-nums font-semibold shrink-0 ${
                            line.isCredit
                              ? 'text-[#0099a8] dark:text-[#00b7c3]'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {line.amount < 0 ? `-${formatDkk(Math.abs(line.amount))}` : formatDkk(line.amount)}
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
  );
}
