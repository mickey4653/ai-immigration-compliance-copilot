/**
 * Types for OPT Compliance Scenario Analyzer
 * Builds on Timeline Generator types
 */

import {
  Timeline,
  Status,
  UnemploymentAnalysis,
  TimelineInput,
  ValidationError,
  FormattedOutput as TimelineOutput
} from "./types";

// Re-export Timeline Generator types for convenience
export type {
  Timeline,
  Status,
  UnemploymentAnalysis,
  TimelineInput,
  ValidationError,
  TimelineOutput
};

/**
 * Risk level classification for scenarios
 */
export type RiskLevel = "Low" | "Medium" | "High";

/**
 * A scenario representing a potential future situation
 */
export type Scenario = {
  id: string;
  title: string;
  description: string;
  riskLevel: RiskLevel;
  recommendedActions: string[];
  timelineProjection: string | null;
};

/**
 * Formatted scenario for output
 */
export type FormattedScenario = {
  title: string;
  riskLevel: RiskLevel;
  description: string;
  timelineProjection: string | null;
  recommendedActions: string[];
};

/**
 * Complete scenario analysis output
 */
export type ScenarioAnalysisOutput = {
  summary: string;
  currentSituation: string;
  scenarios: FormattedScenario[];
  disclaimers: string[];
};

/**
 * Input for scenario analysis (same as Timeline Generator)
 */
export type ScenarioAnalysisInput = TimelineInput;

/**
 * Response from scenario analysis
 */
export type ScenarioAnalysisResponse =
  | {
      success: true;
      timelineOutput: TimelineOutput;
      scenarioAnalysis: ScenarioAnalysisOutput;
    }
  | {
      success: false;
      errors: ValidationError[];
    };
