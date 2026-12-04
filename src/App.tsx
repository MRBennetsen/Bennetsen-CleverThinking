import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdvancedInputs } from './components/AdvancedInputs';
import { BreakEvenCharts } from './components/BreakEvenCharts';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ProviderRanking } from './components/ProviderRanking';
import { QuickInputs } from './components/QuickInputs';
import { QuickScenarios } from './components/QuickScenarios';
import { WinnerBanner } from './components/WinnerBanner';
import { getFallbackSpotPrices } from './data/fallbackPrices';
import { getDsoById } from './data/gridTariffs';
import {
  calculateAll,
  DEFAULT_USER_INPUTS,
  generateKmBreakEvenSeries,
  generatePublicShareBreakEvenSeries,
} from './engine/calculator';
import type { SpotPriceData, UserInputs } from './engine/types';
import { decodeInputsFromSearch, encodeInputsToSearch } from './engine/urlState';
import { fetchSpotPrices } from './services/energiDataService';

export function App() {
  const [inputs, setInputs] = useState<UserInputs>(() =>
    decodeInputsFromSearch(typeof window !== 'undefined' ? window.location.search : ''),
  );
  const [isDark, setIsDark] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);

  const dso = useMemo(() => getDsoById(inputs.dsoId), [inputs.dsoId]);
  const [spotData, setSpotData] = useState<SpotPriceData>(() =>
    getFallbackSpotPrices(dso.priceArea),
  );
  const [isLoadingSpot, setIsLoadingSpot] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const nextSearch = encodeInputsToSearch(inputs);
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, '', nextSearch);
    }
  }, [inputs]);

  const loadSpotPrices = useCallback(
    async (forceRefresh = false, signal?: AbortSignal) => {
      setIsLoadingSpot(true);
      try {
        const data = await fetchSpotPrices(dso.priceArea, { forceRefresh, signal });
        setSpotData(data);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setSpotData(getFallbackSpotPrices(dso.priceArea));
        }
      } finally {
        setIsLoadingSpot(false);
      }
    },
    [dso.priceArea],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadSpotPrices(false, controller.signal);
    return () => controller.abort();
  }, [loadSpotPrices]);

  const handlePatchInputs = useCallback((patch: Partial<UserInputs>) => {
    setInputs((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs({ ...DEFAULT_USER_INPUTS });
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      window.prompt('Kopiér dette link til dit regnestykke:', url);
    }
  }, []);

  const summary = useMemo(() => calculateAll(inputs, spotData, dso), [inputs, spotData, dso]);
  const kmSeries = useMemo(
    () => generateKmBreakEvenSeries(inputs, spotData, dso),
    [inputs, spotData, dso],
  );
  const publicSeries = useMemo(
    () => generatePublicShareBreakEvenSeries(inputs, spotData, dso),
    [inputs, spotData, dso],
  );

  return (
    <div className="min-h-screen flex flex-col ai-bg text-slate-900 dark:text-[#e5e5e5] transition-colors">
      <Header
        spotData={spotData}
        isLoadingSpot={isLoadingSpot}
        onRefreshSpot={() => void loadSpotPrices(true)}
        onShare={() => void handleShare()}
        copiedShare={copiedShare}
        isDark={isDark}
        onToggleTheme={() => setIsDark((v) => !v)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <QuickScenarios inputs={inputs} onApply={setInputs} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            <QuickInputs inputs={inputs} dso={dso} onChange={handlePatchInputs} />
            <AdvancedInputs
              inputs={inputs}
              homeSummary={summary.homeSummary}
              onChange={handlePatchInputs}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <WinnerBanner
              summary={summary}
              inputs={inputs}
              dso={dso}
            />
            <BreakEvenCharts
              kmSeries={kmSeries}
              publicSeries={publicSeries}
              monthlyKwh={summary.totalAnnualKwh / 12}
              inputs={inputs}
              spotData={spotData}
              dso={dso}
              isDark={isDark}
            />
            <ProviderRanking results={summary.results} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
