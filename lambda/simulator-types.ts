/**
 * Types for Scenario Simulator
 * Interactive tool for exploring OPT compliance scenarios
 */

import {
  TimelineInput,
  TimelineResponse,
  ValidationError,
  FormattedOutput as TimelineOutput
} from "./types";
import { ScenarioAnalysisOutput, RiskLevel, FormattedScenario } from "./scenario-types";

/**
 * Simulation state containing all adjustable parameters
 */
export type SimulationState = {
  // Current parameters
  visaType: "F-1 OPT" | "STEM OPT";
  optStartDate: string; // YYYY-MM-DD
  currentDate: string; // YYYY-MM-DD
  unemploymentDaysUsed: number;

  // Optional job loss simulation
  jobLossDate: string | null; // YYYY-MM-DD

  // Baseline (original values)
  baseline: {
    visaType: "F-1 OPT" | "STEM OPT";
    optStartDate: string;
    currentDate: string;
    unemploymentDaysUsed: number;
  } | null;
};

/**
 * Result of simulation calculation
 */
export type SimulationResult = {
  timeline: TimelineOutput;
  scenarios: ScenarioAnalysisOutput;
  riskLevel: RiskLevel;
  primaryScenario: FormattedScenario;
};

/**
 * Parameter validation result
 */
export type ParameterValidation = {
  valid: boolean;
  errors: Map<string, string>; // field name -> error message
  warnings: Map<string, string>; // field name -> warning message
};
