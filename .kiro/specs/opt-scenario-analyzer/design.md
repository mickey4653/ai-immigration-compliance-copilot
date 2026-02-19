# Design Document: OPT Compliance Scenario Analyzer

## Overview

The OPT Compliance Scenario Analyzer is an educational tool that extends the Timeline Generator by providing scenario-based guidance and risk forecasting. While the Timeline Generator calculates dates and current status, the Scenario Analyzer helps students understand potential future outcomes, assess compliance risks, and identify recommended actions.

The MVP implementation focuses on core functionality: generating relevant scenarios based on current status, classifying risk levels (Low/Medium/High), providing actionable recommendations, and presenting information in a clear, structured format. The system integrates with the existing Timeline Generator to leverage validated timeline data and builds upon that foundation with scenario analysis.

**Design Principles**:
1. **Build on Timeline Generator**: Reuse existing validation and calculation logic
2. **Stateless**: Each analysis is independent with no persistent state
3. **Educational Focus**: All outputs include disclaimers and encourage professional consultation
4. **Scenario-Driven**: Generate multiple relevant scenarios rather than single predictions
5. **Risk-Aware**: Classify scenarios by risk level to help prioritize actions
6. **Actionable**: Provide specific recommended actions for each scenario

## Architecture

The system follows a pipeline architecture that builds on Timeline Generator output:

```
Timeline Generator Output → Scenario Generator → Risk Classifier → Action Recommender → Output Formatter → Scenario Analysis
```

### High-Level Flow

```mermaid
graph LR
    A[User Input] --> B[Timeline Generator]
    B --> C{Valid?}
    C -->|No| D[Error Response]
    C -->|Yes| E[Timeline Data]
    E --> F[Scenario Generator]
    F --> G[Risk Classifier]
    G --> H[Action Recommender]
    H --> I[Output Formatter]
    I --> J[Scenario Analysis Output]
```

### Component Interaction

The Scenario Analyzer receives Timeline Generator output and enriches it with scenario analysis:

1. **Timeline Generator** provides: validated input, calculated dates, current status, unemployment analysis
2. **Scenario Generator** creates relevant scenarios based on current status
3. **Risk Classifier** assigns risk levels (Low/Medium/High) to each scenario
4. **Action Recommender** generates specific recommended actions for each scenario
5. **Output Formatter** structures the analysis into readable output

## Components and Interfaces

### 1. Scenario Generator

**Purpose**: Generate relevant scenarios based on current OPT/STEM status

**Interface**:
```typescript
function generateScenarios(
  timeline: Timeline,
  status: Status,
  unemployment: UnemploymentAnalysis
): Scenario[]

type Scenario = {
  id: string,
  title: string,
  description: string,
  riskLevel: RiskLevel,  // Assigned by Risk Classifier
  recommendedActions: string[],  // Assigned by Action Recommender
  timelineProjection: string | null
}

type RiskLevel = "Low" | "Medium" | "High"
```

**Scenario Generation Logic**:

The generator creates scenarios based on current status:

**For "Active OPT" status**:
- **Baseline scenario**: Continued employment with current unemployment level
- **Job loss scenario**: What happens if employment ends
- **Approaching deadline scenario**: Planning for OPT expiration (if within 6 months)

**For "Grace Period" status**:
- **Find employment scenario**: Securing a job before grace period ends
- **Grace period expiration scenario**: What happens if no job is found
- **Status change scenario**: Exploring alternative visa options

**For "Pre-OPT" status**:
- **Starting OPT scenario**: Beginning OPT on the planned start date
- **Employment planning scenario**: Strategies for finding initial employment
- **Timeline awareness scenario**: Understanding key dates and deadlines

**For "Authorization Expired" status**:
- **Status expired scenario**: Current situation and next steps
- **Departure planning scenario**: Preparing to leave the US
- **Status reinstatement scenario**: Exploring reinstatement options (if applicable)

**Scenario Selection Rules**:
- Always generate at least 2 scenarios
- Generate at most 4 scenarios to avoid overwhelming users
- Prioritize scenarios most relevant to current situation
- Include at least one scenario showing positive outcome

### 2. Risk Classifier

**Purpose**: Assign risk levels to scenarios based on compliance factors

**Interface**:
```typescript
function classifyRisk(
  scenario: Scenario,
  timeline: Timeline,
  unemployment: UnemploymentAnalysis,
  currentDate: Date
): RiskLevel

type RiskLevel = "Low" | "Medium" | "High"
```

**Risk Classification Logic**:

**High Risk** when:
- Unemployment days used > 80% of limit
- Grace period with < 30 days remaining
- Job loss scenario with < 30 unemployment days remaining
- OPT expiration within 30 days with no extension plan

**Medium Risk** when:
- Unemployment days used 60-80% of limit
- Grace period with 30-60 days remaining
- OPT expiration within 90 days
- Job loss scenario with 30-60 unemployment days remaining

**Low Risk** when:
- Unemployment days used < 60% of limit
- More than 60 days until grace period expiration
- More than 90 days until OPT expiration
- Continued employment scenario with good standing

### 3. Action Recommender

**Purpose**: Generate specific recommended actions for each scenario

**Interface**:
```typescript
function recommendActions(
  scenario: Scenario,
  timeline: Timeline,
  unemployment: UnemploymentAnalysis
): string[]
```

**Action Recommendation Logic**:

Actions are tailored to scenario type and risk level:

**For job loss scenarios**:
- "Report employment termination to DSO within 10 business days"
- "Update employment information in SEVIS system"
- "Document all job search activities and applications"
- "Consider consulting with DSO about unemployment day tracking"

**For high unemployment scenarios**:
- "Intensify job search efforts immediately"
- "Schedule consultation with DSO to review status"
- "Explore alternative employment options in your field"
- "Consider status change options if employment search is unsuccessful"

**For grace period scenarios**:
- "Schedule urgent consultation with DSO"
- "Explore H-1B, F-1 continuation, or other status options"
- "Prepare departure plans as a contingency"
- "Gather all required documentation for status change applications"

**For approaching expiration scenarios**:
- "Check eligibility for STEM OPT extension (if applicable)"
- "Begin H-1B or other status change preparation"
- "Consult with DSO about timeline and options"
- "Plan ahead for potential status transitions"

**For baseline/low-risk scenarios**:
- "Continue maintaining employment records"
- "Track unemployment days carefully"
- "Stay informed about OPT regulations and deadlines"
- "Plan ahead for OPT expiration and next steps"

Each scenario should have 2-4 recommended actions, prioritized by urgency and importance.

### 4. Output Formatter

**Purpose**: Format scenario analysis into structured, readable output

**Interface**:
```typescript
function formatScenarioAnalysis(
  scenarios: Scenario[],
  timeline: Timeline,
  status: Status
): ScenarioAnalysisOutput

type ScenarioAnalysisOutput = {
  summary: string,
  currentSituation: string,
  scenarios: FormattedScenario[],
  disclaimers: string[]
}

type FormattedScenario = {
  title: string,
  riskLevel: RiskLevel,
  description: string,
  timelineProjection: string | null,
  recommendedActions: string[]
}
```

**Formatting Rules**:
- Sort scenarios by risk level (High → Medium → Low)
- Include current situation summary at the top
- Format each scenario with clear sections
- Use consistent date formatting (YYYY-MM-DD)
- Include educational disclaimers at the end
- Use bullet points for recommended actions
- Separate scenarios with clear visual dividers

## Data Models

### Core Types

```typescript
// Reused from Timeline Generator
import {
  Timeline,
  Status,
  UnemploymentAnalysis,
  TimelineInput,
  FormattedOutput as TimelineOutput
} from './timeline-generator/types'

// New types for Scenario Analyzer
type Scenario = {
  id: string,
  title: string,
  description: string,
  riskLevel: RiskLevel,
  recommendedActions: string[],
  timelineProjection: string | null
}

type RiskLevel = "Low" | "Medium" | "High"

type ScenarioAnalysisOutput = {
  summary: string,
  currentSituation: string,
  scenarios: FormattedScenario[],
  disclaimers: string[]
}

type FormattedScenario = {
  title: string,
  riskLevel: RiskLevel,
  description: string,
  timelineProjection: string | null,
  recommendedActions: string[]
}

type ScenarioAnalysisInput = TimelineInput  // Same as Timeline Generator input

type ScenarioAnalysisResponse = {
  success: true,
  timelineOutput: TimelineOutput,
  scenarioAnalysis: ScenarioAnalysisOutput
} | {
  success: false,
  errors: ValidationError[]
}
```

### Scenario Templates

The system uses templates for generating scenarios. Each template includes:
- Title pattern
- Description pattern
- Applicable status conditions
- Base risk level (before adjustment)
- Action categories

Example template structure:
```typescript
type ScenarioTemplate = {
  id: string,
  titlePattern: string,
  descriptionPattern: string,
  applicableStatuses: Status[],
  baseRiskLevel: RiskLevel,
  actionCategories: string[]
}
```

## Integration with Timeline Generator

The Scenario Analyzer depends on Timeline Generator for:

1. **Input Validation**: Timeline Generator validates all user inputs
2. **Date Calculations**: Timeline Generator calculates OPT end date, grace period end date
3. **Status Assessment**: Timeline Generator determines current status
4. **Unemployment Analysis**: Timeline Generator calculates remaining unemployment days and risk indicators

**Integration Pattern**:
```typescript
function analyzeScenarios(input: ScenarioAnalysisInput): ScenarioAnalysisResponse {
  // Step 1: Get timeline data from Timeline Generator
  const timelineResponse = generateTimeline(input)
  
  if (!timelineResponse.success) {
    return { success: false, errors: timelineResponse.errors }
  }
  
  // Step 2: Extract timeline data
  const { timeline, status, unemployment } = extractTimelineData(timelineResponse)
  
  // Step 3: Generate scenarios
  const scenarios = generateScenarios(timeline, status, unemployment)
  
  // Step 4: Classify risk for each scenario
  scenarios.forEach(scenario => {
    scenario.riskLevel = classifyRisk(scenario, timeline, unemployment, input.currentDate)
  })
  
  // Step 5: Generate recommended actions
  scenarios.forEach(scenario => {
    scenario.recommendedActions = recommendActions(scenario, timeline, unemployment)
  })
  
  // Step 6: Format output
  const scenarioAnalysis = formatScenarioAnalysis(scenarios, timeline, status)
  
  return {
    success: true,
    timelineOutput: timelineResponse.output,
    scenarioAnalysis
  }
}
```


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Minimum Scenario Generation

*For any* valid timeline data, the Scenario_Analyzer should generate at least 2 scenarios.

**Validates: Requirements 1.1**

### Property 2: Status-Appropriate Scenario Generation

*For any* valid timeline data with a specific status (Active OPT, Grace Period, Pre-OPT, or Authorization Expired), the generated scenarios should include scenario types appropriate for that status.

**Validates: Requirements 1.2, 1.3, 1.4, 1.5**

### Property 3: Valid Risk Level Assignment

*For any* generated scenario, the assigned risk level should be exactly one of: Low, Medium, or High.

**Validates: Requirements 2.1**

### Property 4: High Unemployment Risk Classification

*For any* timeline data where unemployment days used exceed 80% of the limit, scenarios related to unemployment should be classified as High risk.

**Validates: Requirements 2.2**

### Property 5: Grace Period Risk Classification

*For any* timeline data where grace period has fewer than 30 days remaining, scenarios involving continued unemployment should be classified as High risk.

**Validates: Requirements 2.3**

### Property 6: Approaching Expiration Risk Classification

*For any* timeline data where OPT end date is within 90 days and visa type is F-1 OPT, scenarios should be classified as Medium or High risk.

**Validates: Requirements 2.4**

### Property 7: Low Risk Baseline Classification

*For any* timeline data where status is compliant, more than 50% of unemployment days remain, and more than 6 months until expiration, the baseline scenario should be classified as Low risk.

**Validates: Requirements 2.5**

### Property 8: Minimum Recommended Actions

*For any* generated scenario, the scenario should include at least 2 recommended actions.

**Validates: Requirements 3.1**

### Property 9: Scenario-Appropriate Action Recommendations

*For any* generated scenario of a specific type (high unemployment, grace period expiration, job loss, or approaching expiration), the recommended actions should include action categories appropriate for that scenario type.

**Validates: Requirements 3.2, 3.3, 3.4, 3.5**

### Property 10: Error Propagation from Timeline Generator

*For any* input that causes Timeline_Generator to return validation errors, the Scenario_Analyzer should return those same errors without generating scenarios.

**Validates: Requirements 4.2**

### Property 11: Timeline Generator Data Usage

*For any* valid timeline data from Timeline_Generator, the Scenario_Analyzer should use the calculated dates, unemployment analysis, and current status from Timeline_Generator for scenario generation and risk classification.

**Validates: Requirements 4.3, 4.4, 4.5**

### Property 12: Risk Level Ordering

*For any* scenario analysis output with multiple scenarios, the scenarios should be ordered by risk level with High risk scenarios first, then Medium, then Low.

**Validates: Requirements 7.1**

### Property 13: Scenario Structure Completeness

*For any* generated scenario in the output, the scenario should include all required fields: title, description, risk level, timeline projection (or null), and recommended actions.

**Validates: Requirements 7.2**

### Property 14: Date Format Consistency

*For any* scenario analysis output, all dates in timeline projections should follow the YYYY-MM-DD format pattern.

**Validates: Requirements 7.4**

### Property 15: Scenario Visual Separation

*For any* scenario analysis output with multiple scenarios, the formatted output should include clear visual separators (headers, spacing, or dividers) between scenarios.

**Validates: Requirements 7.5**

## Error Handling

### Error Propagation

The Scenario Analyzer delegates all input validation to the Timeline Generator:

1. **Invalid Input**: Timeline Generator validates and returns errors
2. **Error Response**: Scenario Analyzer returns Timeline Generator errors without modification
3. **No Partial Results**: If Timeline Generator fails, no scenarios are generated

**Error Response Format**:
```typescript
type ErrorResponse = {
  success: false,
  errors: ValidationError[]
}
```

### Scenario Generation Failures

If scenario generation encounters unexpected issues:
- Log the error for debugging
- Return a descriptive error message
- Do not return partial scenario analysis

### Defensive Programming

The system should handle edge cases gracefully:
- Empty scenario lists (should not occur, but handle defensively)
- Missing Timeline Generator data fields
- Unexpected status values
- Null or undefined values in timeline data

## Testing Strategy

### Dual Testing Approach

The system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests** focus on:
- Specific examples demonstrating correct scenario generation
- Edge cases (boundary dates, exact threshold values)
- Error conditions (Timeline Generator errors, invalid data)
- Integration with Timeline Generator
- Output formatting examples

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Verifying correctness properties from this design document

Both approaches are complementary: unit tests catch concrete bugs and verify specific scenarios, while property tests verify general correctness across the input space.

### Property-Based Testing Configuration

- **Library**: Use fast-check for TypeScript property-based testing
- **Iterations**: Minimum 100 iterations per property test
- **Tagging**: Each property test must reference its design document property
- **Tag Format**: `Feature: opt-scenario-analyzer, Property {number}: {property_text}`

### Test Coverage Requirements

**Must test**:
1. All 15 correctness properties via property-based tests
2. Scenario generation for all four status types (Pre-OPT, Active OPT, Grace Period, Authorization Expired)
3. Risk classification at boundary thresholds (60%, 80%, 30 days, 90 days)
4. Action recommendations for all scenario types
5. Integration with Timeline Generator (valid and invalid inputs)
6. Output formatting and structure
7. Error propagation from Timeline Generator

**Example Unit Tests**:
- Active OPT with 10% unemployment → generates baseline, job loss, approaching deadline scenarios
- Active OPT with 85% unemployment → generates high unemployment scenarios, classified as High risk
- Grace Period with 15 days remaining → generates grace period scenarios, classified as High risk
- Pre-OPT status → generates starting OPT, employment planning scenarios
- Invalid input (bad date format) → propagates Timeline Generator validation error
- Output with 3 scenarios (High, Medium, Low) → scenarios ordered correctly

### Testing Scenario Generation

Tests should verify:
- Correct number of scenarios generated (at least 2, at most 4)
- Scenario types match current status
- Scenario descriptions are clear and specific
- Timeline projections reference correct dates

### Testing Risk Classification

Tests should verify:
- Risk levels assigned correctly based on unemployment percentage
- Risk levels assigned correctly based on days remaining
- Risk levels assigned correctly based on OPT expiration timeline
- Boundary conditions (exactly 60%, exactly 80%, exactly 30 days, exactly 90 days)

### Testing Action Recommendations

Tests should verify:
- Minimum 2 actions per scenario
- Actions are specific to scenario type
- Actions include appropriate categories (DSO consultation, job search, status change, etc.)
- Actions are formatted as lists

### Testing Output Format

Tests should verify:
- Scenarios ordered by risk level
- All required fields present in each scenario
- Dates match YYYY-MM-DD regex pattern
- Visual separators between scenarios
- Disclaimers included in output
