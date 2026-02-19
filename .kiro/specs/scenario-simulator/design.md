# Design Document: Scenario Simulator

## Overview

The Scenario Simulator is an interactive educational tool that allows F-1 OPT and STEM OPT students to explore "what if" scenarios in real-time. The MVP implementation focuses on core interactive functionality: adjustable parameters, real-time timeline updates, baseline scenario management, risk indicator integration, and recommended actions display.

The system builds on the existing Timeline Generator and Scenario Analyzer, providing an interactive web interface where students can adjust parameters (visa type, OPT start date, current date, unemployment days, job loss date) and immediately see how these changes affect their timeline, compliance status, and risk level.

**Design Principles**:
1. **Build on Existing Components**: Reuse Timeline Generator and Scenario Analyzer logic
2. **Real-Time Feedback**: Update calculations within 500ms of parameter changes
3. **Simple UI**: Focus on clarity and usability over visual complexity
4. **Educational Focus**: Include disclaimers and contextual help
5. **Stateless Backend**: All state managed in the frontend for responsiveness

## Architecture

The system follows a client-side architecture with reactive state management:

```
User Input → Parameter State → Debounced Calculation → Timeline Generator → Scenario Analyzer → UI Update
```

### High-Level Flow

```mermaid
graph LR
    A[User Adjusts Parameter] --> B[Update State]
    B --> C[Debounce 300ms]
    C --> D[Validate Parameters]
    D --> E{Valid?}
    E -->|No| F[Display Error]
    E -->|Yes| G[Timeline Generator]
    G --> H[Scenario Analyzer]
    H --> I[Update UI]
    I --> J[Display Timeline]
    I --> K[Display Risk]
    I --> L[Display Actions]
```

### Component Interaction

The Scenario Simulator coordinates between existing components and the UI:

1. **Parameter Controls** capture user input and update state
2. **State Manager** holds current parameter values and baseline
3. **Calculation Engine** calls Timeline Generator and Scenario Analyzer
4. **UI Renderer** displays results with visual indicators

## Components and Interfaces

### 1. Parameter State Manager

**Purpose**: Manage simulation parameters and baseline scenario

**Interface**:
```typescript
type SimulationState = {
  // Current parameters
  visaType: "F-1 OPT" | "STEM OPT",
  optStartDate: string,  // YYYY-MM-DD
  currentDate: string,   // YYYY-MM-DD
  unemploymentDaysUsed: number,
  
  // Optional job loss simulation
  jobLossDate: string | null,  // YYYY-MM-DD
  
  // Baseline (original values)
  baseline: {
    visaType: "F-1 OPT" | "STEM OPT",
    optStartDate: string,
    currentDate: string,
    unemploymentDaysUsed: number
  } | null
}

function initializeState(baseline: TimelineInput): SimulationState
function updateParameter(state: SimulationState, param: string, value: any): SimulationState
function resetToBaseline(state: SimulationState): SimulationState
```

**State Management Rules**:
- Baseline is set once when user first enters their information
- Current parameters can be adjusted independently
- Reset restores all parameters to baseline values
- Job loss date is optional and affects unemployment calculation

### 2. Parameter Validator

**Purpose**: Validate parameter values before calculation

**Interface**:
```typescript
type ParameterValidation = {
  valid: boolean,
  errors: Map<string, string>  // field name -> error message
}

function validateParameters(state: SimulationState): ParameterValidation
```

**Validation Rules**:
- Visa type must be "F-1 OPT" or "STEM OPT"
- All dates must be valid YYYY-MM-DD format
- Current date must not be before OPT start date
- Unemployment days must be non-negative integer
- Job loss date (if set) must be between OPT start and current date
- Unemployment days must not exceed limit unless explicitly allowed (with warning)

**Error Handling**:
- Display inline error messages next to invalid fields
- Prevent calculation until all errors are resolved
- Show warnings for non-compliant values (e.g., unemployment > limit)

### 3. Calculation Engine

**Purpose**: Coordinate Timeline Generator and Scenario Analyzer calls

**Interface**:
```typescript
type SimulationResult = {
  timeline: TimelineOutput,
  scenarios: ScenarioAnalysisOutput,
  riskLevel: RiskLevel,
  primaryScenario: FormattedScenario
}

function calculateSimulation(state: SimulationState): SimulationResult | ValidationError[]
```

**Calculation Flow**:
1. Convert state to TimelineInput format
2. Call Timeline Generator with current parameters
3. If validation errors, return errors
4. Call Scenario Analyzer with timeline data
5. Extract primary scenario (most relevant to current state)
6. Determine overall risk level
7. Return combined results

**Debouncing**:
- Debounce calculation calls by 300ms
- Cancel pending calculations when new parameter changes occur
- Ensure final calculation reflects most recent parameter values

### 4. Job Loss Calculator

**Purpose**: Calculate unemployment days when job loss date is specified

**Interface**:
```typescript
function calculateUnemploymentFromJobLoss(
  optStartDate: string,
  jobLossDate: string,
  currentDate: string,
  baselineUnemployment: number
): number
```

**Calculation Logic**:
- Count days from job loss date to current date
- Add to baseline unemployment days
- This represents total unemployment if job was lost on specified date
- Used to simulate "what if I lose my job on date X"

### 5. UI Renderer

**Purpose**: Display simulation results with visual indicators

**Interface**:
```typescript
function renderSimulation(result: SimulationResult, state: SimulationState): void
```

**Display Sections**:
1. **Parameter Controls**: Input fields for all adjustable parameters
2. **Timeline Summary**: Key dates (OPT start, end, grace period end)
3. **Current Status**: Status indicator (Pre-OPT, Active OPT, Grace Period, Expired)
4. **Risk Indicator**: Visual risk level (Low/Medium/High) with color coding
5. **Unemployment Status**: Days used, remaining, percentage
6. **Recommended Actions**: Bulleted list of actions for current scenario
7. **Educational Disclaimers**: Standard disclaimers about educational use

**Visual Design**:
- Risk levels: Green (Low), Yellow (Medium), Red (High)
- Clear section headers and spacing
- Inline help text for each parameter
- Loading indicator during calculation (if > 100ms)
- Smooth transitions when values update

## Data Models

### Core Types

```typescript
// Reused from existing components
import {
  TimelineInput,
  TimelineOutput,
  ScenarioAnalysisOutput,
  FormattedScenario,
  RiskLevel
} from './existing-types'

// New types for Scenario Simulator
type SimulationState = {
  visaType: "F-1 OPT" | "STEM OPT",
  optStartDate: string,
  currentDate: string,
  unemploymentDaysUsed: number,
  jobLossDate: string | null,
  baseline: {
    visaType: "F-1 OPT" | "STEM OPT",
    optStartDate: string,
    currentDate: string,
    unemploymentDaysUsed: number
  } | null
}

type SimulationResult = {
  timeline: TimelineOutput,
  scenarios: ScenarioAnalysisOutput,
  riskLevel: RiskLevel,
  primaryScenario: FormattedScenario
}

type ParameterValidation = {
  valid: boolean,
  errors: Map<string, string>
}

type ParameterControl = {
  name: string,
  label: string,
  type: "select" | "date" | "number",
  value: any,
  helpText: string,
  error: string | null
}
```

### Parameter Metadata

Each parameter has associated metadata for UI rendering:

```typescript
const PARAMETER_METADATA: Record<string, {
  label: string,
  helpText: string,
  type: "select" | "date" | "number"
}> = {
  visaType: {
    label: "Visa Type",
    helpText: "Select F-1 OPT (12 months) or STEM OPT (36 months)",
    type: "select"
  },
  optStartDate: {
    label: "OPT Start Date",
    helpText: "The date your OPT authorization begins (from your EAD card)",
    type: "date"
  },
  currentDate: {
    label: "Current Date",
    helpText: "The date to simulate (typically today, but can be adjusted)",
    type: "date"
  },
  unemploymentDaysUsed: {
    label: "Unemployment Days Used",
    helpText: "Number of days you've been unemployed during OPT (90 day limit for F-1, 150 for STEM)",
    type: "number"
  },
  jobLossDate: {
    label: "Job Loss Date (Optional)",
    helpText: "Simulate losing your job on this date to see impact on unemployment days",
    type: "date"
  }
}
```

## Integration with Existing Components

### Timeline Generator Integration

The Scenario Simulator uses Timeline Generator for all timeline calculations:

```typescript
function callTimelineGenerator(state: SimulationState): TimelineResponse {
  const input: TimelineInput = {
    visaType: state.visaType,
    optStartDate: state.optStartDate,
    currentDate: state.currentDate,
    unemploymentDaysUsed: calculateEffectiveUnemployment(state)
  }
  
  return generateTimeline(input)
}

function calculateEffectiveUnemployment(state: SimulationState): number {
  if (state.jobLossDate) {
    return calculateUnemploymentFromJobLoss(
      state.optStartDate,
      state.jobLossDate,
      state.currentDate,
      state.baseline?.unemploymentDaysUsed || 0
    )
  }
  return state.unemploymentDaysUsed
}
```

### Scenario Analyzer Integration

The Scenario Simulator uses Scenario Analyzer for risk levels and recommended actions:

```typescript
function callScenarioAnalyzer(state: SimulationState): ScenarioAnalysisResponse {
  const input: ScenarioAnalysisInput = {
    visaType: state.visaType,
    optStartDate: state.optStartDate,
    currentDate: state.currentDate,
    unemploymentDaysUsed: calculateEffectiveUnemployment(state)
  }
  
  return analyzeScenarios(input)
}

function extractPrimaryScenario(scenarios: FormattedScenario[]): FormattedScenario {
  // Return the highest risk scenario, or first scenario if all same risk
  const highRisk = scenarios.find(s => s.riskLevel === "High")
  if (highRisk) return highRisk
  
  const mediumRisk = scenarios.find(s => s.riskLevel === "Medium")
  if (mediumRisk) return mediumRisk
  
  return scenarios[0]
}
```

## User Workflows

### Workflow 1: Initial Setup (Baseline)

1. User opens Scenario Simulator
2. System prompts for baseline information:
   - Visa type
   - OPT start date
   - Current date (defaults to today)
   - Unemployment days used
3. User enters information
4. System validates input
5. If valid, system calculates and displays baseline timeline
6. Baseline is saved for future reset operations

### Workflow 2: Parameter Adjustment

1. User adjusts a parameter (e.g., changes unemployment days from 10 to 50)
2. System updates state immediately
3. System validates new parameter value
4. If invalid, display error inline
5. If valid, debounce 300ms then recalculate
6. System calls Timeline Generator and Scenario Analyzer
7. System updates UI with new results
8. Visual indicators show what changed (risk level, status, etc.)

### Workflow 3: Job Loss Simulation

1. User enters a job loss date
2. System calculates unemployment days from job loss date to current date
3. System adds calculated days to baseline unemployment
4. System recalculates timeline with new unemployment total
5. System displays updated risk level and recommended actions
6. User can adjust job loss date to see different scenarios

### Workflow 4: Reset to Baseline

1. User clicks "Reset to Baseline" button
2. System restores all parameters to baseline values
3. System recalculates with baseline parameters
4. System updates UI to show baseline scenario
5. User can start exploring new scenarios from baseline

## Error Handling

### Validation Errors

Display inline errors for invalid parameters:
- Show error message next to the invalid field
- Highlight field in red
- Prevent calculation until error is resolved
- Clear error when field becomes valid

### Calculation Errors

Handle errors from Timeline Generator or Scenario Analyzer:
- Display error message in a prominent alert
- Preserve current parameter values
- Allow user to adjust parameters to fix issue
- Log errors for debugging

### Edge Cases

Handle special cases gracefully:
- **Pre-OPT status**: Allow simulation even if current date < OPT start
- **Expired status**: Show expired status but allow parameter adjustment
- **Unemployment > limit**: Show warning but allow (represents non-compliance scenario)
- **Invalid date combinations**: Validate and show specific error messages

## Performance Considerations

### Debouncing Strategy

- Debounce calculation calls by 300ms
- Cancel pending calculations when new changes occur
- Show loading indicator if calculation takes > 100ms
- Ensure UI remains responsive during calculation

### Calculation Optimization

- Timeline Generator and Scenario Analyzer are fast (< 50ms typically)
- No need for caching in MVP
- Future optimization: memoize results for identical inputs

### UI Responsiveness

- Update parameter state immediately (no debounce)
- Debounce only the calculation calls
- Use CSS transitions for smooth visual updates
- Avoid blocking the UI thread



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Parameter Adjustment Triggers Recalculation

*For any* parameter adjustment, the system should recalculate the timeline and status within 500 milliseconds.

**Validates: Requirements 1.2**

### Property 2: Job Loss Date Updates Unemployment

*For any* valid job loss date between OPT start and current date, setting the job loss date should automatically recalculate unemployment days based on the duration from job loss to current date.

**Validates: Requirements 1.3, 6.2**

### Property 3: Unemployment Parameter Updates Risk

*For any* change to unemployment days used parameter, the system should recalculate risk indicators and remaining unemployment days.

**Validates: Requirements 1.4**

### Property 4: OPT Start Date Updates Dependent Dates

*For any* valid OPT start date, changing it should recalculate OPT end date and grace period end date according to visa type rules (12 months for F-1 OPT, 36 months for STEM OPT).

**Validates: Requirements 1.5**

### Property 5: Parameter Validation Occurs

*For any* parameter adjustment, the system should validate the new value against parameter constraints before allowing recalculation.

**Validates: Requirements 2.1**

### Property 6: Timeline Generator Integration

*For any* parameter change requiring recalculation, the system should use Timeline_Generator to calculate the timeline.

**Validates: Requirements 3.1, 10.1**

### Property 7: UI Updates After Recalculation

*For any* completed timeline recalculation, the system should update all displayed dates, status, and risk indicators to reflect the new calculation results.

**Validates: Requirements 3.2**

### Property 8: Baseline Validation

*For any* baseline information entered by the user, the system should validate the input using Timeline_Generator before accepting it as the baseline.

**Validates: Requirements 4.2**

### Property 9: Valid Baseline Triggers Display

*For any* valid baseline information, the system should calculate and display the baseline timeline and status.

**Validates: Requirements 4.3**

### Property 10: Reset Restores Baseline

*For any* simulation state with a saved baseline, resetting should restore all parameters to their original baseline values and recalculate.

**Validates: Requirements 4.5**

### Property 11: Scenario Analyzer Integration for Actions

*For any* simulated scenario, the system should use Scenario_Analyzer to generate recommended actions.

**Validates: Requirements 5.1, 10.2**

### Property 12: Actions Update with Parameters

*For any* parameter change that affects the scenario, the system should update recommended actions to reflect the new scenario.

**Validates: Requirements 5.4**

### Property 13: Educational Disclaimers Present

*For any* output displayed by the system, the output should include both an educational disclaimer ("educational only, not legal advice") and a recommendation to consult with DSO.

**Validates: Requirements 5.5, 8.3, 8.4**

### Property 14: Interdependent Parameters Update

*For any* change to a parameter that affects other parameters (such as job loss date affecting unemployment days), the system should automatically update the dependent parameters.

**Validates: Requirements 6.4**

### Property 15: Current Date Adjustment Updates Status

*For any* valid current date adjustment, the system should recalculate status (Pre-OPT, Active OPT, Grace Period, or Authorization Expired) based on the new date.

**Validates: Requirements 6.3**

### Property 16: Risk Level from Scenario Analyzer

*For any* timeline calculation, the system should use Scenario_Analyzer to determine the risk level (Low, Medium, or High).

**Validates: Requirements 7.1, 10.4**

### Property 17: Non-Compliance Explanation

*For any* simulated scenario that shows non-compliance (e.g., unemployment exceeding limit), the system should explain which regulation is violated and why.

**Validates: Requirements 8.2**

### Property 18: Compliance Context Display

*For any* parameter adjustment that affects compliance (e.g., increasing unemployment days near the limit), the system should display educational context about relevant regulations.

**Validates: Requirements 8.5**

### Property 19: Recalculation Starts Promptly

*For any* parameter adjustment, the system should begin recalculation within 50 milliseconds.

**Validates: Requirements 9.1**

### Property 20: Debouncing Prevents Excessive Computation

*For any* rapid succession of parameter adjustments (multiple changes within 300ms), the system should debounce recalculations to avoid excessive computation while ensuring the final displayed state reflects the most recent parameter values.

**Validates: Requirements 9.4, 9.5**

### Property 21: Validation Errors Displayed

*For any* validation errors returned by Timeline_Generator, the system should display those errors to the user.

**Validates: Requirements 10.3**

### Property 22: Consistent Formatting

*For any* output formatted by the system, dates should use the same YYYY-MM-DD format and terminology should be consistent with Timeline_Generator and Scenario_Analyzer.

**Validates: Requirements 10.5**

## Testing Strategy

### Dual Testing Approach

The system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests** focus on:
- Specific examples demonstrating correct behavior
- Edge cases (negative unemployment, dates before OPT start, unemployment exceeding limits)
- Error conditions (invalid dates, validation errors)
- UI rendering examples (controls present, disclaimers displayed)
- Integration with Timeline Generator and Scenario Analyzer

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Verifying correctness properties from this design document

Both approaches are complementary: unit tests catch concrete bugs and verify specific scenarios, while property tests verify general correctness across the input space.

### Property-Based Testing Configuration

- **Library**: Use fast-check for TypeScript property-based testing
- **Iterations**: Minimum 100 iterations per property test
- **Tagging**: Each property test must reference its design document property
- **Tag Format**: `Feature: scenario-simulator, Property {number}: {property_text}`

### Test Coverage Requirements

**Must test**:
1. All 22 correctness properties via property-based tests
2. Parameter validation for all parameter types
3. Edge cases: negative unemployment, unemployment > limit, invalid date combinations
4. Baseline management: set, reset, preserve during adjustments
5. Integration with Timeline Generator and Scenario Analyzer
6. Debouncing behavior with rapid parameter changes
7. UI rendering: controls, disclaimers, risk indicators, recommended actions
8. Performance: recalculation timing, loading indicators

**Example Unit Tests**:
- Set baseline with F-1 OPT, adjust unemployment from 10 to 80 days → risk changes from Low to High
- Set job loss date 30 days ago → unemployment increases by 30 days
- Reset to baseline after multiple adjustments → all parameters match baseline
- Invalid date format "2024-13-01" → validation error displayed
- Unemployment days = -5 → validation error displayed
- Unemployment days = 100 (F-1 OPT, limit 90) → warning displayed but accepted
- Rapid parameter changes (5 changes in 1 second) → only final calculation occurs
- Timeline Generator returns error → error displayed to user
- All outputs contain educational disclaimer and DSO consultation recommendation

### Testing Parameter Interactions

Tests should verify:
- Job loss date affects unemployment calculation
- OPT start date affects end date and grace period
- Current date affects status determination
- Unemployment days affect risk level
- Visa type affects unemployment limits and OPT duration

### Testing UI Rendering

Tests should verify:
- All parameter controls are present and labeled
- Help text is displayed for each parameter
- Risk indicators use correct colors (green/yellow/red)
- Recommended actions are displayed as a list
- Disclaimers are present in all outputs
- Loading indicator appears for slow calculations (> 100ms)
- Validation errors appear inline next to invalid fields

### Testing Integration

Tests should verify:
- Timeline Generator is called with correct parameters
- Scenario Analyzer is called with timeline results
- Validation errors from Timeline Generator are displayed
- Risk levels from Scenario Analyzer are used
- Recommended actions from Scenario Analyzer are displayed
- Date formatting matches Timeline Generator format
