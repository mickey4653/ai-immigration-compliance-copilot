/**
 * State management for Scenario Simulator
 */

import { SimulationState } from "./simulator-types";
import { TimelineInput } from "./types";

/**
 * Initialize simulation state with baseline values
 */
export function initializeState(baseline: TimelineInput): SimulationState {
  return {
    visaType: baseline.visaType,
    optStartDate: baseline.optStartDate,
    currentDate: baseline.currentDate,
    unemploymentDaysUsed: baseline.unemploymentDaysUsed,
    jobLossDate: null,
    baseline: {
      visaType: baseline.visaType,
      optStartDate: baseline.optStartDate,
      currentDate: baseline.currentDate,
      unemploymentDaysUsed: baseline.unemploymentDaysUsed
    }
  };
}

/**
 * Update a single parameter in the simulation state
 */
export function updateParameter(
  state: SimulationState,
  param: keyof Omit<SimulationState, "baseline">,
  value: any
): SimulationState {
  return {
    ...state,
    [param]: value
  };
}

/**
 * Reset all parameters to baseline values
 */
export function resetToBaseline(state: SimulationState): SimulationState {
  if (!state.baseline) {
    return state;
  }

  return {
    ...state,
    visaType: state.baseline.visaType,
    optStartDate: state.baseline.optStartDate,
    currentDate: state.baseline.currentDate,
    unemploymentDaysUsed: state.baseline.unemploymentDaysUsed,
    jobLossDate: null
  };
}
