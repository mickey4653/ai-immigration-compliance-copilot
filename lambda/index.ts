import { TimelineInput, TimelineResponse, ValidationError } from "./types";
import { validateInput } from "./validator";
import { calculateTimeline, assessStatus, analyzeUnemployment } from "./calculator";
import { formatOutput } from "./formatter";

/**
 * Main function that generates a complete timeline for OPT holders
 * 
 * @param input - User input containing visa type, dates, and unemployment info
 * @returns Timeline response with formatted output or validation errors
 */
export function generateTimeline(input: TimelineInput): TimelineResponse {
  // Step 1: Validate input
  const validationResult = validateInput(input);
  
  if (!validationResult.valid) {
    const errorResult = validationResult as { valid: false; errors: ValidationError[] };
    return {
      success: false,
      errors: errorResult.errors
    };
  }

  const validatedInput = validationResult.data;

  // Step 2: Calculate timeline
  const timeline = calculateTimeline(validatedInput);

  // Step 3: Assess current status
  const status = assessStatus(timeline, validatedInput.currentDate);

  // Step 4: Analyze unemployment
  const unemployment = analyzeUnemployment(
    validatedInput.visaType,
    validatedInput.unemploymentDaysUsed
  );

  // Step 5: Format output
  const output = formatOutput(timeline, status, unemployment);

  return {
    success: true,
    output,
    timeline,
    status,
    unemployment
  };
}

// Export types for external use
export * from "./types";
