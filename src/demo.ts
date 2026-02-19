import { generateTimeline } from "./index";

/**
 * Demonstration examples for the Timeline Generator
 */

console.log("=".repeat(80));
console.log("TIMELINE GENERATOR - DEMONSTRATION EXAMPLES");
console.log("=".repeat(80));
console.log();

// Example 1: F-1 OPT with low unemployment
console.log("EXAMPLE 1: F-1 OPT - Active with Low Unemployment");
console.log("-".repeat(80));
const example1 = generateTimeline({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
});

if (example1.success) {
  printOutput(example1.output);
} else {
  printErrors(example1.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 2: STEM OPT with high unemployment (risk indicator)
console.log("EXAMPLE 2: STEM OPT - Active with High Unemployment (Risk)");
console.log("-".repeat(80));
const example2 = generateTimeline({
  visaType: "STEM OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 125
});

if (example2.success) {
  printOutput(example2.output);
} else {
  printErrors(example2.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 3: F-1 OPT in grace period
console.log("EXAMPLE 3: F-1 OPT - Grace Period");
console.log("-".repeat(80));
const example3 = generateTimeline({
  visaType: "F-1 OPT",
  optStartDate: "2023-06-01",
  currentDate: "2024-06-15",
  unemploymentDaysUsed: 45
});

if (example3.success) {
  printOutput(example3.output);
} else {
  printErrors(example3.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 4: Invalid input (validation errors)
console.log("EXAMPLE 4: Invalid Input - Validation Errors");
console.log("-".repeat(80));
const example4 = generateTimeline({
  visaType: "H-1B" as any, // Invalid visa type
  optStartDate: "2024-13-01", // Invalid date
  currentDate: "2024-05-01",
  unemploymentDaysUsed: -10 // Negative value
});

if (example4.success) {
  printOutput(example4.output);
} else {
  printErrors(example4.errors);
}

console.log("\n" + "=".repeat(80) + "\n");

// Example 5: Pre-OPT status
console.log("EXAMPLE 5: F-1 OPT - Pre-OPT Status");
console.log("-".repeat(80));
const example5 = generateTimeline({
  visaType: "F-1 OPT",
  optStartDate: "2025-06-01",
  currentDate: "2025-05-01",
  unemploymentDaysUsed: 0
});

if (example5.success) {
  printOutput(example5.output);
} else {
  printErrors(example5.errors);
}

console.log("\n" + "=".repeat(80));

/**
 * Helper function to print formatted output
 */
function printOutput(output: any) {
  console.log(output.timelineSummary);
  console.log(output.currentStatus);
  console.log(output.unemploymentStatus);
  
  if (output.riskIndicators.length > 0) {
    console.log("\n=== RISK INDICATORS ===\n");
    output.riskIndicators.forEach((indicator: string) => {
      console.log(indicator);
    });
  }
  
  console.log("\n=== IMPORTANT NOTES ===\n");
  output.importantNotes.forEach((note: string) => {
    console.log(note);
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
