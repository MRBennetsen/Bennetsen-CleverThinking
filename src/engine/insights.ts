import { formatDkk, formatInt, formatKrPerUnit } from '../utils/format';
import type { CalculationSummary, GridTariff, UserInputs } from './types';

export interface AiInsightItem {
  title: string;
  body: string;
  tone: 'blue' | 'cyan' | 'amber';
}

export function generateAiInsights(
  summary: CalculationSummary,
  inputs: UserInputs,
  dso: GridTariff,
): AiInsightItem[] {
  const insights: AiInsightItem[] = [];
  const { winner, cleverReference, homeSummary } = summary;
  const winnerIsClever = winner.category === 'clever';

  // 1. Konklusion & årsag
  if (inputs.twoEvs) {
    insights.push({
      title: '2 elbiler i husstanden',
      body: `Clever One kræver 2 separate abonnementer (${formatDkk(849 * 2)}/md. før forbrug), mens din egen ladeboks deles om 1 aftale til ${formatInt(summary.totalKm)} km/år.`,
      tone: 'blue',
    });
  } else if (!inputs.hasHomeCharger) {
    insights.push({
      title: 'Uden hjemmelader',
      body: `Ved 100 % offentlig opladning på ${formatInt(summary.totalAnnualKwh)} kWh/år ${
        winnerIsClever
          ? 'vinder Clever One (uden boks), fordi ude-prisen per kWh overstiger fastprisen.'
          : `er ${winner.shortName} billigst i forhold til faste månedlige gebyrer.`
      }`,
      tone: 'blue',
    });
  } else if (winnerIsClever) {
    insights.push({
      title: 'Høj kørsel eller meget udeladning',
      body: `Med ${formatInt(summary.totalKm)} km/år og ${100 - inputs.homeChargingPct}% offentlig opladning slår Clevers faste netværksadgang prisen på spot + lynladning.`,
      tone: 'blue',
    });
  } else if (cleverReference) {
    const saving = cleverReference.annualCost - winner.annualCost;
    insights.push({
      title: 'Hjemmeladning afgør regnestykket',
      body: `Fordi ${inputs.homeChargingPct}% lades hjemme hos ${dso.name} til ${formatKrPerUnit(
        homeSummary.actualHomeKwhPrice,
      )}/kWh, sparer du ${formatDkk(saving)}/år med ${winner.shortName} fremfor Clever One.`,
      tone: 'blue',
    });
  }

  // 2. Arbitrage / ladevaner
  if (
    inputs.hasHomeCharger &&
    summary.homeKwh > 0 &&
    cleverReference?.cleverArbitrageNet !== null &&
    cleverReference?.cleverArbitrageNet !== undefined
  ) {
    if (cleverReference.cleverArbitrageNet < -100) {
      insights.push({
        title: 'Nat-arbitrage optimeret',
        body: `Smartladning (00–06) giver ${formatDkk(
          Math.abs(cleverReference.cleverArbitrageNet),
        )}/år i tilbagebetalings-overskud på Clever One med egen elaftale.`,
        tone: 'cyan',
      });
    } else if (cleverReference.cleverArbitrageNet > 100) {
      insights.push({
        title: 'Spidslast-advarsel (17–21)',
        body: `Opladning i kogespidsen koster ${formatDkk(
          cleverReference.cleverArbitrageNet,
        )}/år ekstra ift. Clevers tilbagebetaling. Skift til natteladning eller Clever Power.`,
        tone: 'amber',
      });
    }
  }

  // 3. Energitillæg
  const annualSurcharge = homeSummary.cleverEnergySurchargePerKwh * summary.totalAnnualKwh;
  const modeLabel =
    inputs.energySurchargeMode === '2026-avg'
      ? '2026-snit'
      : inputs.energySurchargeMode === 'live'
        ? 'Live Energinet'
        : 'Manuel sats';
  if (annualSurcharge > 10) {
    insights.push({
      title: `Energitillæg (${modeLabel})`,
      body: `Med ${formatKrPerUnit(homeSummary.cleverEnergySurchargePerKwh)}/kWh lægger energitillægget ${formatDkk(
        annualSurcharge,
      )}/år (${formatDkk(annualSurcharge / 12)}/md.) oven i Clever One.`,
      tone: 'amber',
    });
  } else {
    insights.push({
      title: `Energitillæg (${modeLabel})`,
      body: 'Spotprisen ligger under grænsen på 0,89 kr./kWh inkl. moms — energitillægget er 0 kr./år.',
      tone: 'cyan',
    });
  }

  // 4. Afgiftsregime
  insights.push({
    title: inputs.taxRegime === '2026-2027' ? '2026–2027 afgiftsregime' : '2028+ afgiftsregime',
    body:
      inputs.taxRegime === '2026-2027'
        ? 'Elafgiften er ~1 øre/kWh frem til 2028. Klassisk refusion giver under 25 kr./år, så rå strømpris og spottillæg er afgørende.'
        : 'Ved ~90 øre/kWh elafgift i 2028+ genopstår refusionen (~0,89 kr./kWh) for udbydere med serviceaftale, mens egen boks uden aftale bliver dyrere.',
    tone: 'blue',
  });

  return insights.slice(0, 4);
}
