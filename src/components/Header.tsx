import { Check, Moon, RefreshCw, Share2, Sun, Zap } from 'lucide-react';
import type { SpotPriceData } from '../engine/types';
import { formatKrPerUnit } from '../utils/format';

interface HeaderProps {
  spotData: SpotPriceData;
  isLoadingSpot: boolean;
  onRefreshSpot: () => void;
  onShare: () => void;
  copiedShare: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({
  spotData,
  isLoadingSpot,
  onRefreshSpot,
  onShare,
  copiedShare,
  isDark,
  onToggleTheme,
}: HeaderProps) {
  const avgInklMoms = spotData.avg24hExVat * 1.25;

  return (
    <header className="border-b border-slate-200 dark:border-[#262626] bg-white/85 dark:bg-[#121212]/85 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#0078d4] to-[#6366f1] shadow-md shadow-[#0078d4]/25 flex items-center justify-center text-white">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Clever Thinking
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium cv-pill">
                Lade-Analyse · 2026–2028
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-[#9c9c9c]">
              clever-thinking.bennetsen.dk · Cloud-drevet analyse af Clever One & alternativer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-[#2e2e2e] bg-slate-100/80 dark:bg-[#1c1c1c] text-slate-700 dark:text-[#cccccc]"
            title={
              spotData.source === 'live'
                ? `Live data fra Energinet (${spotData.recordCount} kvarter over ${spotData.periodDays} dage)`
                : 'Offline/fallback elprisprofil'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                spotData.source === 'live'
                  ? 'bg-[#3898ff] shadow-[0_0_8px_#3898ff] animate-pulse'
                  : 'bg-amber-400'
              }`}
            />
            <span className="font-medium">
              {spotData.priceArea} {spotData.source === 'live' ? 'Live' : 'Fallback'}:
            </span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
              {formatKrPerUnit(avgInklMoms)}/kWh
            </span>
            <span className="hidden md:inline text-slate-500 dark:text-[#888888]">
              (snit inkl. moms)
            </span>
            <button
              type="button"
              onClick={onRefreshSpot}
              disabled={isLoadingSpot}
              aria-label="Opdater live elpriser"
              className="ml-0.5 p-1 rounded hover:bg-slate-200 dark:hover:bg-[#2a2a2a] text-slate-500 dark:text-[#9c9c9c] hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingSpot ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] hover:border-[#0078d4] text-slate-700 dark:text-[#e5e5e5] transition-colors cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#3898ff]" />
                <span className="text-[#0078d4] dark:text-[#3898ff]">Link kopieret!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#0078d4] dark:text-[#3898ff]" />
                <span>Del regnestykke</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Skift mellem mørkt og lyst tema"
            className="p-2 rounded-lg border border-slate-200 dark:border-[#2e2e2e] bg-white dark:bg-[#1c1c1c] hover:border-[#0078d4] text-slate-700 dark:text-[#cccccc] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
