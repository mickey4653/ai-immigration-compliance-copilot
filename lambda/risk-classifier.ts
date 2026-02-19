/**
 * Risk Classifier for OPT Compliance Scenario Analyzer
 * Assigns risk levels (Low/Medium/High) to scenarios
 */

import { Scenario, RiskLevel, Timeline, UnemploymentAnalysis } from "./scenario-types";
import { differenceInDays } from "date-fns";

/**
 * Classifies risk level for a scenario based on compliance factors
 */
export function classifyRisk(
  scenario: Scenario,
  timeline: Timeline,
  unemployment: UnemploymentAnalysis,
  currentDate: Date
): RiskLevel {
  const unemploymentPercentage = unemployment.percentageUsed;
  const daysUntilGracePeriodEnd = differenceInDays(timeline.gracePeriodEndDate, currentDate);
  const daysUntilOPTEnd = differenceInDays(timeline.optEndDate, currentDate);
  const unemploymentDaysRemaining = unemployment.remaining;

  // High Risk Conditions
  if (isHighRisk(
    scenario,
    unemploymentPercentage,
    unemploymentDaysRemaining,
    daysUntilGracePeriodEnd,
    daysUntilOPTEnd
  )) {
    return "High";
  }

  // Medium Risk Conditions
  if (isMediumRisk(
    scenario,
    unemploymentPercentage,
    unemploymentDaysRemaining,
    daysUntilGracePeriodEnd,
    daysUntilOPTEnd
  )) {
    return "Medium";
  }

  // Default to Low Risk
  return "Low";
}

/**
 * Determines if scenario meets High risk criteria
 */
function isHighRisk(
  scenario: Scenario,
  unemploymentPercentage: number,
  unemploymentDaysRemaining: number,
  daysUntilGracePeriodEnd: number,
  daysUntilOPTEnd: number
): boolean {
  // Unemployment > 80% of limit
  if (unemploymentPercentage > 80) {
    return true;
  }

  // Grace period with < 30 days remaining
  if (daysUntilGracePeriodEnd > 0 && daysUntilGracePeriodEnd < 30) {
    return true;
  }

  // Job loss scenario with < 30 unemployment days remaining
  if (scenario.id === "job-loss" && unemploymentDaysRemaining < 30) {
    return true;
  }

  // OPT expiration within 30 days with no extension plan
  if (daysUntilOPTEnd > 0 && daysUntilOPTEnd < 30) {
    return true;
  }

  // High unemployment or expired scenarios
  if (scenario.id === "high-unemployment" || 
      scenario.id === "grace-period-expiration" ||
      scenario.id === "status-expired" ||
      scenario.id === "departure-planning") {
    return true;
  }

  return false;
}

/**
 * Determines if scenario meets Medium risk criteria
 */
function isMediumRisk(
  scenario: Scenario,
  unemploymentPercentage: number,
  unemploymentDaysRemaining: number,
  daysUntilGracePeriodEnd: number,
  daysUntilOPTEnd: number
): boolean {
  // Unemployment 60-80% of limit
  if (unemploymentPercentage >= 60 && unemploymentPercentage <= 80) {
    return true;
  }

  // Grace period with 30-60 days remaining
  if (daysUntilGracePeriodEnd >= 30 && daysUntilGracePeriodEnd <= 60) {
    return true;
  }

  // OPT expiration within 90 days
  if (daysUntilOPTEnd > 0 && daysUntilOPTEnd < 90) {
    return true;
  }

  // Job loss scenario with 30-60 unemployment days remaining
  if (scenario.id === "job-loss" && 
      unemploymentDaysRemaining >= 30 && 
      unemploymentDaysRemaining <= 60) {
    return true;
  }

  // Medium risk scenarios
  if (scenario.id === "elevated-unemployment" ||
      scenario.id === "find-employment-soon" ||
      scenario.id === "find-employment-grace" ||
      scenario.id === "status-change" ||
      scenario.id === "approaching-expiration") {
    return true;
  }

  return false;
}
