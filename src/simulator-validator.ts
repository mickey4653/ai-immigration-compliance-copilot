/**
 * Parameter validation for Scenario Simulator
 */

import { SimulationState, ParameterValidation } from "./simulator-types";

/**
 * Validate all simulation parameters
 */
export function validateParameters(state: SimulationState): ParameterValidation {
  const errors = new Map<string, string>();
  const warnings = new Map<string, string>();

  // Validate visa type
  if (state.visaType !== "F-1 OPT" && state.visaType !== "STEM OPT") {
    errors.set("visaType", "Visa type must be 'F-1 OPT' or 'STEM OPT'");
  }

  // Validate date formats
  if (!isValidDateFormat(state.optStartDate)) {
    errors.set("optStartDate", "OPT start date must be in YYYY-MM-DD format");
  }

  if (!isValidDateFormat(state.currentDate)) {
    errors.set("currentDate", "Current date must be in YYYY-MM-DD format");
  }

  if (state.jobLossDate && !isValidDateFormat(state.jobLossDate)) {
    errors.set("jobLossDate", "Job loss date must be in YYYY-MM-DD format");
  }

  // Validate date ordering (only if dates are valid)
  if (isValidDateFormat(state.optStartDate) && isValidDateFormat(state.currentDate)) {
    const optStart = new Date(state.optStartDate + "T00:00:00.000Z");
    const current = new Date(state.currentDate + "T00:00:00.000Z");

    if (current < optStart) {
      // Allow Pre-OPT scenarios - this is valid for planning
      // No error, but could add a note
    }
  }

  // Validate job loss date ordering
  if (state.jobLossDate && isValidDateFormat(state.jobLossDate) && 
      isValidDateFormat(state.optStartDate) && isValidDateFormat(state.currentDate)) {
    const jobLoss = new Date(state.jobLossDate + "T00:00:00.000Z");
    const optStart = new Date(state.optStartDate + "T00:00:00.000Z");
    const current = new Date(state.currentDate + "T00:00:00.000Z");

    if (jobLoss < optStart) {
      errors.set("jobLossDate", "Job loss date cannot be before OPT start date");
    }

    if (jobLoss > current) {
      errors.set("jobLossDate", "Job loss date cannot be after current date");
    }
  }

  // Validate unemployment days
  if (!Number.isInteger(state.unemploymentDaysUsed)) {
    errors.set("unemploymentDaysUsed", "Unemployment days must be a whole number");
  } else if (state.unemploymentDaysUsed < 0) {
    errors.set("unemploymentDaysUsed", "Unemployment days cannot be negative");
  } else {
    // Check if exceeds limit (warning, not error)
    const limit = state.visaType === "F-1 OPT" ? 90 : 150;
    if (state.unemploymentDaysUsed > limit) {
      warnings.set(
        "unemploymentDaysUsed",
        `Unemployment days exceed the ${limit}-day limit. This represents a non-compliance scenario.`
      );
    }
  }

  return {
    valid: errors.size === 0,
    errors,
    warnings
  };
}

/**
 * Check if a string is a valid YYYY-MM-DD date
 */
function isValidDateFormat(dateString: string): boolean {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }

  const date = new Date(dateString + "T00:00:00.000Z");
  return !isNaN(date.getTime());
}
