import { Timeline, Status, UnemploymentAnalysis, FormattedOutput } from "./types";
import { formatDate } from "./calculator";

/**
 * Formats all calculated data into structured, human-readable output
 */
export function formatOutput(
  timeline: Timeline,
  status: Status,
  unemployment: UnemploymentAnalysis
): FormattedOutput {
  // Timeline Summary
  const timelineSummary = formatTimelineSummary(timeline);

  // Current Status
  const currentStatus = formatCurrentStatus(status, timeline);

  // Unemployment Status
  const unemploymentStatus = formatUnemploymentStatus(unemployment);

  // Risk Indicators
  const riskIndicators = formatRiskIndicators(unemployment, status);

  // Important Notes
  const importantNotes = formatImportantNotes(unemployment.isRisk);

  return {
    timelineSummary,
    currentStatus,
    unemploymentStatus,
    riskIndicators,
    importantNotes
  };
}

function formatTimelineSummary(timeline: Timeline): string {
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

function formatCurrentStatus(status: Status, timeline: Timeline): string {
  let statusText = "=== CURRENT STATUS ===\n\n";
  statusText += `Status: ${status}\n\n`;

  switch (status) {
    case "Pre-OPT":
      statusText += `Your OPT has not yet started. It will begin on ${formatDate(timeline.optStartDate)}.\n`;
      break;
    case "Active OPT":
      statusText += `Your OPT is currently active. It will end on ${formatDate(timeline.optEndDate)}.\n`;
      break;
    case "Grace Period":
      statusText += `You are in your 60-day grace period. It ends on ${formatDate(timeline.gracePeriodEndDate)}.\n`;
      statusText += `During this time, you may prepare to depart the U.S., change status, or transfer to another school.\n`;
      break;
    case "Authorization Expired":
      statusText += `Your OPT authorization and grace period have expired.\n`;
      statusText += `Please consult with your DSO or immigration attorney immediately.\n`;
      break;
  }

  return statusText;
}

function formatUnemploymentStatus(unemployment: UnemploymentAnalysis): string {
  let status = "=== UNEMPLOYMENT STATUS ===\n\n";
  status += `Unemployment Limit: ${unemployment.limit} days\n`;
  status += `Days Used: ${unemployment.used} days\n`;
  status += `Days Remaining: ${unemployment.remaining} days\n`;
  status += `Percentage Used: ${unemployment.percentageUsed.toFixed(1)}%\n`;

  return status;
}

function formatRiskIndicators(unemployment: UnemploymentAnalysis, status: Status): string[] {
  const indicators: string[] = [];

  if (unemployment.isRisk) {
    indicators.push(
      `⚠️  WARNING: You have used ${unemployment.percentageUsed.toFixed(1)}% of your unemployment allowance. ` +
      `You are approaching the ${unemployment.limit}-day limit.`
    );
  }

  if (status === "Grace Period") {
    indicators.push(
      "⚠️  You are in your grace period. You must depart the U.S., change status, or transfer schools before it ends."
    );
  }

  if (status === "Authorization Expired") {
    indicators.push(
      "🚨 CRITICAL: Your authorization has expired. Seek immediate guidance from your DSO or immigration attorney."
    );
  }

  return indicators;
}

function formatImportantNotes(hasRisk: boolean): string[] {
  const notes: string[] = [];

  notes.push(
    "📚 EDUCATIONAL INFORMATION ONLY: This timeline is for educational purposes and does not constitute legal advice."
  );

  notes.push(
    "👤 CONSULT PROFESSIONALS: Always consult with your Designated School Official (DSO) or a qualified immigration attorney " +
    "for guidance on your specific situation."
  );

  if (hasRisk) {
    notes.push(
      "⚠️  SEEK GUIDANCE: Given your current unemployment status, we strongly recommend consulting with your DSO or " +
      "immigration attorney as soon as possible."
    );
  }

  notes.push(
    "📅 VERIFY DATES: Ensure all dates match your official EAD card and I-20 documents."
  );

  return notes;
}
