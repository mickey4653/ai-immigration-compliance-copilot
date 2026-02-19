/**
 * Demonstration examples for the OPT Compliance Scenario Analyzer
 */

import { analyzeScenarios } from "./scenario-analyzer";
import { formatScenarioForDisplay } from "./scenario-formatter";

console.log("=".repeat(80));
console.log("OPT COMPLIANCE SCENARIO ANALYZER - DEMONSTRATION EXAMPLES");
console.log("=".repeat(80));
console.log();

// Example 1: Active OPT with low unemployment (baseline scenarios)
console.log("EXAMPLE 1: Active F-1 OPT - Low Unemployment (Good Standing)");
console.log("=".repeat(80));
const example1 = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 20
});

if (example1.success) {
  printScenarioAnalysis(example1);
} else {
  printErrors(example1.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 2: Active OPT with high unemployment (high risk scenarios)
console.log("EXAMPLE 2: STEM OPT - High Unemployment (Risk Scenario)");
console.log("=".repeat(80));
const example2 = analyzeScenarios({
  visaType: "STEM OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 125
});

if (example2.success) {
  printScenarioAnalysis(example2);
} else {
  printErrors(example2.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 3: Grace Period status (urgent scenarios)
console.log("EXAMPLE 3: F-1 OPT - Grace Period (Urgent Action Needed)");
console.log("=".repeat(80));
const example3 = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-06-15",
  unemploymentDaysUsed: 45
});

if (example3.success) {
  printScenarioAnalysis(example3);
} else {
  printErrors(example3.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 4: Pre-OPT status (planning scenarios)
console.log("EXAMPLE 4: F-1 OPT - Pre-OPT (Planning Phase)");
console.log("=".repeat(80));
const example4 = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2025-06-01",
  currentDate: "2025-05-01",
  unemploymentDaysUsed: 0
});

if (example4.success) {
  printScenarioAnalysis(example4);
} else {
  printErrors(example4.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 5: Invalid input (error propagation)
console.log("EXAMPLE 5: Invalid Input - Error Propagation");
console.log("=".repeat(80));
const example5 = analyzeScenarios({
  visaType: "H-1B" as any, // Invalid visa type
  optStartDate: "2024-13-01", // Invalid date
  currentDate: "2024-05-01",
  unemploymentDaysUsed: -10 // Negative value
});

if (example5.success) {
  printScenarioAnalysis(example5);
} else {
  printErrors(example5.errors);
}

console.log("\n" + "=".repeat(80));

/**
 * Helper function to print scenario analysis
 */
function printScenarioAnalysis(response: any) {
  const { timelineOutput, scenarioAnalysis } = response;
  
  // Print timeline summary
  console.log(timelineOutput.timelineSummary);
  console.log(timelineOutput.currentStatus);
  console.log(timelineOutput.unemploymentStatus);
  
  if (timelineOutput.riskIndicators.length > 0) {
    console.log("\n=== TIMELINE RISK INDICATORS ===\n");
    timelineOutput.riskIndicators.forEach((indicator: string) => {
      console.log(indicator);
    });
  }
  
  console.log("\n" + "=".repeat(80) + "\n");
  
  // Print scenario analysis
  console.log(scenarioAnalysis.summary);
  console.log("\n" + scenarioAnalysis.currentSituation);
  
  console.log("\n\n=== SCENARIO ANALYSIS ===\n");
  console.log(`Generated ${scenarioAnalysis.scenarios.length} scenarios based on your current status:\n`);
  
  scenarioAnalysis.scenarios.forEach((scenario: any) => {
    console.log(formatScenarioForDisplay(scenario));
  });
  
  // Print disclaimers
  console.log("\n" + "=".repeat(80));
  console.log("=== IMPORTANT DISCLAIMERS ===");
  console.log("=".repeat(80) + "\n");
  scenarioAnalysis.disclaimers.forEach((disclaimer: string) => {
    console.log(disclaimer);
    console.log();
  });
}

/**
 * Helper function to print validation errors
 */
function printErrors(errors: any[]) {
  console.log("VALIDATION ERRORS:\n");
  errors.forEach(error => {
    console.log(`❌ ${error.field}: ${error.message}`);
  });
}
