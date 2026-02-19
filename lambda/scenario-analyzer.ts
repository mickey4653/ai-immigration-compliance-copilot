/**
 * OPT Compliance Scenario Analyzer
 * Main integration module that coordinates scenario analysis
 */

import { generateTimeline } from "./index";
import { calculateTimeline } from "./calculator";
import { generateScenarios } from "./scenario-generator";
import { classifyRisk } from "./risk-classifier";
import { recommendActions } from "./action-recommender";
import { formatScenarioAnalysis } from "./scenario-formatter";
import { addMonths, addDays } from "date-fns";
import {
  ScenarioAnalysisInput,
  ScenarioAnalysisResponse,
  Timeline,
  Status,
  UnemploymentAnalysis,
  TimelineOutput,
  ValidationError
} from "./scenario-types";

/**
 * Main function that analyzes scenarios for OPT holders
 * Integrates with Timeline Generator and adds scenario analysis
 * 
 * @param input - User input containing visa type, dates, and unemployment info
 * @returns Scenario analysis response with timeline and scenarios, or validation errors
 */
export function analyzeScenarios(input: ScenarioAnalysisInput): ScenarioAnalysisResponse {
  // Special handling for Pre-OPT: if current date is before OPT start, handle gracefully
  const currentDate = new Date(input.currentDate + "T00:00:00.000Z");
  const optStartDate = new Date(input.optStartDate + "T00:00:00.000Z");
  
  if (currentDate < optStartDate) {
    return handlePreOPTScenario(input, currentDate, optStartDate);
  }

  // Step 1: Get timeline data from Timeline Generator
  const timelineResponse = generateTimeline(input);

  // Step 2: Handle validation errors
  if (!timelineResponse.success) {
    const errorResponse = timelineResponse as { success: false; errors: ValidationError[] };
    return {
      success: false,
      errors: errorResponse.errors
    };
  }

  // Step 3: Extract timeline data
  const { timeline, status, unemployment } = extractTimelineData(
    timelineResponse.output,
    input
  );

  // Step 4: Generate scenarios
  const scenarios = generateScenarios(timeline, status, unemployment, currentDate);

  // Step 5: Classify risk for each scenario
  scenarios.forEach(scenario => {
    scenario.riskLevel = classifyRisk(scenario, timeline, unemployment, currentDate);
  });

  // Step 6: Generate recommended actions for each scenario
  scenarios.forEach(scenario => {
    scenario.recommendedActions = recommendActions(scenario, timeline, unemployment);
  });

  // Step 7: Format output
  const scenarioAnalysis = formatScenarioAnalysis(scenarios, timeline, status);

  return {
    success: true,
    timelineOutput: timelineResponse.output,
    scenarioAnalysis
  };
}

// Export types for external use
export * from "./scenario-types";

/**
 * Handles Pre-OPT scenario when current date is before OPT start
 * Creates a friendly planning scenario without validation errors
 */
function handlePreOPTScenario(
  input: ScenarioAnalysisInput,
  currentDate: Date,
  optStartDate: Date
): ScenarioAnalysisResponse {
  // Calculate timeline manually for Pre-OPT
  const durationMonths = input.visaType === "F-1 OPT" ? 12 : 36;
  const optEndDate = addMonths(optStartDate, durationMonths);
  const gracePeriodEndDate = addDays(optEndDate, 60);
  
  const timeline: Timeline = {
    optStartDate,
    optEndDate,
    gracePeriodEndDate,
    totalDurationMonths: durationMonths,
    breakdown: input.visaType === "STEM OPT" 
      ? "12-month OPT + 24-month STEM extension"
      : null
  };

  const status: Status = "Pre-OPT";
  
  const unemployment: UnemploymentAnalysis = {
    limit: input.visaType === "F-1 OPT" ? 90 : 150,
    used: 0,
    remaining: input.visaType === "F-1 OPT" ? 90 : 150,
    percentageUsed: 0,
    isRisk: false
  };

  // Generate Pre-OPT scenarios
  const scenarios = generateScenarios(timeline, status, unemployment, currentDate);

  // Classify risk and add actions
  scenarios.forEach(scenario => {
    scenario.riskLevel = classifyRisk(scenario, timeline, unemployment, currentDate);
    scenario.recommendedActions = recommendActions(scenario, timeline, unemployment);
  });

  // Format output
  const scenarioAnalysis = formatScenarioAnalysis(scenarios, timeline, status);

  // Create a simplified timeline output for Pre-OPT
  const timelineOutput: TimelineOutput = {
    timelineSummary: createPreOPTTimelineSummary(timeline),
    currentStatus: createPreOPTCurrentStatus(timeline),
    unemploymentStatus: createPreOPTUnemploymentStatus(unemployment),
    riskIndicators: [],
    importantNotes: [
      "📚 EDUCATIONAL INFORMATION ONLY: This timeline is for educational purposes and does not constitute legal advice.",
      "👤 CONSULT PROFESSIONALS: Always consult with your Designated School Official (DSO) or a qualified immigration attorney for guidance on your specific situation.",
      "📅 VERIFY DATES: Ensure all dates match your official EAD card and I-20 documents once received."
    ]
  };

  return {
    success: true,
    timelineOutput,
    scenarioAnalysis
  };
}

/**
 * Creates timeline summary for Pre-OPT
 */
function createPreOPTTimelineSummary(timeline: Timeline): string {
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  let summary = "=== TIMELINE SUMMARY ===\n\n";
  summary += `OPT Start Date: ${formatDate(timeline.optStartDate)}\n`;
  summary += `OPT End Date: ${formatDate(timeline.optEndDate)}\n`;
  summary += `Grace Period End Date: ${formatDate(timeline.gracePeriodEndDate)}\n`;
  summary += `Total Duration: ${timeline.totalDurationMonths} months\n`;
  
  if (timeline.breakdown) {
    summary += `Breakdown: ${timeline.breakdown}\n`;
  }

  return summary;
}

/**
 * Creates current status for Pre-OPT
 */
function createPreOPTCurrentStatus(timeline: Timeline): string {
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  let statusText = "=== CURRENT STATUS ===\n\n";
  statusText += `Status: Pre-OPT\n\n`;
  statusText += `Your OPT has not yet started. It will begin on ${formatDate(timeline.optStartDate)}.\n`;
  statusText += `This is your planning phase - use this time to prepare for your job search and understand OPT requirements.\n`;

  return statusText;
}

/**
 * Creates unemployment status for Pre-OPT
 */
function createPreOPTUnemploymentStatus(unemployment: UnemploymentAnalysis): string {
  let status = "=== UNEMPLOYMENT STATUS ===\n\n";
  status += `Unemployment Limit: ${unemployment.limit} days\n`;
  status += `Days Used: 0 days (OPT not yet started)\n`;
  status += `Days Available: ${unemployment.limit} days\n`;
  status += `Percentage Used: 0.0%\n`;

  return status;
}

/**
 * Extracts timeline data from Timeline Generator output
 * This is a helper function to parse the formatted output back into structured data
 */
function extractTimelineData(
  output: TimelineOutput,
  input: ScenarioAnalysisInput
): {
  timeline: Timeline;
  status: Status;
  unemployment: UnemploymentAnalysis;
} {
  // Parse dates from timeline summary
  const timelineSummary = output.timelineSummary;
  const optStartMatch = timelineSummary.match(/OPT Start Date: (\d{4}-\d{2}-\d{2})/);
  const optEndMatch = timelineSummary.match(/OPT End Date: (\d{4}-\d{2}-\d{2})/);
  const graceEndMatch = timelineSummary.match(/Grace Period End Date: (\d{4}-\d{2}-\d{2})/);
  const durationMatch = timelineSummary.match(/Total Duration: (\d+) months/);
  const breakdownMatch = timelineSummary.match(/Breakdown: (.+)/);

  // Parse status from current status section
  const statusMatch = output.currentStatus.match(/Status: (.+)/);
  const status = (statusMatch ? statusMatch[1] : "Active OPT") as Status;

  // Parse unemployment data from unemployment status section
  const unemploymentStatus = output.unemploymentStatus;
  const limitMatch = unemploymentStatus.match(/Unemployment Limit: (\d+) days/);
  const usedMatch = unemploymentStatus.match(/Days Used: (\d+) days/);
  const remainingMatch = unemploymentStatus.match(/Days Remaining: (-?\d+) days/);
  const percentageMatch = unemploymentStatus.match(/Percentage Used: ([\d.]+)%/);

  const timeline: Timeline = {
    optStartDate: new Date(optStartMatch![1] + "T00:00:00.000Z"),
    optEndDate: new Date(optEndMatch![1] + "T00:00:00.000Z"),
    gracePeriodEndDate: new Date(graceEndMatch![1] + "T00:00:00.000Z"),
    totalDurationMonths: parseInt(durationMatch![1]),
    breakdown: breakdownMatch ? breakdownMatch[1] : null
  };

  const unemployment: UnemploymentAnalysis = {
    limit: parseInt(limitMatch![1]),
    used: parseInt(usedMatch![1]),
    remaining: parseInt(remainingMatch![1]),
    percentageUsed: parseFloat(percentageMatch![1]),
    isRisk: output.riskIndicators.length > 0
  };

  return { timeline, status, unemployment };
}
