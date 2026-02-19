/**
 * Calculation engine for Scenario Simulator
 * Coordinates Timeline Generator and Scenario Analyzer
 */

import { SimulationState, SimulationResult } from "./simulator-types";
import { TimelineInput, ValidationError } from "./types";
import { generateTimeline } from "./index";
import { analyzeScenarios } from "./scenario-analyzer";
import { calculateUnemploymentFromJobLoss } from "./simulator-calculator";

/**
 * Calculate simulation results by coordinating Timeline Generator and Scenario Analyzer
 * 
 * @param state - Current simulation state
 * @returns Simulation result or validation errors
 */
export function calculateSimulation(
  state: SimulationState
): SimulationResult | { errors: ValidationError[] } {
  // Step 1: Calculate effective unemployment days
  const effectiveUnemployment = calculateEffectiveUnemployment(state);

  // Step 2: Convert state to TimelineInput
  const timelineInput: TimelineInput = {
    visaType: state.visaType,
    optStartDate: state.optStartDate,
    currentDate: state.currentDate,
    unemploymentDaysUsed: effectiveUnemployment
  };

  // Step 3: For Pre-OPT scenarios (current date before OPT start),
  // use Scenario Analyzer directly as it handles Pre-OPT specially
  const currentDate = new Date(state.currentDate + "T00:00:00.000Z");
  const optStartDate = new Date(state.optStartDate + "T00:00:00.000Z");
  
  if (currentDate < optStartDate) {
    // Pre-OPT: Use Scenario Analyzer which handles this case
    const scenarioResponse = analyzeScenarios(timelineInput);

    if (!scenarioResponse.success) {
      const errorResponse = scenarioResponse as { success: false; errors: ValidationError[] };
      return { errors: errorResponse.errors };
    }

    const primaryScenario = extractPrimaryScenario(
      scenarioResponse.scenarioAnalysis.scenarios
    );
    const riskLevel = primaryScenario.riskLevel;

    return {
      timeline: scenarioResponse.timelineOutput,
      scenarios: scenarioResponse.scenarioAnalysis,
      riskLevel,
      primaryScenario
    };
  }

  // Step 4: Call Timeline Generator for normal scenarios
  const timelineResponse = generateTimeline(timelineInput);

  if (!timelineResponse.success) {
    const errorResponse = timelineResponse as { success: false; errors: ValidationError[] };
    return { errors: errorResponse.errors };
  }

  // Step 5: Call Scenario Analyzer
  const scenarioResponse = analyzeScenarios(timelineInput);

  if (!scenarioResponse.success) {
    const errorResponse = scenarioResponse as { success: false; errors: ValidationError[] };
    return { errors: errorResponse.errors };
  }

  // Step 6: Extract primary scenario and risk level
  const primaryScenario = extractPrimaryScenario(
    scenarioResponse.scenarioAnalysis.scenarios
  );
  const riskLevel = primaryScenario.riskLevel;

  // Step 7: Return combined results
  return {
    timeline: timelineResponse.output,
    scenarios: scenarioResponse.scenarioAnalysis,
    riskLevel,
    primaryScenario
  };
}

/**
 * Calculate effective unemployment days considering job loss date
 */
function calculateEffectiveUnemployment(state: SimulationState): number {
  if (state.jobLossDate) {
    return calculateUnemploymentFromJobLoss(
      state.optStartDate,
      state.jobLossDate,
      state.currentDate,
      state.baseline?.unemploymentDaysUsed || 0
    );
  }
  return state.unemploymentDaysUsed;
}

/**
 * Extract the primary (most relevant) scenario from the list
 * For current situation, prioritize baseline/current scenarios over hypothetical ones
 * Returns the most relevant scenario based on current status
 */
function extractPrimaryScenario(scenarios: any[]): any {
  if (scenarios.length === 0) {
    throw new Error("No scenarios generated");
  }

  // First, check if there's a High risk scenario that's NOT hypothetical
  const highRiskCurrent = scenarios.find(
    (s) => s.riskLevel === "High" && !isHypotheticalScenarioByTitle(s.title)
  );
  if (highRiskCurrent) return highRiskCurrent;

  // Then check for any High risk scenario
  const highRisk = scenarios.find((s) => s.riskLevel === "High");
  if (highRisk) return highRisk;

  // For Low/Medium risk situations, prioritize baseline/continued employment
  // This represents the current actual situation, not hypothetical scenarios
  const baseline = scenarios.find(
    (s) => s.title.includes("Continued Employment") || 
           s.title.includes("Baseline") || 
           s.title.includes("Starting OPT")
  );
  if (baseline) return baseline;

  // Check for Medium risk current scenarios (non-hypothetical)
  const mediumRiskCurrent = scenarios.find(
    (s) => s.riskLevel === "Medium" && !isHypotheticalScenarioByTitle(s.title)
  );
  if (mediumRiskCurrent) return mediumRiskCurrent;

  // Then any Medium risk
  const mediumRisk = scenarios.find((s) => s.riskLevel === "Medium");
  if (mediumRisk) return mediumRisk;

  // Finally, first scenario
  return scenarios[0];
}

/**
 * Check if a scenario is hypothetical (not current situation) based on title
 */
function isHypotheticalScenarioByTitle(title: string): boolean {
  const hypotheticalKeywords = [
    "Job Loss",
    "Finding Employment",
    "Status Change",
    "Departure Planning",
    "Approaching"
  ];
  return hypotheticalKeywords.some(keyword => title.includes(keyword));
}
