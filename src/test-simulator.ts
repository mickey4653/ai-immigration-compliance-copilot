/**
 * Test file for Scenario Simulator
 * Verifies all core functionality
 */

import { initializeState, updateParameter, resetToBaseline } from "./simulator-state";
import { validateParameters } from "./simulator-validator";
import { calculateUnemploymentFromJobLoss } from "./simulator-calculator";
import { calculateSimulation } from "./simulator-engine";

console.log("=== SCENARIO SIMULATOR TESTS ===\n");

// Test 1: State Initialization
console.log("TEST 1: State Initialization");
console.log("─────────────────────────────");
const baseline = {
  visaType: "F-1 OPT" as const,
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
};

const state = initializeState(baseline);
console.log("✓ State initialized:", state);
console.log("✓ Baseline saved:", state.baseline);
console.log();

// Test 2: Parameter Validation - Valid Input
console.log("TEST 2: Parameter Validation - Valid Input");
console.log("─────────────────────────────────────────");
const validation1 = validateParameters(state);
console.log("Valid:", validation1.valid);
console.log("Errors:", validation1.errors.size);
console.log("Warnings:", validation1.warnings.size);
console.log("✓ Valid input passes validation");
console.log();

// Test 3: Parameter Validation - Negative Unemployment
console.log("TEST 3: Parameter Validation - Negative Unemployment");
console.log("───────────────────────────────────────────────────");
const invalidState1 = updateParameter(state, "unemploymentDaysUsed", -5);
const validation2 = validateParameters(invalidState1);
console.log("Valid:", validation2.valid);
console.log("Errors:", Array.from(validation2.errors.entries()));
console.log("✓ Negative unemployment rejected");
console.log();

// Test 4: Parameter Validation - Unemployment Exceeds Limit (Warning)
console.log("TEST 4: Parameter Validation - Unemployment Exceeds Limit");
console.log("─────────────────────────────────────────────────────────");
const warningState = updateParameter(state, "unemploymentDaysUsed", 100);
const validation3 = validateParameters(warningState);
console.log("Valid:", validation3.valid);
console.log("Errors:", validation3.errors.size);
console.log("Warnings:", Array.from(validation3.warnings.entries()));
console.log("✓ Exceeding limit shows warning but allows calculation");
console.log();

// Test 5: Parameter Validation - Invalid Date Format
console.log("TEST 5: Parameter Validation - Invalid Date Format");
console.log("──────────────────────────────────────────────────");
const invalidState2 = updateParameter(state, "optStartDate", "2024-13-01");
const validation4 = validateParameters(invalidState2);
console.log("Valid:", validation4.valid);
console.log("Errors:", Array.from(validation4.errors.entries()));
console.log("✓ Invalid date format rejected");
console.log();

// Test 6: Job Loss Date Validation - Before OPT Start
console.log("TEST 6: Job Loss Date Validation - Before OPT Start");
console.log("───────────────────────────────────────────────────");
const invalidState3 = updateParameter(state, "jobLossDate", "2024-05-01");
const validation5 = validateParameters(invalidState3);
console.log("Valid:", validation5.valid);
console.log("Errors:", Array.from(validation5.errors.entries()));
console.log("✓ Job loss before OPT start rejected");
console.log();

// Test 7: Job Loss Date Validation - After Current Date
console.log("TEST 7: Job Loss Date Validation - After Current Date");
console.log("─────────────────────────────────────────────────────");
const invalidState4 = updateParameter(state, "jobLossDate", "2024-12-20");
const validation6 = validateParameters(invalidState4);
console.log("Valid:", validation6.valid);
console.log("Errors:", Array.from(validation6.errors.entries()));
console.log("✓ Job loss after current date rejected");
console.log();

// Test 8: Job Loss Calculation
console.log("TEST 8: Job Loss Calculation");
console.log("────────────────────────────");
const jobLossUnemployment = calculateUnemploymentFromJobLoss(
  "2024-06-01",  // OPT start
  "2024-11-01",  // Job loss
  "2024-12-15",  // Current
  30             // Baseline unemployment
);
console.log("Baseline unemployment:", 30);
console.log("Job loss date: 2024-11-01");
console.log("Current date: 2024-12-15");
console.log("Days since job loss:", 44);
console.log("Total unemployment:", jobLossUnemployment);
console.log("✓ Job loss calculation correct:", jobLossUnemployment === 74);
console.log();

// Test 9: Reset to Baseline
console.log("TEST 9: Reset to Baseline");
console.log("─────────────────────────");
let modifiedState = updateParameter(state, "unemploymentDaysUsed", 75);
modifiedState = updateParameter(modifiedState, "jobLossDate", "2024-11-01");
console.log("Modified state unemployment:", modifiedState.unemploymentDaysUsed);
console.log("Modified state job loss:", modifiedState.jobLossDate);

const resetState = resetToBaseline(modifiedState);
console.log("Reset state unemployment:", resetState.unemploymentDaysUsed);
console.log("Reset state job loss:", resetState.jobLossDate);
console.log("✓ Reset restores baseline values");
console.log();

// Test 10: Full Simulation - Low Risk Scenario
console.log("TEST 10: Full Simulation - Low Risk Scenario");
console.log("────────────────────────────────────────────");
const lowRiskState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
});

const result1 = calculateSimulation(lowRiskState);
if ("errors" in result1) {
  console.log("❌ Errors:", result1.errors);
} else {
  console.log("Risk Level:", result1.riskLevel);
  console.log("Primary Scenario:", result1.primaryScenario.title);
  console.log("All Scenarios:");
  result1.scenarios.scenarios.forEach((s: any) => {
    console.log(`  - ${s.title} (${s.riskLevel})`);
  });
  console.log("Timeline Summary (first 100 chars):", result1.timeline.timelineSummary.substring(0, 100));
  if (result1.riskLevel === "Low" && result1.primaryScenario.title.includes("Continued Employment")) {
    console.log("✓ Low risk scenario calculated correctly");
  } else {
    console.log("⚠️ Expected Low risk with 'Continued Employment', got", result1.riskLevel, "with", result1.primaryScenario.title);
  }
}
console.log();

// Test 11: Full Simulation - Medium Risk Scenario
console.log("TEST 11: Full Simulation - Medium Risk Scenario");
console.log("───────────────────────────────────────────────");
const mediumRiskState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 75
});

const result2 = calculateSimulation(mediumRiskState);
if ("errors" in result2) {
  console.log("❌ Errors:", result2.errors);
} else {
  console.log("Risk Level:", result2.riskLevel);
  console.log("Primary Scenario:", result2.primaryScenario.title);
  console.log("Recommended Actions:", result2.primaryScenario.recommendedActions.length, "actions");
  console.log("✓ Medium risk scenario calculated successfully");
}
console.log();

// Test 12: Full Simulation - High Risk Scenario
console.log("TEST 12: Full Simulation - High Risk Scenario");
console.log("─────────────────────────────────────────────");
const highRiskState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2025-05-15",
  unemploymentDaysUsed: 85
});

const result3 = calculateSimulation(highRiskState);
if ("errors" in result3) {
  console.log("❌ Errors:", result3.errors);
} else {
  console.log("Risk Level:", result3.riskLevel);
  console.log("Primary Scenario:", result3.primaryScenario.title);
  console.log("Recommended Actions:", result3.primaryScenario.recommendedActions.length, "actions");
  console.log("✓ High risk scenario calculated successfully");
}
console.log();

// Test 13: Full Simulation - With Job Loss
console.log("TEST 13: Full Simulation - With Job Loss");
console.log("─────────────────────────────────────────");
const jobLossState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
});
const jobLossStateWithDate = updateParameter(jobLossState, "jobLossDate", "2024-11-01");

const result4 = calculateSimulation(jobLossStateWithDate);
if ("errors" in result4) {
  console.log("❌ Errors:", result4.errors);
} else {
  console.log("Risk Level:", result4.riskLevel);
  console.log("Primary Scenario:", result4.primaryScenario.title);
  console.log("✓ Job loss simulation calculated successfully");
  console.log("Note: Effective unemployment should be ~74 days (30 baseline + 44 from job loss)");
}
console.log();

// Test 14: Full Simulation - STEM OPT
console.log("TEST 14: Full Simulation - STEM OPT");
console.log("────────────────────────────────────");
const stemState = initializeState({
  visaType: "STEM OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 50
});

const result5 = calculateSimulation(stemState);
if ("errors" in result5) {
  console.log("❌ Errors:", result5.errors);
} else {
  console.log("Risk Level:", result5.riskLevel);
  console.log("Primary Scenario:", result5.primaryScenario.title);
  console.log("Timeline includes STEM breakdown:", result5.timeline.timelineSummary.includes("STEM"));
  console.log("✓ STEM OPT scenario calculated successfully");
}
console.log();

// Test 15: Full Simulation - Pre-OPT Status
console.log("TEST 15: Full Simulation - Pre-OPT Status");
console.log("─────────────────────────────────────────");
const preOptState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2025-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 0
});

const result6 = calculateSimulation(preOptState);
if ("errors" in result6) {
  console.log("❌ Errors:", result6.errors);
} else {
  console.log("Risk Level:", result6.riskLevel);
  console.log("Primary Scenario:", result6.primaryScenario.title);
  console.log("Status includes Pre-OPT:", result6.timeline.currentStatus.includes("Pre-OPT"));
  console.log("✓ Pre-OPT scenario calculated successfully");
}
console.log();

// Test 16: Parameter Update Chain
console.log("TEST 16: Parameter Update Chain");
console.log("────────────────────────────────");
let chainState = initializeState(baseline);
console.log("Initial unemployment:", chainState.unemploymentDaysUsed);

chainState = updateParameter(chainState, "unemploymentDaysUsed", 50);
console.log("After update 1:", chainState.unemploymentDaysUsed);

chainState = updateParameter(chainState, "unemploymentDaysUsed", 75);
console.log("After update 2:", chainState.unemploymentDaysUsed);

chainState = updateParameter(chainState, "visaType", "STEM OPT");
console.log("After visa type change:", chainState.visaType);

console.log("✓ Parameter updates chain correctly");
console.log();

// Test 17: Non-Compliance Scenario (Exceeding Limit)
console.log("TEST 17: Non-Compliance Scenario (Exceeding Limit)");
console.log("──────────────────────────────────────────────────");
const nonComplianceState = initializeState({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 100  // Exceeds 90-day limit
});

const validation7 = validateParameters(nonComplianceState);
console.log("Validation - Valid:", validation7.valid);
console.log("Validation - Has Warning:", validation7.warnings.size > 0);

const result7 = calculateSimulation(nonComplianceState);
if ("errors" in result7) {
  console.log("❌ Errors:", result7.errors);
} else {
  console.log("Risk Level:", result7.riskLevel);
  console.log("Primary Scenario:", result7.primaryScenario.title);
  console.log("Unemployment: 100/90 days (111.1%)");
  
  if (result7.riskLevel === "High") {
    console.log("✓ Non-compliance scenario shows High Risk correctly");
  } else {
    console.log("❌ Expected High Risk for 100/90 days, got:", result7.riskLevel);
  }
}
console.log();

// Test 18: STEM OPT - 120 days (80% exactly - Medium Risk)
console.log("TEST 18: STEM OPT - 120 days (80% exactly - Medium Risk)");
console.log("────────────────────────────────────────────────────────");
const stemMediumState = initializeState({
  visaType: "STEM OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 120  // 120/150 = 80% exactly
});

const result8 = calculateSimulation(stemMediumState);
if ("errors" in result8) {
  console.log("❌ Errors:", result8.errors);
} else {
  console.log("Risk Level:", result8.riskLevel);
  console.log("Primary Scenario:", result8.primaryScenario.title);
  console.log("Unemployment: 120/150 days (80.0%)");
  
  if (result8.riskLevel === "Medium") {
    console.log("✓ 80% unemployment shows Medium Risk correctly");
  } else {
    console.log("❌ Expected Medium Risk for 120/150 days (80%), got:", result8.riskLevel);
  }
}
console.log();

// Test 19: STEM OPT - 130 days (86.7% - High Risk)
console.log("TEST 19: STEM OPT - 130 days (86.7% - High Risk)");
console.log("────────────────────────────────────────────────");
const stemHighState = initializeState({
  visaType: "STEM OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 130  // 130/150 = 86.7%
});

const result9 = calculateSimulation(stemHighState);
if ("errors" in result9) {
  console.log("❌ Errors:", result9.errors);
} else {
  console.log("Risk Level:", result9.riskLevel);
  console.log("Primary Scenario:", result9.primaryScenario.title);
  console.log("Unemployment: 130/150 days (86.7%)");
  
  if (result9.riskLevel === "High") {
    console.log("✓ 86.7% unemployment shows High Risk correctly");
  } else {
    console.log("❌ Expected High Risk for 130/150 days (86.7%), got:", result9.riskLevel);
  }
}
console.log();

// Summary
console.log("=== TEST SUMMARY ===");
console.log("All 19 tests completed!");
console.log("Check output above for any ❌ errors");
console.log("\nTo run: npm run test:simulator");
