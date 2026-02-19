import { TimelineInput, ValidatedInput, ValidationError } from "./types";

/**
 * Validates user input and returns parsed data or validation errors
 */
export function validateInput(input: TimelineInput): { valid: true; data: ValidatedInput } | { valid: false; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  // Validate visa type
  if (input.visaType !== "F-1 OPT" && input.visaType !== "STEM OPT") {
    errors.push({
      field: "visaType",
      message: 'Visa type must be either "F-1 OPT" or "STEM OPT"'
    });
  }

  // Validate and parse OPT start date
  const optStartDate = parseDate(input.optStartDate);
  if (!optStartDate) {
    errors.push({
      field: "optStartDate",
      message: "OPT start date must be a valid date in YYYY-MM-DD format"
    });
  }

  // Validate and parse current date
  const currentDate = parseDate(input.currentDate);
  if (!currentDate) {
    errors.push({
      field: "currentDate",
      message: "Current date must be a valid date in YYYY-MM-DD format"
    });
  }

  // Validate date ordering (only if both dates are valid)
  if (optStartDate && currentDate && currentDate < optStartDate) {
    errors.push({
      field: "currentDate",
      message: "Current date cannot be before OPT start date"
    });
  }

  // Validate unemployment days
  if (!Number.isInteger(input.unemploymentDaysUsed) || input.unemploymentDaysUsed < 0) {
    errors.push({
      field: "unemploymentDaysUsed",
      message: "Unemployment days used must be a non-negative integer"
    });
  }

  // Return errors if any
  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Return validated data
  return {
    valid: true,
    data: {
      visaType: input.visaType,
      optStartDate: optStartDate!,
      currentDate: currentDate!,
      unemploymentDaysUsed: input.unemploymentDaysUsed
    }
  };
}

/**
 * Parses a date string in YYYY-MM-DD format
 */
function parseDate(dateString: string): Date | null {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return null;
  }

  const date = new Date(dateString + "T00:00:00.000Z");
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return null;
  }

  return date;
}
