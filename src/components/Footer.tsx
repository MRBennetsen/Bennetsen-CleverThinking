import { AlertCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-[#262626] mt-10 py-6 text-xs text-slate-500 dark:text-[#8f8f8f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 dark:bg-[#191714] px-4 py-3 flex items-start gap-2.5 text-slate-600 dark:text-[#b5b5b5]">
          <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-900 dark:text-white">
              Forbehold — vejledende beregning:
            </strong>{' '}
            Alle beregninger, priser, tariffer, afgifter, tilbagebetalingssatser og forbrugstal er
            udelukkende vejledende estimater. Der kan forekomme fejl, mangler eller prisændringer
            hos udbyderne — gennemtjek derfor altid de aktuelle priser og vilkår direkte hos
            udbyderen og dit netselskab, før du tegner abonnement eller køber ladeboks.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="font-medium text-slate-700 dark:text-[#cccccc]">
              Clever Thinking (clever-thinking.bennetsen.dk) — Uafhængig dansk ladeberegner
            </p>
            <p>
              Ikke tilknyttet Clever A/S, OK, Norlys, EWII, Spirii, Monta eller Looad. Satser kan
              finjusteres i Nørd-tilstand.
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
            <p>
              Beregningen afvikles 100% lokalt i din browser ·{' '}
              <a
                href="https://github.com/MRBennetsen/Bennetsen-CleverThinking/issues/new"
                target="_blank"
                rel="noreferrer"
                className="text-[#0078d4] dark:text-[#3898ff] underline hover:opacity-80"
              >
                Mangler din bil eller udbyder?
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
