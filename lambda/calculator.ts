import { addMonths, addDays, format } from "date-fns";
import { ValidatedInput, Timeline, Status, UnemploymentAnalysis } from "./types";

/**
 * Calculates the complete OPT timeline
 */
export function calculateTimeline(input: ValidatedInput): Timeline {
  const durationMonths = input.visaType === "F-1 OPT" ? 12 : 36;
  const optEndDate = addMonths(input.optStartDate, durationMonths);
  const gracePeriodEndDate = addDays(optEndDate, 60);

  const breakdown = input.visaType === "STEM OPT" 
    ? "12-month OPT + 24-month STEM extension"
    : null;

  return {
    optStartDate: input.optStartDate,
    optEndDate,
    gracePeriodEndDate,
    totalDurationMonths: durationMonths,
    breakdown
  };
}

/**
 * Assesses current status based on timeline and current date
 */
export function assessStatus(timeline: Timeline, currentDate: Date): Status {
  if (currentDate < timeline.optStartDate) {
    return "Pre-OPT";
  } else if (currentDate <= timeline.optEndDate) {
    return "Active OPT";
  } else if (currentDate <= timeline.gracePeriodEndDate) {
    return "Grace Period";
  } else {
    return "Authorization Expired";
  }
}

/**
 * Analyzes unemployment status and risk
 */
export function analyzeUnemployment(visaType: "F-1 OPT" | "STEM OPT", unemploymentDaysUsed: number): UnemploymentAnalysis {
  const limit = visaType === "F-1 OPT" ? 90 : 150;
  const remaining = limit - unemploymentDaysUsed;
  const percentageUsed = (unemploymentDaysUsed / limit) * 100;
  const isRisk = percentageUsed >= 80;

  return {
    limit,
    used: unemploymentDaysUsed,
    remaining,
    percentageUsed,
    isRisk
  };
}

/**
 * Formats a date to YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  // Use UTC to avoid timezone shifts
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
