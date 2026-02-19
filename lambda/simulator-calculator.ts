/**
 * Calculation functions for Scenario Simulator
 */

/**
 * Calculate unemployment days from job loss date
 * 
 * @param optStartDate - OPT start date (YYYY-MM-DD)
 * @param jobLossDate - Date when job was lost (YYYY-MM-DD)
 * @param currentDate - Current date (YYYY-MM-DD)
 * @param baselineUnemployment - Unemployment days before job loss
 * @returns Total unemployment days including job loss period
 */
export function calculateUnemploymentFromJobLoss(
  optStartDate: string,
  jobLossDate: string,
  currentDate: string,
  baselineUnemployment: number
): number {
  const jobLoss = new Date(jobLossDate + "T00:00:00.000Z");
  const current = new Date(currentDate + "T00:00:00.000Z");
  const optStart = new Date(optStartDate + "T00:00:00.000Z");

  // Validate dates
  if (jobLoss < optStart || jobLoss > current) {
    return baselineUnemployment;
  }

  // Calculate days from job loss to current date
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const daysSinceJobLoss = Math.floor(
    (current.getTime() - jobLoss.getTime()) / millisecondsPerDay
  );

  // Add to baseline unemployment
  return baselineUnemployment + daysSinceJobLoss;
}
