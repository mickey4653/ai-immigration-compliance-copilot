/**
 * Scenario Generator for OPT Compliance Scenario Analyzer
 * Generates relevant scenarios based on current OPT/STEM status
 */

import { Timeline, Status, UnemploymentAnalysis, Scenario } from "./scenario-types";
import { formatDate } from "./calculator";
import { differenceInDays, differenceInMonths } from "date-fns";

/**
 * Generates relevant scenarios based on current status
 */
export function generateScenarios(
  timeline: Timeline,
  status: Status,
  unemployment: UnemploymentAnalysis,
  currentDate: Date
): Scenario[] {
  const scenarios: Scenario[] = [];

  switch (status) {
    case "Active OPT":
      scenarios.push(...generateActiveOPTScenarios(timeline, unemployment, currentDate));
      break;
    case "Grace Period":
      scenarios.push(...generateGracePeriodScenarios(timeline, unemployment, currentDate));
      break;
    case "Pre-OPT":
      scenarios.push(...generatePreOPTScenarios(timeline));
      break;
    case "Authorization Expired":
      scenarios.push(...generateExpiredScenarios(timeline));
      break;
  }

  // Ensure at least 2 scenarios, limit to 4
  return scenarios.slice(0, 4);
}

/**
 * Generate scenarios for Active OPT status
 */
function generateActiveOPTScenarios(
  timeline: Timeline,
  unemployment: UnemploymentAnalysis,
  currentDate: Date
): Scenario[] {
  const scenarios: Scenario[] = [];
  const daysUntilExpiration = differenceInDays(timeline.optEndDate, currentDate);
  const monthsUntilExpiration = differenceInMonths(timeline.optEndDate, currentDate);

  // High unemployment scenarios (> 80%)
  if (unemployment.percentageUsed > 80) {
    scenarios.push({
      id: "high-unemployment",
      title: "High Unemployment Risk",
      description: `You have used ${unemployment.used} of ${unemployment.limit} unemployment days (${unemployment.percentageUsed.toFixed(1)}%). ` +
        `If you remain unemployed, you will reach the limit and risk status violation.`,
      riskLevel: "High", // Will be adjusted by classifier
      recommendedActions: [], // Will be filled by action recommender
      timelineProjection: unemployment.remaining > 0
        ? `Unemployment limit will be reached in approximately ${unemployment.remaining} days if unemployment continues.`
        : null
    });

    scenarios.push({
      id: "find-employment-urgent",
      title: "Finding Employment - Urgent",
      description: `With ${unemployment.remaining} unemployment days remaining, finding employment soon is critical to maintain your OPT status.`,
      riskLevel: "High",
      recommendedActions: [],
      timelineProjection: null
    });
  } else if (unemployment.percentageUsed >= 60) {
    // Medium unemployment scenarios (60-80%)
    scenarios.push({
      id: "elevated-unemployment",
      title: "Elevated Unemployment Risk",
      description: `You have used ${unemployment.used} of ${unemployment.limit} unemployment days (${unemployment.percentageUsed.toFixed(1)}%). ` +
        `Continue monitoring your unemployment status and maintain active job search efforts.`,
      riskLevel: "Medium", // Will be adjusted by classifier
      recommendedActions: [], // Will be filled by action recommender
      timelineProjection: unemployment.remaining > 0
        ? `Unemployment limit will be reached in approximately ${unemployment.remaining} days if unemployment continues.`
        : null
    });

    scenarios.push({
      id: "find-employment-soon",
      title: "Finding Employment - Important",
      description: `With ${unemployment.remaining} unemployment days remaining, finding employment soon is important to maintain compliance.`,
      riskLevel: "Medium",
      recommendedActions: [],
      timelineProjection: null
    });
  } else {
    // Baseline scenario for low unemployment
    scenarios.push({
      id: "continued-employment",
      title: "Continued Employment (Baseline)",
      description: `You are currently in good standing with ${unemployment.remaining} unemployment days remaining. ` +
        `Maintaining employment will keep you compliant through your OPT period.`,
      riskLevel: "Low",
      recommendedActions: [],
      timelineProjection: null
    });
  }

  // Job loss scenario
  scenarios.push({
    id: "job-loss",
    title: "Job Loss Scenario",
    description: `If you lose your current employment, you must report it to your DSO within 10 business days. ` +
      `You would have ${unemployment.remaining} unemployment days remaining to find new employment.`,
    riskLevel: unemployment.remaining < 30 ? "High" : "Medium",
    recommendedActions: [],
    timelineProjection: unemployment.remaining > 0
      ? `After job loss, unemployment limit would be reached in ${unemployment.remaining} days without new employment.`
      : null
  });

  // Approaching deadline scenario (if within 6 months)
  if (monthsUntilExpiration <= 6 && monthsUntilExpiration > 0) {
    scenarios.push({
      id: "approaching-expiration",
      title: "Approaching OPT Expiration",
      description: `Your OPT will expire on ${formatDate(timeline.optEndDate)} (in approximately ${monthsUntilExpiration} months). ` +
        `You should begin planning for status transitions or extensions.`,
      riskLevel: daysUntilExpiration < 90 ? "Medium" : "Low",
      recommendedActions: [],
      timelineProjection: `Grace period will begin on ${formatDate(timeline.optEndDate)} and end on ${formatDate(timeline.gracePeriodEndDate)}.`
    });
  }

  return scenarios;
}

/**
 * Generate scenarios for Grace Period status
 */
function generateGracePeriodScenarios(
  timeline: Timeline,
  unemployment: UnemploymentAnalysis,
  currentDate: Date
): Scenario[] {
  const daysRemaining = differenceInDays(timeline.gracePeriodEndDate, currentDate);

  return [
    {
      id: "find-employment-grace",
      title: "Finding Employment Before Grace Period Ends",
      description: `You have ${daysRemaining} days remaining in your grace period. ` +
        `Finding employment and obtaining work authorization before ${formatDate(timeline.gracePeriodEndDate)} would allow you to maintain status.`,
      riskLevel: daysRemaining < 30 ? "High" : "Medium",
      recommendedActions: [],
      timelineProjection: `Grace period ends on ${formatDate(timeline.gracePeriodEndDate)}.`
    },
    {
      id: "grace-period-expiration",
      title: "Grace Period Expiration",
      description: `If you do not find employment or change status before ${formatDate(timeline.gracePeriodEndDate)}, ` +
        `your authorization to remain in the U.S. will expire.`,
      riskLevel: "High",
      recommendedActions: [],
      timelineProjection: `You must depart the U.S. or change status by ${formatDate(timeline.gracePeriodEndDate)}.`
    },
    {
      id: "status-change",
      title: "Status Change Options",
      description: `You may be eligible to change to another status (e.g., H-1B, F-1 continuation, or other visa categories) ` +
        `before your grace period ends.`,
      riskLevel: "Medium",
      recommendedActions: [],
      timelineProjection: `Status change application should be filed before ${formatDate(timeline.gracePeriodEndDate)}.`
    }
  ];
}

/**
 * Generate scenarios for Pre-OPT status
 */
function generatePreOPTScenarios(timeline: Timeline): Scenario[] {
  return [
    {
      id: "starting-opt",
      title: "Starting OPT on Schedule",
      description: `Your OPT is scheduled to begin on ${formatDate(timeline.optStartDate)}. ` +
        `Ensure you have your EAD card and are prepared to begin employment or job search activities.`,
      riskLevel: "Low",
      recommendedActions: [],
      timelineProjection: `OPT period: ${formatDate(timeline.optStartDate)} to ${formatDate(timeline.optEndDate)}.`
    },
    {
      id: "employment-planning",
      title: "Initial Employment Planning",
      description: `Before your OPT starts, you should prepare your job search strategy and understand the unemployment day limits. ` +
        `You will have ${timeline.totalDurationMonths} months of work authorization.`,
      riskLevel: "Low",
      recommendedActions: [],
      timelineProjection: null
    }
  ];
}

/**
 * Generate scenarios for Authorization Expired status
 */
function generateExpiredScenarios(timeline: Timeline): Scenario[] {
  return [
    {
      id: "status-expired",
      title: "Authorization Expired",
      description: `Your OPT authorization and grace period expired on ${formatDate(timeline.gracePeriodEndDate)}. ` +
        `You should consult with your DSO or immigration attorney immediately about your options.`,
      riskLevel: "High",
      recommendedActions: [],
      timelineProjection: null
    },
    {
      id: "departure-planning",
      title: "Departure Planning",
      description: `If you have not changed status or extended your authorization, you should prepare to depart the United States. ` +
        `Overstaying can have serious consequences for future immigration benefits.`,
      riskLevel: "High",
      recommendedActions: [],
      timelineProjection: null
    }
  ];
}
