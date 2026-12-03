export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-[#262626] mt-10 py-6 text-xs text-slate-500 dark:text-[#8f8f8f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="font-medium text-slate-700 dark:text-[#cccccc]">
            Clever Thinking (clever-thinking.bennetsen.dk) — Uafhængig dansk ladeberegner
          </p>
          <p>
            Ikke tilknyttet Clever A/S, OK, Norlys, EWII eller Looad. Priser og tariffer er vejledende
            2026-satser og kan finjusteres i Nørd-tilstand.
          </p>
        </div>
        <div className="text-left sm:text-right space-y-1">
          <p>
            Live spotpriser: Kilde: Energinet (
            <a
              href="https://www.energidataservice.dk"
              target="_blank"
              rel="noreferrer"
              className="text-[#0078d4] dark:text-[#3898ff] underline hover:opacity-80"
            >
              www.energidataservice.dk
            </a>
            ) · CC BY 4.0
          </p>
          <p>Beregningen afvikles 100% lokalt i din browser.</p>
        </div>
      </div>
    </footer>
  );
}
