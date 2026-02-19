# Requirements Document: OPT Compliance Scenario Analyzer

## Introduction

The OPT Compliance Scenario Analyzer is an educational tool that builds upon the Timeline Generator to provide scenario-based guidance and risk forecasting for F-1 OPT and STEM OPT holders. While the Timeline Generator calculates dates and current status, the Scenario Analyzer helps students understand "what if" scenarios, anticipate compliance risks, and identify recommended next actions based on their current situation.

The system analyzes a student's current OPT/STEM status and generates multiple scenarios (e.g., job loss, continued unemployment, approaching deadlines) with associated risk levels and actionable recommendations. All guidance remains educational and includes appropriate disclaimers that this is not legal advice.

**MVP Scope**: The initial implementation focuses on Requirements 1-4 and 7, providing core scenario generation, risk classification (Low/Medium/High), recommended actions, Timeline Generator integration, and clear output formatting. Advanced features like weekend handling (Requirement 5), enhanced disclaimers (Requirement 6), relevance filtering (Requirement 8), job loss specifics (Requirement 9), and extended validation (Requirement 10) are deferred to future iterations.

## Glossary

- **Timeline_Generator**: The existing system that calculates OPT timelines, dates, and basic status
- **Scenario**: A hypothetical future situation based on current status and potential events (e.g., job loss, unemployment accumulation)
- **Risk_Level**: A classification of compliance risk (Low, Medium, High) based on current status and projected scenarios
- **Recommended_Action**: Specific educational guidance on steps a student should consider taking
- **Compliance_Risk**: The likelihood of violating OPT/STEM regulations based on current trajectory
- **DSO**: Designated School Official - the university official who manages F-1 student records
- **Unemployment_Trajectory**: The projected path of unemployment day accumulation over time
- **Status_Change_Event**: A significant event that affects OPT status (job loss, job gain, status expiration)
- **Scenario_Analyzer**: The system being specified in this document

## Requirements

### Requirement 1: Scenario Generation Based on Current Status

**User Story:** As an OPT/STEM student, I want to see different scenarios based on my current situation, so that I can understand potential future outcomes and plan accordingly.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer receives validated timeline data from Timeline_Generator, THE Scenario_Analyzer SHALL generate at least three relevant scenarios based on current status
2. WHEN current status is "Active OPT" with low unemployment, THE Scenario_Analyzer SHALL generate scenarios including: continued employment, job loss, and approaching deadline
3. WHEN current status is "Active OPT" with high unemployment (>60% of limit), THE Scenario_Analyzer SHALL generate scenarios including: finding employment soon, continued unemployment, and unemployment limit breach
4. WHEN current status is "Grace Period", THE Scenario_Analyzer SHALL generate scenarios including: finding employment before grace period ends, grace period expiration, and status change options
5. WHEN current status is "Pre-OPT", THE Scenario_Analyzer SHALL generate scenarios including: starting OPT on time, delayed start considerations, and initial employment planning

### Requirement 2: Risk Forecasting and Classification

**User Story:** As an OPT/STEM student, I want to understand the risk level of different scenarios, so that I can prioritize my actions and understand urgency.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates a scenario, THE Scenario_Analyzer SHALL assign a Risk_Level of Low, Medium, or High
2. WHEN unemployment days used exceed 80% of limit, THE Scenario_Analyzer SHALL classify related scenarios as High risk
3. WHEN grace period has fewer than 30 days remaining, THE Scenario_Analyzer SHALL classify scenarios involving continued unemployment as High risk
4. WHEN OPT end date is within 90 days and no STEM extension is mentioned, THE Scenario_Analyzer SHALL classify scenarios as Medium or High risk
5. WHEN current status is compliant with more than 50% of unemployment days remaining and more than 6 months until expiration, THE Scenario_Analyzer SHALL classify baseline scenario as Low risk

### Requirement 3: Recommended Actions for Each Scenario

**User Story:** As an OPT/STEM student, I want specific recommended actions for each scenario, so that I know what steps to consider taking.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates a scenario, THE Scenario_Analyzer SHALL provide at least two recommended actions specific to that scenario
2. WHEN a scenario involves high unemployment risk, THE Scenario_Analyzer SHALL recommend actions including: intensifying job search, consulting DSO, and considering status alternatives
3. WHEN a scenario involves approaching grace period expiration, THE Scenario_Analyzer SHALL recommend actions including: urgent DSO consultation, exploring status change options, and departure planning
4. WHEN a scenario involves job loss, THE Scenario_Analyzer SHALL recommend actions including: reporting to DSO within 10 days, updating SEVIS, and documenting the job search
5. WHEN a scenario involves approaching OPT expiration, THE Scenario_Analyzer SHALL recommend actions including: STEM extension eligibility check, alternative status exploration, and timeline planning

### Requirement 4: Integration with Timeline Generator Data

**User Story:** As a developer, I want the Scenario_Analyzer to build on Timeline_Generator data, so that scenarios are based on accurate timeline calculations.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer receives input, THE Scenario_Analyzer SHALL use Timeline_Generator to obtain validated timeline data
2. WHEN Timeline_Generator returns validation errors, THE Scenario_Analyzer SHALL propagate those errors without generating scenarios
3. WHEN Timeline_Generator provides timeline data, THE Scenario_Analyzer SHALL use the calculated dates (OPT end date, grace period end date) for scenario generation
4. WHEN Timeline_Generator provides unemployment analysis, THE Scenario_Analyzer SHALL use remaining unemployment days and risk indicators for scenario classification
5. WHEN Timeline_Generator provides current status, THE Scenario_Analyzer SHALL use that status to determine which scenario templates to apply

### Requirement 5: Time-Based Scenario Projections

**User Story:** As an OPT/STEM student, I want to see how scenarios might unfold over time, so that I can understand when I need to take action.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates a scenario involving unemployment accumulation, THE Scenario_Analyzer SHALL project when unemployment limit would be reached
2. WHEN the Scenario_Analyzer generates a scenario involving job loss, THE Scenario_Analyzer SHALL calculate the date when unemployment limit would be breached if no job is found
3. WHEN the Scenario_Analyzer generates a scenario involving grace period, THE Scenario_Analyzer SHALL indicate the number of days remaining until expiration
4. WHEN the Scenario_Analyzer generates a scenario involving approaching deadlines, THE Scenario_Analyzer SHALL specify the exact dates when action is needed
5. WHEN projecting future dates, THE Scenario_Analyzer SHALL account for weekends and indicate that DSO offices may be closed

### Requirement 6: Educational Disclaimers and Limitations

**User Story:** As an OPT/STEM student, I want clear disclaimers about the educational nature of this tool, so that I understand its limitations and seek professional advice when needed.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates output, THE Scenario_Analyzer SHALL include a disclaimer that all scenarios are educational projections and not legal advice
2. WHEN the Scenario_Analyzer generates output, THE Scenario_Analyzer SHALL include a recommendation to consult with DSO for any compliance questions
3. WHEN the Scenario_Analyzer generates High risk scenarios, THE Scenario_Analyzer SHALL emphasize the importance of immediate professional consultation
4. WHEN the Scenario_Analyzer generates output, THE Scenario_Analyzer SHALL include a disclaimer that scenarios are based on current regulations and may not reflect future policy changes
5. WHEN the Scenario_Analyzer generates output, THE Scenario_Analyzer SHALL include a disclaimer that actual outcomes depend on individual circumstances and official determinations

### Requirement 7: Scenario Output Format and Clarity

**User Story:** As an OPT/STEM student, I want scenario analysis presented in a clear, organized format, so that I can easily understand and act on the information.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates output, THE Scenario_Analyzer SHALL organize scenarios by risk level (High first, then Medium, then Low)
2. WHEN the Scenario_Analyzer presents a scenario, THE Scenario_Analyzer SHALL include: scenario title, description, risk level, timeline projection, and recommended actions
3. WHEN the Scenario_Analyzer presents recommended actions, THE Scenario_Analyzer SHALL format them as a numbered or bulleted list for clarity
4. WHEN the Scenario_Analyzer presents timeline projections, THE Scenario_Analyzer SHALL use consistent date formatting (YYYY-MM-DD)
5. WHEN the Scenario_Analyzer generates multiple scenarios, THE Scenario_Analyzer SHALL clearly separate each scenario with visual formatting (headers, spacing, or dividers)

### Requirement 8: Scenario Relevance Filtering

**User Story:** As an OPT/STEM student, I want to see only scenarios that are relevant to my current situation, so that I'm not overwhelmed with irrelevant information.

#### Acceptance Criteria

1. WHEN current status is "Authorization Expired", THE Scenario_Analyzer SHALL not generate scenarios about future employment or unemployment accumulation
2. WHEN unemployment days remaining is greater than 50% of limit, THE Scenario_Analyzer SHALL not generate scenarios about imminent unemployment limit breach
3. WHEN OPT end date is more than 12 months away, THE Scenario_Analyzer SHALL not generate scenarios about imminent expiration
4. WHEN the Scenario_Analyzer filters scenarios, THE Scenario_Analyzer SHALL ensure at least two scenarios are always generated for any valid input
5. WHEN multiple scenarios have similar risk levels and outcomes, THE Scenario_Analyzer SHALL consolidate them into a single comprehensive scenario

### Requirement 9: Job Loss Scenario Specifics

**User Story:** As an OPT/STEM student, I want detailed guidance on what happens if I lose my job, so that I can respond appropriately and maintain compliance.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer generates a job loss scenario, THE Scenario_Analyzer SHALL specify the 10-day reporting requirement to DSO
2. WHEN the Scenario_Analyzer generates a job loss scenario, THE Scenario_Analyzer SHALL calculate how many unemployment days would remain after the job loss
3. WHEN the Scenario_Analyzer generates a job loss scenario, THE Scenario_Analyzer SHALL project the date when unemployment limit would be reached if no new job is found
4. WHEN the Scenario_Analyzer generates a job loss scenario, THE Scenario_Analyzer SHALL recommend documenting job search efforts
5. WHEN the Scenario_Analyzer generates a job loss scenario with fewer than 30 unemployment days remaining, THE Scenario_Analyzer SHALL classify it as High risk

### Requirement 10: Input Validation and Error Handling

**User Story:** As a developer, I want the Scenario_Analyzer to handle invalid inputs gracefully, so that users receive helpful error messages.

#### Acceptance Criteria

1. WHEN the Scenario_Analyzer receives input with missing required fields, THE Scenario_Analyzer SHALL return a validation error identifying the missing fields
2. WHEN Timeline_Generator returns validation errors, THE Scenario_Analyzer SHALL return those errors without attempting scenario generation
3. WHEN the Scenario_Analyzer encounters an error during scenario generation, THE Scenario_Analyzer SHALL return a descriptive error message and not partial results
4. WHEN the Scenario_Analyzer receives input with invalid unemployment days (negative or exceeding limit), THE Scenario_Analyzer SHALL delegate validation to Timeline_Generator
5. WHEN the Scenario_Analyzer successfully validates input, THE Scenario_Analyzer SHALL proceed with scenario generation without additional user prompts
