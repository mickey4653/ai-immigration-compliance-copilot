# Requirements Document: Scenario Simulator

## Introduction

The Scenario Simulator is an interactive educational tool that allows F-1 OPT and STEM OPT students to explore "what if" scenarios in real-time. While the Timeline Generator calculates dates and the Scenario Analyzer generates static scenario projections, the Scenario Simulator provides an interactive playground where students can adjust parameters (such as job loss dates, unemployment periods, employment start dates) and immediately see how these changes affect their timeline and compliance status.

The system builds on both the Timeline Generator and Scenario Analyzer, providing an interactive interface that helps students understand cause-and-effect relationships in OPT compliance. Students can experiment with different scenarios and develop intuition about immigration compliance without risking their actual status.

**MVP Scope**: The initial implementation focuses on Requirements 1-5 and 15, providing core interactive parameter adjustment, real-time timeline updates, baseline scenario management, risk indicator integration, recommended actions display, and integration with existing components. Advanced features like scenario comparison (Requirement 6), visual timeline representation (Requirement 7), simulation history (Requirement 10), preset templates (Requirement 12), and export functionality (Requirement 13) are deferred to future iterations.

## Glossary

- **Timeline_Generator**: The existing system that calculates OPT timelines, dates, and basic status
- **Scenario_Analyzer**: The existing system that generates static "what if" scenarios with risk levels and recommendations
- **Scenario_Simulator**: The interactive system being specified in this document
- **Simulation_Parameter**: An adjustable input that affects timeline calculations (e.g., job loss date, unemployment days, employment start date)
- **Simulation_State**: The complete set of parameter values and calculated results at a point in time
- **Real_Time_Update**: Immediate recalculation and display of results when parameters change
- **Parameter_Constraint**: A validation rule that limits parameter values to realistic ranges
- **Baseline_Scenario**: The student's actual current situation, used as the starting point for simulations
- **Simulated_Scenario**: A hypothetical situation created by adjusting parameters from the baseline
- **Comparison_View**: A display showing multiple scenarios side-by-side for comparison
- **DSO**: Designated School Official - the university official who manages F-1 student records

## Requirements

### Requirement 1: Interactive Parameter Adjustment

**User Story:** As an OPT/STEM student, I want to adjust simulation parameters interactively, so that I can explore different scenarios and understand their impact.

#### Acceptance Criteria

1. WHEN the Scenario_Simulator displays a simulation, THE Scenario_Simulator SHALL provide interactive controls for adjusting parameters
2. WHEN a user adjusts a parameter, THE Scenario_Simulator SHALL recalculate the timeline and status within 500 milliseconds
3. WHEN a user adjusts the "job loss date" parameter, THE Scenario_Simulator SHALL update unemployment calculations and timeline projections
4. WHEN a user adjusts the "unemployment days used" parameter, THE Scenario_Simulator SHALL update risk indicators and remaining unemployment days
5. WHEN a user adjusts the "employment start date" parameter, THE Scenario_Simulator SHALL recalculate OPT start date and all dependent dates

### Requirement 2: Parameter Validation and Constraints

**User Story:** As an OPT/STEM student, I want parameter adjustments to be validated, so that I only explore realistic scenarios.

#### Acceptance Criteria

1. WHEN a user adjusts a parameter, THE Scenario_Simulator SHALL validate the new value against parameter constraints
2. WHEN a user sets unemployment days to a negative value, THE Scenario_Simulator SHALL reject the input and display an error message
3. WHEN a user sets unemployment days exceeding the limit (90 for F-1 OPT, 150 for STEM OPT), THE Scenario_Simulator SHALL accept the input but display a warning that this represents non-compliance
4. WHEN a user sets a job loss date before the OPT start date, THE Scenario_Simulator SHALL reject the input and display an error message
5. WHEN a user sets a date in an invalid format, THE Scenario_Simulator SHALL reject the input and display an error message with the expected format

### Requirement 3: Real-Time Timeline Updates

**User Story:** As an OPT/STEM student, I want to see timeline updates immediately when I adjust parameters, so that I can understand cause-and-effect relationships.

#### Acceptance Criteria

1. WHEN a user adjusts any parameter, THE Scenario_Simulator SHALL recalculate the complete timeline using Timeline_Generator
2. WHEN timeline recalculation completes, THE Scenario_Simulator SHALL update all displayed dates, status, and risk indicators
3. WHEN a parameter change affects the current status, THE Scenario_Simulator SHALL highlight the status change visually
4. WHEN a parameter change causes a risk level change, THE Scenario_Simulator SHALL highlight the risk level change visually
5. WHEN recalculation is in progress, THE Scenario_Simulator SHALL display a loading indicator if calculation takes longer than 100 milliseconds

### Requirement 4: Baseline Scenario Management

**User Story:** As an OPT/STEM student, I want to establish a baseline scenario representing my actual situation, so that I can compare simulated scenarios against my reality.

#### Acceptance Criteria

1. WHEN a user first opens the Scenario_Simulator, THE Scenario_Simulator SHALL prompt the user to enter their baseline information
2. WHEN a user enters baseline information, THE Scenario_Simulator SHALL validate the input using Timeline_Generator
3. WHEN baseline information is valid, THE Scenario_Simulator SHALL calculate and display the baseline timeline and status
4. WHEN a user is exploring simulated scenarios, THE Scenario_Simulator SHALL provide a control to reset parameters to baseline values
5. WHEN a user resets to baseline, THE Scenario_Simulator SHALL restore all parameters to their original baseline values and recalculate

### Requirement 5: Recommended Actions Display

**User Story:** As an OPT/STEM student, I want to see recommended actions for simulated scenarios, so that I know what steps to consider if that scenario occurs.

#### Acceptance Criteria

1. WHEN the Scenario_Simulator displays a simulated scenario, THE Scenario_Simulator SHALL use Scenario_Analyzer to generate recommended actions
2. WHEN recommended actions are available, THE Scenario_Simulator SHALL display them in a clear, actionable format
3. WHEN risk level is High, THE Scenario_Simulator SHALL emphasize urgent recommended actions
4. WHEN a parameter changes, THE Scenario_Simulator SHALL update recommended actions to reflect the new scenario
5. WHEN the Scenario_Simulator displays any output, THE Scenario_Simulator SHALL include a disclaimer that this is educational only and not legal advice

### Requirement 6: Adjustable Simulation Parameters

**User Story:** As an OPT/STEM student, I want to adjust specific parameters that affect my compliance, so that I can explore scenarios relevant to my situation.

#### Acceptance Criteria

1. THE Scenario_Simulator SHALL provide controls for adjusting: visa type, OPT start date, current date, and unemployment days used
2. WHEN simulating job loss, THE Scenario_Simulator SHALL provide a control to set the job loss date and automatically calculate resulting unemployment days
3. WHEN simulating time progression, THE Scenario_Simulator SHALL provide a control to advance the current date and see how status evolves
4. WHEN parameters are interdependent (e.g., job loss date affects unemployment days), THE Scenario_Simulator SHALL automatically update dependent parameters
5. WHEN a parameter control is displayed, THE Scenario_Simulator SHALL provide a tooltip or help text explaining the parameter

### Requirement 7: Risk Indicator Integration

**User Story:** As an OPT/STEM student, I want to see risk indicators update as I adjust parameters, so that I understand when scenarios become risky.

#### Acceptance Criteria

1. WHEN the Scenario_Simulator calculates a timeline, THE Scenario_Simulator SHALL use Scenario_Analyzer to determine risk level
2. WHEN risk level is High, THE Scenario_Simulator SHALL display the risk indicator prominently with red or warning colors
3. WHEN risk level is Medium, THE Scenario_Simulator SHALL display the risk indicator with yellow or caution colors
4. WHEN risk level is Low, THE Scenario_Simulator SHALL display the risk indicator with green or safe colors
5. WHEN a parameter adjustment causes risk level to change, THE Scenario_Simulator SHALL visually indicate the risk indicator change

### Requirement 8: Educational Guidance and Context

**User Story:** As an OPT/STEM student, I want contextual educational information as I adjust parameters, so that I understand what each parameter means and why it matters.

#### Acceptance Criteria

1. WHEN the Scenario_Simulator displays a parameter control, THE Scenario_Simulator SHALL provide a tooltip or help text explaining the parameter
2. WHEN a simulated scenario shows non-compliance, THE Scenario_Simulator SHALL explain which regulation is violated and why
3. WHEN the Scenario_Simulator displays any output, THE Scenario_Simulator SHALL include a disclaimer that this is educational only and not legal advice
4. WHEN the Scenario_Simulator displays any output, THE Scenario_Simulator SHALL include a recommendation to consult with DSO for actual compliance questions
5. WHEN a user adjusts a parameter that affects compliance, THE Scenario_Simulator SHALL display educational context about relevant regulations

### Requirement 9: Responsive Performance

**User Story:** As an OPT/STEM student, I want the simulator to respond quickly to parameter changes, so that I can explore scenarios fluidly without waiting.

#### Acceptance Criteria

1. WHEN a user adjusts a parameter, THE Scenario_Simulator SHALL begin recalculation within 50 milliseconds
2. WHEN recalculation completes in under 100 milliseconds, THE Scenario_Simulator SHALL update the display immediately without a loading indicator
3. WHEN recalculation takes longer than 100 milliseconds, THE Scenario_Simulator SHALL display a loading indicator
4. WHEN multiple parameters are adjusted in rapid succession, THE Scenario_Simulator SHALL debounce recalculations to avoid excessive computation
5. WHEN the Scenario_Simulator debounces recalculations, THE Scenario_Simulator SHALL ensure the final displayed state reflects the most recent parameter values

### Requirement 10: Integration with Existing Components

**User Story:** As a developer, I want the Scenario_Simulator to integrate cleanly with Timeline_Generator and Scenario_Analyzer, so that we maintain consistency and avoid code duplication.

#### Acceptance Criteria

1. WHEN the Scenario_Simulator needs to calculate a timeline, THE Scenario_Simulator SHALL use Timeline_Generator
2. WHEN the Scenario_Simulator needs to generate risk levels and recommended actions, THE Scenario_Simulator SHALL use Scenario_Analyzer
3. WHEN Timeline_Generator returns validation errors, THE Scenario_Simulator SHALL display those errors to the user
4. WHEN Scenario_Analyzer generates scenarios, THE Scenario_Simulator SHALL use the risk classification and action recommendations
5. WHEN the Scenario_Simulator formats output, THE Scenario_Simulator SHALL use consistent date formatting and terminology with Timeline_Generator and Scenario_Analyzer
