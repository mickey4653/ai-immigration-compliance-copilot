/**
 * Action Recommender for OPT Compliance Scenario Analyzer
 * Generates specific recommended actions for each scenario
 */

import { Scenario, Timeline, UnemploymentAnalysis } from "./scenario-types";

/**
 * Generates recommended actions for a scenario
 */
export function recommendActions(
  scenario: Scenario,
  timeline: Timeline,
  unemployment: UnemploymentAnalysis
): string[] {
  switch (scenario.id) {
    case "high-unemployment":
      return getHighUnemploymentActions(unemployment);
    
    case "elevated-unemployment":
      return getElevatedUnemploymentActions();
    
    case "find-employment-urgent":
      return getFindEmploymentUrgentActions();
    
    case "find-employment-soon":
      return getFindEmploymentSoonActions();
    
    case "continued-employment":
      return getBaselineActions();
    
    case "job-loss":
      return getJobLossActions();
    
    case "approaching-expiration":
      return getApproachingExpirationActions(timeline);
    
    case "find-employment-grace":
      return getFindEmploymentGraceActions();
    
    case "grace-period-expiration":
      return getGracePeriodExpirationActions();
    
    case "status-change":
      return getStatusChangeActions();
    
    case "starting-opt":
      return getStartingOPTActions();
    
    case "employment-planning":
      return getEmploymentPlanningActions();
    
    case "status-expired":
      return getStatusExpiredActions();
    
    case "departure-planning":
      return getDeparturePlanningActions();
    
    default:
      return getDefaultActions();
  }
}

/**
 * Actions for high unemployment scenario (>80%)
 * If already exceeded limit (>100%), provide critical compliance guidance
 */
function getHighUnemploymentActions(unemployment: UnemploymentAnalysis): string[] {
  // Already exceeded the limit - non-compliance situation
  if (unemployment.percentageUsed > 100) {
    return [
      "URGENT: Consult with your DSO immediately - you have exceeded the unemployment limit",
      "Your OPT status may be in jeopardy - seek guidance on potential reinstatement options",
      "Document any employment you secure immediately and report to your DSO",
      "Consider consulting an immigration attorney about your options and next steps"
    ];
  }
  
  // Approaching limit but not yet exceeded
  return [
    "Intensify job search efforts immediately - apply to multiple positions daily",
    "Schedule consultation with your DSO to review your unemployment status",
    "Explore alternative employment options in your field, including contract or part-time positions",
    "Consider status change options if employment search is unsuccessful"
  ];
}

/**
 * Actions for elevated unemployment scenario (60-80%)
 */
function getElevatedUnemploymentActions(): string[] {
  return [
    "Increase job search efforts and apply to multiple positions weekly",
    "Monitor your unemployment days carefully to stay within the limit",
    "Consult with your DSO if you have questions about unemployment tracking",
    "Document all job search activities for your records"
  ];
}

/**
 * Actions for finding employment soon (medium priority)
 */
function getFindEmploymentSoonActions(): string[] {
  return [
    "Continue active job search and networking efforts",
    "Track unemployment days to ensure compliance",
    "Maintain communication with your DSO about your status",
    "Explore various employment options in your field of study"
  ];
}

/**
 * Actions for urgent employment finding
 */
function getFindEmploymentUrgentActions(): string[] {
  return [
    "Prioritize job search as your primary daily activity",
    "Network with alumni, professors, and industry contacts",
    "Consult with your DSO about unemployment day tracking and reporting",
    "Document all job search activities and applications for your records"
  ];
}

/**
 * Actions for baseline/continued employment scenario
 */
function getBaselineActions(): string[] {
  return [
    "Continue maintaining accurate employment records and documentation",
    "Track unemployment days carefully if you have any gaps in employment",
    "Stay informed about OPT regulations and any policy changes",
    "Plan ahead for OPT expiration and potential status transitions"
  ];
}

/**
 * Actions for job loss scenario
 */
function getJobLossActions(): string[] {
  return [
    "Report employment termination to your DSO within 10 business days",
    "Update your employment information in the SEVIS system promptly",
    "Document all job search activities and applications",
    "Consider consulting with your DSO about unemployment day tracking and next steps"
  ];
}

/**
 * Actions for approaching OPT expiration
 */
function getApproachingExpirationActions(timeline: Timeline): string[] {
  const actions = [
    "Check eligibility for STEM OPT extension if you have a qualifying degree",
    "Begin exploring H-1B or other status change options",
    "Consult with your DSO about timeline and available options",
    "Plan ahead for potential status transitions or departure from the U.S."
  ];

  if (timeline.breakdown) {
    // Already on STEM OPT
    actions[0] = "Explore H-1B, O-1, or other work visa options for after STEM OPT";
  }

  return actions;
}

/**
 * Actions for finding employment during grace period
 */
function getFindEmploymentGraceActions(): string[] {
  return [
    "Schedule urgent consultation with your DSO about your options",
    "Explore H-1B cap-gap extension if you have a pending or approved H-1B petition",
    "Consider other status change options (F-1 continuation, change of status)",
    "Prepare departure plans as a contingency if employment is not secured"
  ];
}

/**
 * Actions for grace period expiration scenario
 */
function getGracePeriodExpirationActions(): string[] {
  return [
    "Consult with your DSO immediately about your remaining options",
    "Explore emergency status change options if eligible",
    "Prepare to depart the U.S. before your grace period ends",
    "Gather all required documentation for any status change applications"
  ];
}

/**
 * Actions for status change scenario
 */
function getStatusChangeActions(): string[] {
  return [
    "Research visa categories you may be eligible for (H-1B, O-1, F-1 continuation, etc.)",
    "Consult with your DSO and/or immigration attorney about status change procedures",
    "Gather required documentation for status change applications",
    "File status change applications well before your grace period ends"
  ];
}

/**
 * Actions for starting OPT
 */
function getStartingOPTActions(): string[] {
  return [
    "Ensure you receive your EAD card before your OPT start date",
    "Understand the unemployment day limits (90 days for F-1 OPT, 150 for STEM OPT)",
    "Begin job search activities or prepare to start your approved employment",
    "Familiarize yourself with SEVIS reporting requirements"
  ];
}

/**
 * Actions for employment planning (Pre-OPT)
 */
function getEmploymentPlanningActions(): string[] {
  return [
    "Research companies and positions in your field of study",
    "Prepare your resume, cover letter, and interview skills",
    "Network with alumni and attend career fairs",
    "Understand what types of employment qualify for OPT in your field"
  ];
}

/**
 * Actions for expired status
 */
function getStatusExpiredActions(): string[] {
  return [
    "Consult with your DSO or immigration attorney immediately",
    "Understand the consequences of overstaying and options for remediation",
    "Explore reinstatement options if you qualify",
    "Prepare to depart the U.S. if no legal options are available"
  ];
}

/**
 * Actions for departure planning
 */
function getDeparturePlanningActions(): string[] {
  return [
    "Make travel arrangements to depart the United States",
    "Settle any outstanding obligations (housing, utilities, etc.)",
    "Gather important documents and records to take with you",
    "Consult with your DSO about the departure process and future re-entry"
  ];
}

/**
 * Default actions for unknown scenarios
 */
function getDefaultActions(): string[] {
  return [
    "Consult with your Designated School Official (DSO) for guidance",
    "Stay informed about OPT regulations and compliance requirements"
  ];
}
