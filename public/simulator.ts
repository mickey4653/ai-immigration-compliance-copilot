/**
 * Scenario Simulator UI Logic
 */

import { SimulationState } from "../src/simulator-types";
import { initializeState, updateParameter, resetToBaseline } from "../src/simulator-state";
import { validateParameters } from "../src/simulator-validator";
import { calculateUnemploymentFromJobLoss } from "../src/simulator-calculator";

// API Configuration
const API_URL = 'https://unp4f5f8v4.execute-api.us-east-1.amazonaws.com/prod'; // Replace with your actual API Gateway URL

// API Function
async function calculateSimulation(state: SimulationState) {
  try {
    const response = await fetch(`${API_URL}/simulator`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state)
    });
    
    if (!response.ok) {
      throw new Error('Simulator API request failed');
    }
    
    const data = await response.json();
    
    // Check if response is wrapped in API Gateway format
    if (data.body && typeof data.body === 'string') {
      return JSON.parse(data.body);
    }
    
    return data;
  } catch (error) {
    console.error('Simulator API Error:', error);
    throw error;
  }
}

// Global state
let currentState: SimulationState | null = null;
let debounceTimer: number | null = null;

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  initializeBaselineForm();
  initializeSimulatorControls();
});

/**
 * Initialize baseline form
 */
function initializeBaselineForm() {
  const form = document.getElementById("baseline-form") as HTMLFormElement;
  const currentDateInput = document.getElementById("baseline-current-date") as HTMLInputElement;

  // Set current date to today
  currentDateInput.valueAsDate = new Date();

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const visaType = (document.getElementById("baseline-visa-type") as HTMLSelectElement).value as "F-1 OPT" | "STEM OPT";
    const optStartDate = (document.getElementById("baseline-opt-start") as HTMLInputElement).value;
    const currentDate = (document.getElementById("baseline-current-date") as HTMLInputElement).value;
    const unemploymentDaysUsed = parseInt((document.getElementById("baseline-unemployment") as HTMLInputElement).value);

    // Initialize state
    currentState = initializeState({
      visaType,
      optStartDate,
      currentDate,
      unemploymentDaysUsed
    });

    // Show simulator interface
    document.getElementById("baseline-setup")!.style.display = "none";
    document.getElementById("simulator-interface")!.style.display = "block";

    // Populate simulator controls with baseline values
    populateSimulatorControls(currentState);

    // Calculate initial results
    recalculate();
  });
}

/**
 * Initialize simulator controls
 */
function initializeSimulatorControls() {
  // Add event listeners to all parameter controls
  const controls = [
    "sim-visa-type",
    "sim-opt-start",
    "sim-current-date",
    "sim-unemployment",
    "sim-job-loss"
  ];

  controls.forEach((id) => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener("change", handleParameterChange);
      element.addEventListener("input", handleParameterChange);
    }
  });

  // Reset button
  document.getElementById("reset-baseline")?.addEventListener("click", () => {
    if (currentState) {
      currentState = resetToBaseline(currentState);
      populateSimulatorControls(currentState);
      recalculate();
    }
  });
}

/**
 * Populate simulator controls with state values
 */
function populateSimulatorControls(state: SimulationState) {
  (document.getElementById("sim-visa-type") as HTMLSelectElement).value = state.visaType;
  (document.getElementById("sim-opt-start") as HTMLInputElement).value = state.optStartDate;
  (document.getElementById("sim-current-date") as HTMLInputElement).value = state.currentDate;
  (document.getElementById("sim-unemployment") as HTMLInputElement).value = state.unemploymentDaysUsed.toString();
  (document.getElementById("sim-job-loss") as HTMLInputElement).value = state.jobLossDate || "";
}

/**
 * Handle parameter change
 */
function handleParameterChange(e: Event) {
  if (!currentState) return;

  const target = e.target as HTMLInputElement | HTMLSelectElement;
  const id = target.id;

  // Update state based on which control changed
  if (id === "sim-visa-type") {
    currentState = updateParameter(currentState, "visaType", target.value);
  } else if (id === "sim-opt-start") {
    currentState = updateParameter(currentState, "optStartDate", target.value);
  } else if (id === "sim-current-date") {
    currentState = updateParameter(currentState, "currentDate", target.value);
  } else if (id === "sim-unemployment") {
    currentState = updateParameter(currentState, "unemploymentDaysUsed", parseInt(target.value) || 0);
    // If unemployment is manually changed, clear job loss date
    if (currentState.jobLossDate) {
      currentState = updateParameter(currentState, "jobLossDate", null);
      (document.getElementById("sim-job-loss") as HTMLInputElement).value = "";
    }
  } else if (id === "sim-job-loss") {
    currentState = updateParameter(currentState, "jobLossDate", target.value || null);
    // If job loss date is set, calculate and update unemployment field
    if (target.value && currentState.baseline) {
      const calculatedUnemployment = calculateUnemploymentFromJobLoss(
        currentState.optStartDate,
        target.value,
        currentState.currentDate,
        currentState.baseline.unemploymentDaysUsed
      );
      currentState = updateParameter(currentState, "unemploymentDaysUsed", calculatedUnemployment);
      (document.getElementById("sim-unemployment") as HTMLInputElement).value = calculatedUnemployment.toString();
    }
  }

  // Debounce recalculation
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = window.setTimeout(() => {
    recalculate();
  }, 300);
}

/**
 * Recalculate and update display
 */
async function recalculate() {
  if (!currentState) return;

  // Validate parameters
  const validation = validateParameters(currentState);

  // Display validation errors
  displayValidationErrors(validation);

  // Show warnings
  displayWarnings(validation);

  if (!validation.valid) {
    return;
  }

  try {
    // Calculate simulation (now async)
    const result = await calculateSimulation(currentState);

    if ("errors" in result) {
      displayCalculationErrors(result.errors);
      return;
    }

    // Update display
    displayResults(result);
  } catch (error) {
    console.error('Error calculating simulation:', error);
    displayCalculationErrors([['api', 'Failed to connect to calculation service']]);
  }
}

/**
 * Display validation errors
 */
function displayValidationErrors(validation: any) {
  const errorDiv = document.getElementById("validation-errors")!;
  const jobLossError = document.getElementById("job-loss-error")!;

  if (validation.errors.size > 0) {
    const errorMessages = Array.from(validation.errors.entries())
      .map(([field, message]) => `${field}: ${message}`)
      .join("\n");
    errorDiv.textContent = errorMessages;
    errorDiv.style.display = "block";

    // Show job loss specific error
    if (validation.errors.has("jobLossDate")) {
      jobLossError.textContent = validation.errors.get("jobLossDate");
      jobLossError.style.display = "block";
    } else {
      jobLossError.style.display = "none";
    }
  } else {
    errorDiv.style.display = "none";
    jobLossError.style.display = "none";
  }
}

/**
 * Display warnings
 */
function displayWarnings(validation: any) {
  const warningDiv = document.getElementById("unemployment-warning")!;

  if (validation.warnings.has("unemploymentDaysUsed")) {
    warningDiv.textContent = validation.warnings.get("unemploymentDaysUsed");
    warningDiv.style.display = "block";
  } else {
    warningDiv.style.display = "none";
  }
}

/**
 * Display calculation errors
 */
function displayCalculationErrors(errors: any[]) {
  const errorDiv = document.getElementById("validation-errors")!;
  const errorMessages = errors.map((e) => `${e.field}: ${e.message}`).join("\n");
  errorDiv.textContent = errorMessages;
  errorDiv.style.display = "block";
}

/**
 * Display simulation results
 */
function displayResults(result: any) {
  // Timeline Summary
  document.getElementById("timeline-summary")!.textContent = result.timeline.timelineSummary;

  // Current Status
  document.getElementById("current-status")!.textContent = result.timeline.currentStatus;

  // Unemployment Status
  document.getElementById("unemployment-status")!.textContent = result.timeline.unemploymentStatus;

  // Risk Indicator
  displayRiskIndicator(result.riskLevel, result.primaryScenario);

  // Recommended Actions
  displayRecommendedActions(result.primaryScenario);
}

/**
 * Display risk indicator
 */
function displayRiskIndicator(riskLevel: string, scenario: any) {
  const riskDiv = document.getElementById("risk-indicator")!;
  const riskClass = riskLevel.toLowerCase();

  riskDiv.innerHTML = `
    <div class="risk-${riskClass}">
      <div class="risk-badge ${riskClass}">${riskLevel} Risk</div>
      <p><strong>${scenario.title}</strong></p>
      <p>${scenario.description}</p>
      ${scenario.timelineProjection ? `<p><em>${scenario.timelineProjection}</em></p>` : ""}
    </div>
  `;
}

/**
 * Display recommended actions
 */
function displayRecommendedActions(scenario: any) {
  const actionsDiv = document.getElementById("recommended-actions")!;

  if (scenario.recommendedActions && scenario.recommendedActions.length > 0) {
    const actionsList = scenario.recommendedActions
      .map((action: string) => `• ${action}`)
      .join("\n");

    actionsDiv.textContent = actionsList;
  } else {
    actionsDiv.textContent = "No specific actions recommended at this time.";
  }
}
