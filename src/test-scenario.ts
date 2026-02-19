/**
 * Quick test to verify scenario analyzer fixes
 */

import { analyzeScenarios } from "./scenario-analyzer";

console.log("Testing Scenario Analyzer Fixes\n");
console.log("=".repeat(80));

// Test 1: Grace Period with correct date calculation
console.log("\nTest 1: Grace Period - Date Calculation Fix");
console.log("-".repeat(80));
const test1 = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-06-15", // 14 days into grace period
  unemploymentDaysUsed: 45
});

if (test1.success) {
  console.log("✓ Success!");
  console.log("\nTimeline dates:");
  console.log(`  OPT Start: ${test1.scenarioAnalysis.summary.match(/OPT Period: (\d{4}-\d{2}-\d{2})/)?.[1]}`);
  console.log(`  OPT End: ${test1.scenarioAnalysis.summary.match(/to (\d{4}-\d{2}-\d{2})/)?.[1]}`);
  
  const gracePeriodScenario = test1.scenarioAnalysis.scenarios.find(s => 
    s.title.includes("Finding Employment Before Grace Period Ends")
  );
  
  if (gracePeriodScenario) {
    console.log("\nGrace Period Scenario:");
    console.log(`  Description: ${gracePeriodScenario.description.substring(0, 100)}...`);
    
    // Check if days remaining is positive
    const daysMatch = gracePeriodScenario.description.match(/You have (-?\d+) days remaining/);
    if (daysMatch) {
      const days = parseInt(daysMatch[1]);
      if (days > 0) {
        console.log(`  ✓ Days remaining: ${days} (CORRECT - positive value)`);
      } else {
        console.log(`  ✗ Days remaining: ${days} (ERROR - should be positive)`);
      }
    }
  }
} else {
  console.log("✗ Failed:", test1.errors);
}

// Test 2: Pre-OPT with friendly message
console.log("\n\n" + "=".repeat(80));
console.log("\nTest 2: Pre-OPT - Friendly Message");
console.log("-".repeat(80));
const test2 = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2025-06-01",
  currentDate: "2025-05-01",
  unemploymentDaysUsed: 0
});

if (test2.success) {
  console.log("✓ Success!");
  console.log("\nCurrent Situation:");
  console.log(test2.scenarioAnalysis.currentSituation);
  
  // Check for friendly tip
  if (test2.scenarioAnalysis.currentSituation.includes("💡 TIP:")) {
    console.log("✓ Friendly tip included for Pre-OPT status");
  }
} else {
  console.log("✗ Failed:", test2.errors);
}

// Test 3: Risk level visual consistency
console.log("\n\n" + "=".repeat(80));
console.log("\nTest 3: Risk Level Visual Consistency");
console.log("-".repeat(80));
const test3 = analyzeScenarios({
  visaType: "STEM OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 125 // High risk
});

if (test3.success) {
  console.log("✓ Success!");
  console.log("\nRisk Levels:");
  test3.scenarioAnalysis.scenarios.forEach(scenario => {
    const emoji = scenario.title.includes("🚨") ? "🚨" : 
                  scenario.title.includes("⚠️") ? "⚠️" : 
                  scenario.title.includes("✅") ? "✅" : "?";
    console.log(`  ${emoji} ${scenario.riskLevel}: ${scenario.title.substring(0, 50)}...`);
  });
} else {
  console.log("✗ Failed:", test3.errors);
}

console.log("\n" + "=".repeat(80));
console.log("\nAll tests completed!");
