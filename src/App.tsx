import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdvancedInputs } from './components/AdvancedInputs';
import { BreakEvenCharts } from './components/BreakEvenCharts';
import { Footer } from './components/Footer';
import { type ActivePage, Header } from './components/Header';
import { ProviderRanking } from './components/ProviderRanking';
import { QuickInputs } from './components/QuickInputs';
import { QuickScenarios } from './components/QuickScenarios';
import { TripPlanner } from './components/TripPlanner';
import { WinnerBanner } from './components/WinnerBanner';
import { getFallbackSpotPrices } from './data/fallbackPrices';
import { getDsoById } from './data/gridTariffs';
import {
  calculateAll,
  DEFAULT_USER_INPUTS,
  generateKmBreakEvenSeries,
  generatePublicShareBreakEvenSeries,
} from './engine/calculator';
import { DEFAULT_TRIP_INPUTS } from './engine/tripCalculator';
import type { TripInputs } from './engine/tripTypes';
import { decodeTripInputsFromSearch, encodeTripInputsToSearch } from './engine/tripUrlState';
import type { SpotPriceData, UserInputs } from './engine/types';
import { decodeInputsFromSearch, encodeInputsToSearch } from './engine/urlState';
import { fetchSpotPrices } from './services/energiDataService';

function getPageFromPathname(pathname: string): ActivePage {
  return pathname.startsWith('/trip-planner') ? 'trip-planner' : 'calculator';
}

export function App() {
  const [activePage, setActivePage] = useState<ActivePage>(() =>
    typeof window !== 'undefined' ? getPageFromPathname(window.location.pathname) : 'calculator',
  );
  const [inputs, setInputs] = useState<UserInputs>(() =>
    typeof window !== 'undefined' && getPageFromPathname(window.location.pathname) === 'calculator'
      ? decodeInputsFromSearch(window.location.search)
      : { ...DEFAULT_USER_INPUTS },
  );
  const [tripInputs, setTripInputs] = useState<TripInputs>(() =>
    typeof window !== 'undefined' && getPageFromPathname(window.location.pathname) === 'trip-planner'
      ? decodeTripInputsFromSearch(window.location.search)
      : { ...DEFAULT_TRIP_INPUTS },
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
    const onPopState = () => {
      const nextPage = getPageFromPathname(window.location.pathname);
      setActivePage(nextPage);
      if (nextPage === 'calculator') {
        setInputs(decodeInputsFromSearch(window.location.search));
      } else {
        setTripInputs(decodeTripInputsFromSearch(window.location.search));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (activePage === 'calculator') {
      const nextSearch = encodeInputsToSearch(inputs);
      if (window.location.pathname !== '/' || window.location.search !== nextSearch) {
        window.history.replaceState(null, '', `/${nextSearch}`);
      }
    } else {
      const nextSearch = encodeTripInputsToSearch(tripInputs);
      if (window.location.pathname !== '/trip-planner' || window.location.search !== nextSearch) {
        window.history.replaceState(null, '', `/trip-planner${nextSearch}`);
      }
    }
  }, [activePage, inputs, tripInputs]);

  const handleNavigate = useCallback(
    (targetPage: ActivePage) => {
      if (targetPage === activePage) return;
      if (targetPage === 'trip-planner') {
        const syncedTrip: TripInputs = {
          ...tripInputs,
          evPresetId: inputs.evPresetId,
          whPerKm: inputs.whPerKm,
          isTeslaCar: inputs.evPresetId.startsWith('tesla-') ? true : tripInputs.isTeslaCar,
        };
        setTripInputs(syncedTrip);
        window.history.pushState(null, '', `/trip-planner${encodeTripInputsToSearch(syncedTrip)}`);
      } else {
        const syncedCalc: UserInputs = {
          ...inputs,
          evPresetId: tripInputs.evPresetId,
          whPerKm: tripInputs.whPerKm,
        };
        setInputs(syncedCalc);
        window.history.pushState(null, '', `/${encodeInputsToSearch(syncedCalc)}`);
      }
      setActivePage(targetPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activePage, inputs, tripInputs],
  );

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

  const handlePatchTripInputs = useCallback((patch: Partial<TripInputs>) => {
    setTripInputs((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs({ ...DEFAULT_USER_INPUTS });
  }, []);

  const handleResetTrip = useCallback(() => {
    setTripInputs({ ...DEFAULT_TRIP_INPUTS });
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      window.prompt('Kopiér dette link:', url);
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
        activePage={activePage}
        onNavigate={handleNavigate}
        spotData={spotData}
        isLoadingSpot={isLoadingSpot}
        onRefreshSpot={() => void loadSpotPrices(true)}
        onShare={() => void handleShare()}
        copiedShare={copiedShare}
        isDark={isDark}
        onToggleTheme={() => setIsDark((v) => !v)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activePage === 'calculator' ? (
          <>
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
                <WinnerBanner summary={summary} inputs={inputs} dso={dso} />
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
          </>
        ) : (
          <TripPlanner
            tripInputs={tripInputs}
            onChange={handlePatchTripInputs}
            onReset={handleResetTrip}
            isDark={isDark}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
