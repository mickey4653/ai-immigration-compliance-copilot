/**
 * Output Formatter for OPT Compliance Scenario Analyzer
 * Formats scenario analysis into structured, readable output
 */

import {
  Scenario,
  ScenarioAnalysisOutput,
  FormattedScenario,
  Timeline,
  Status
} from "./scenario-types";
import { formatDate } from "./calculator";

/**
 * Formats scenario analysis into structured output
 */
export function formatScenarioAnalysis(
  scenarios: Scenario[],
  timeline: Timeline,
  status: Status
): ScenarioAnalysisOutput {
  // Sort scenarios by risk level (High → Medium → Low)
  const sortedScenarios = sortScenariosByRisk(scenarios);

  // Format each scenario
  const formattedScenarios = sortedScenarios.map(scenario => formatScenario(scenario));

  // Create summary and current situation
  const summary = createSummary(timeline, status);
  const currentSituation = createCurrentSituation(status, timeline);

  // Add disclaimers
  const disclaimers = createDisclaimers(scenarios);

  return {
    summary,
    currentSituation,
    scenarios: formattedScenarios,
    disclaimers
  };
}

/**
 * Sorts scenarios by risk level (High first, then Medium, then Low)
 */
function sortScenariosByRisk(scenarios: Scenario[]): Scenario[] {
  const riskOrder = { High: 0, Medium: 1, Low: 2 };
  return [...scenarios].sort((a, b) => {
    return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
  });
}

/**
 * Formats a single scenario
 */
function formatScenario(scenario: Scenario): FormattedScenario {
  return {
    title: scenario.title,
    riskLevel: scenario.riskLevel,
    description: scenario.description,
    timelineProjection: scenario.timelineProjection,
    recommendedActions: scenario.recommendedActions
  };
}

/**
 * Creates summary text
 */
function createSummary(timeline: Timeline, status: Status): string {
  let summary = "=== SCENARIO ANALYSIS SUMMARY ===\n\n";
  summary += `Current Status: ${status}\n`;
  summary += `OPT Period: ${formatDate(timeline.optStartDate)} to ${formatDate(timeline.optEndDate)}\n`;
  
  if (timeline.breakdown) {
    summary += `Duration: ${timeline.breakdown}\n`;
  }
  
  summary += `Grace Period Ends: ${formatDate(timeline.gracePeriodEndDate)}\n`;
  
  return summary;
}

/**
 * Creates current situation description
 */
function createCurrentSituation(status: Status, timeline: Timeline): string {
  let situation = "=== YOUR CURRENT SITUATION ===\n\n";
  
  switch (status) {
    case "Pre-OPT":
      situation += `Your OPT has not yet started. You are in the planning phase before your authorization begins on ${formatDate(timeline.optStartDate)}. `;
      situation += "This is an important time to prepare for your job search and understand OPT requirements.\n\n";
      situation += "💡 TIP: Use this time to research employers, prepare your resume, and understand what types of employment qualify for OPT in your field. ";
      situation += "You cannot begin working until your OPT start date, but you can prepare now to maximize your success.";
      break;
      
    case "Active OPT":
      situation += `You are currently in your OPT period, which ends on ${formatDate(timeline.optEndDate)}. `;
      situation += "It's important to maintain employment and track your unemployment days carefully to stay compliant.";
      break;
      
    case "Grace Period":
      situation += `You are in your 60-day grace period, which ends on ${formatDate(timeline.gracePeriodEndDate)}. `;
      situation += "This is a critical time to secure employment, change status, or prepare to depart the United States.";
      break;
      
    case "Authorization Expired":
      situation += `Your OPT authorization and grace period have expired. `;
      situation += "You should consult with your DSO or immigration attorney immediately to understand your options.";
      break;
  }
  
  return situation;
}

/**
 * Creates disclaimer text
 */
function createDisclaimers(scenarios: Scenario[]): string[] {
  const disclaimers: string[] = [];
  
  // Educational disclaimer
  disclaimers.push(
    "📚 EDUCATIONAL INFORMATION ONLY: These scenarios are educational projections based on current regulations " +
    "and your reported information. This analysis does not constitute legal advice."
  );
  
  // DSO consultation recommendation
  disclaimers.push(
    "👤 CONSULT PROFESSIONALS: Always consult with your Designated School Official (DSO) or a qualified immigration attorney " +
    "for guidance on your specific situation and before making any decisions."
  );
  
  // High risk emphasis
  const hasHighRisk = scenarios.some(s => s.riskLevel === "High");
  if (hasHighRisk) {
    disclaimers.push(
      "⚠️  URGENT CONSULTATION RECOMMENDED: Given the high-risk scenarios identified, we strongly recommend " +
      "consulting with your DSO or immigration attorney as soon as possible."
    );
  }
  
  // Regulation changes disclaimer
  disclaimers.push(
    "📋 SUBJECT TO CHANGE: Immigration regulations and policies may change. These scenarios are based on " +
    "current regulations and may not reflect future policy changes."
  );
  
  // Individual circumstances disclaimer
  disclaimers.push(
    "🔍 INDIVIDUAL CIRCUMSTANCES: Actual outcomes depend on your individual circumstances, official determinations " +
    "by USCIS and your DSO, and factors not captured in this analysis."
  );
  
  return disclaimers;
}

/**
 * Formats scenario output for display (used by demo)
 */
export function formatScenarioForDisplay(scenario: FormattedScenario): string {
  const riskEmoji = getRiskEmoji(scenario.riskLevel);
  const riskLabel = getRiskLabel(scenario.riskLevel);
  let output = "";
  
  output += `\n${riskEmoji} ${scenario.title} [${riskLabel}]\n`;
  output += "─".repeat(80) + "\n\n";
  output += `${scenario.description}\n`;
  
  if (scenario.timelineProjection) {
    output += `\n📅 Timeline Projection:\n${scenario.timelineProjection}\n`;
  }
  
  output += `\n✓ Recommended Actions:\n`;
  scenario.recommendedActions.forEach((action, index) => {
    output += `  ${index + 1}. ${action}\n`;
  });
  
  return output;
}

/**
 * Gets emoji for risk level
 */
function getRiskEmoji(riskLevel: string): string {
  switch (riskLevel) {
    case "High":
      return "🚨";
    case "Medium":
      return "⚠️";
    case "Low":
      return "✅";
    default:
      return "ℹ️";
  }
}

/**
 * Gets formatted label for risk level
 */
function getRiskLabel(riskLevel: string): string {
  switch (riskLevel) {
    case "High":
      return "HIGH RISK";
    case "Medium":
      return "MEDIUM RISK";
    case "Low":
      return "LOW RISK";
    default:
      return "UNKNOWN RISK";
  }
}
