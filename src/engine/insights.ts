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
  const { winner, cleverReference, homeSummary, breakEven } = summary;
  const winnerIsClever = winner.category === 'clever';

  // 1. Eksakt break-even eller konklusion
  if (inputs.twoEvs) {
    insights.push({
      title: '2 elbiler i husstanden',
      body: `Clever One kræver 2 separate abonnementer (${formatDkk(849 * 2)}/md. før tillæg), mens din egen ladeboks deles om 1 aftale til ${formatInt(summary.totalKm)} km/år.`,
      tone: 'blue',
    });
  } else if (breakEven.kmBreakEven !== null || breakEven.publicShareBreakEven !== null) {
    const kmPart =
      breakEven.kmBreakEven !== null
        ? `over ${formatInt(breakEven.kmBreakEven)} km/år`
        : 'over 80.000 km/år';
    const pubPart =
      breakEven.publicShareBreakEven !== null
        ? `eller over ${breakEven.publicShareBreakEven}% offentlig ladning`
        : '';

    insights.push({
      title: winnerIsClever ? 'Clever One slår alternativet' : 'Dit eksakte break-even',
      body: winnerIsClever
        ? `Med ${formatInt(summary.totalKm)} km/år er du over dit break-even (${kmPart}${pubPart ? ` ${pubPart}` : ''}).`
        : `Med dit nuværende mønster hos ${dso.name} skal du køre ${kmPart}${pubPart ? ` (${pubPart})` : ''}, før Clever One kan betale sig.`,
      tone: 'blue',
    });
  } else if (cleverReference) {
    const saving = cleverReference.annualCost - winner.annualCost;
    insights.push({
      title: 'Hjemmeladning afgør regnestykket',
      body: `Med ${formatKrPerUnit(homeSummary.actualHomeKwhPrice)}/kWh hjemme sparer du ${formatDkk(
        saving,
      )}/år med ${winner.shortName} fremfor Clever One.`,
      tone: 'blue',
    });
  }

  // 2. Arbitrage / Arbejdsplads
  if (inputs.workChargingPct > 0) {
    insights.push({
      title: `Arbejdsplads (${inputs.workChargingPct}%)`,
      body: `${formatInt(summary.workKwh)} kWh/år lades på jobbet til ${formatKrPerUnit(
        inputs.workChargingPrice,
      )}/kWh — de giver ingen tilbagebetaling eller energitillæg hos Clever.`,
      tone: 'cyan',
    });
  } else if (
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
  const cleverBilledKwh = summary.homeKwh + summary.publicKwh;
  const annualSurcharge = homeSummary.cleverEnergySurchargePerKwh * cleverBilledKwh;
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

export function buildShareSummaryText(
  summary: CalculationSummary,
  inputs: UserInputs,
  shareUrl: string,
): string {
  const { winner, cleverReference, totalKm, breakEven } = summary;
  const winnerIsClever = winner.category === 'clever';
  const diffText =
    !winnerIsClever && cleverReference
      ? `Sparer ${formatDkk(cleverReference.annualCost - winner.annualCost)}/år (${formatDkk(
          (cleverReference.annualCost - winner.annualCost) / 12,
        )}/md.) ift. ${cleverReference.shortName}.`
      : `Samlet pris: ${formatDkk(winner.monthlyCost)}/md. (${formatDkk(winner.annualCost)}/år).`;

  const breakEvenText =
    breakEven.kmBreakEven !== null
      ? `Break-even for Clever One: ~${formatInt(breakEven.kmBreakEven)} km/år.`
      : 'Break-even for Clever One ligger over 80.000 km/år med dette mønster.';

  return [
    `⚡ Clever Thinking (${formatInt(totalKm)} km/år, ${inputs.whPerKm} Wh/km):`,
    `🏆 Billigst: ${winner.name} (${formatDkk(winner.monthlyCost)}/md.)`,
    `💰 ${diffText}`,
    `📊 ${breakEvenText}`,
    `🔗 Se hele regnestykket: ${shareUrl}`,
  ].join('\n');
}
