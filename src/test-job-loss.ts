/**
 * Quick test for job loss calculation
 */

import { calculateUnemploymentFromJobLoss } from "./simulator-calculator";

console.log("=== JOB LOSS CALCULATION TEST ===\n");

const optStart = "2024-06-01";
const jobLoss = "2024-11-01";
const current = "2024-12-15";
const baseline = 30;

const result = calculateUnemploymentFromJobLoss(optStart, jobLoss, current, baseline);

console.log("OPT Start:", optStart);
console.log("Job Loss Date:", jobLoss);
console.log("Current Date:", current);
console.log("Baseline Unemployment:", baseline);
console.log("\nDays from Nov 1 to Dec 15:", "44 days");
console.log("Expected Total:", baseline + 44, "days");
console.log("Actual Result:", result, "days");
console.log("\nTest:", result === 74 ? "✅ PASS" : "❌ FAIL");
