/**
 * Core types for Timeline Generator
 */

// Input from user
export type TimelineInput = {
  visaType: "F-1 OPT" | "STEM OPT";
  optStartDate: string; // YYYY-MM-DD
  currentDate: string; // YYYY-MM-DD
  unemploymentDaysUsed: number;
};

// Validated and parsed input
export type ValidatedInput = {
  visaType: "F-1 OPT" | "STEM OPT";
  optStartDate: Date;
  currentDate: Date;
  unemploymentDaysUsed: number;
};

// Calculated timeline
export type Timeline = {
  optStartDate: Date;
  optEndDate: Date;
  gracePeriodEndDate: Date;
  totalDurationMonths: number;
  breakdown: string | null;
};

// Current status
export type Status = "Pre-OPT" | "Active OPT" | "Grace Period" | "Authorization Expired";

// Unemployment analysis
export type UnemploymentAnalysis = {
  limit: number;
  used: number;
  remaining: number;
  percentageUsed: number;
  isRisk: boolean;
};

// Final output
export type FormattedOutput = {
  timelineSummary: string;
  currentStatus: string;
  unemploymentStatus: string;
  riskIndicators: string[];
  importantNotes: string[];
};

// Error type
export type ValidationError = {
  field: string;
  message: string;
};

export type ErrorResponse = {
  success: false;
  errors: ValidationError[];
};

export type SuccessResponse = {
  success: true;
  output: FormattedOutput;
  timeline?: Timeline;
  status?: Status;
  unemployment?: UnemploymentAnalysis;
};

export type TimelineResponse = SuccessResponse | ErrorResponse;
