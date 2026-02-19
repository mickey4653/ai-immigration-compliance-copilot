# Design Document: Timeline Generator

## Overview

The Timeline Generator is a focused educational tool that calculates and presents immigration compliance timelines for F-1 OPT and STEM OPT holders. The system takes structured inputs (visa type, OPT start date, current date, and unemployment days used) and produces a human-readable timeline with key dates, current status, and risk indicators.

The design prioritizes simplicity, clarity, and educational value while explicitly avoiding legal advice. The system performs pure calculations without external dependencies, making it suitable for demonstration and integration into web interfaces.

## Architecture

The system follows a functional pipeline architecture with three main stages:

```
Input → Validation → Calculation → Formatting → Output
```

### High-Level Flow

```mermaid
graph LR
    A[User Input] --> B[Input Validator]
    B --> C{Valid?}
    C -->|No| D[Error Response]
    C -->|Yes| E[Timeline Calculator]
    E --> F[Status Assessor]
    F --> G[Risk Analyzer]
    G --> H[Output Formatter]
    H --> I[Structured Timeline]
```

### Design Principles

1. **Stateless**: Each calculation is independent with no persistent state
2. **Pure Functions**: Calculations are deterministic and side-effect free
3. **Explicit Inputs**: All data comes from user inputs, no hidden assumptions
4. **Conservative Guidance**: When in doubt, err on the side of caution in risk indicators
5. **Educational Focus**: All outputs include disclaimers and encourage professional consultation

## Components and Interfaces

### 1. Input Validator

**Purpose**: Validates all user inputs before processing

**Interface**:
```
function validateInput(input: TimelineInput) -> Result<ValidatedInput, ValidationError>

type TimelineInput = {
  visaType: string,
  optStartDate: string,
  currentDate: string,
  unemploymentDaysUsed: number
}

type ValidationError = {
  field: string,
  message: string
}
```

**Validation Rules**:
- `visaType` must be exactly "F-1 OPT" or "STEM OPT"
- `optStartDate` must be a valid date in YYYY-MM-DD format
- `currentDate` must be a valid date in YYYY-MM-DD format
- `currentDate` must not be before `optStartDate`
- `unemploymentDaysUsed` must be a non-negative integer

**Error Handling**:
- Returns descriptive error messages for each validation failure
- Validates all fields before returning (collects all errors, not just first)

### 2. Timeline Calculator

**Purpose**: Calculates all key dates in the OPT timeline

**Interface**:
```
function calculateTimeline(input: ValidatedInput) -> Timeline

type Timeline = {
  optStartDate: Date,
  optEndDate: Date,
  gracePeriodEndDate: Date,
  totalDurationMonths: number,
  breakdown: string | null  // For STEM OPT: "12-month OPT + 24-month STEM extension"
}
```

**Calculation Logic**:
- F-1 OPT: Add 12 months to start date
- STEM OPT: Add 36 months to start date, set breakdown text
- Grace Period: Add 60 days to OPT end date
- Account for month-end edge cases (e.g., Jan 31 + 1 month = Feb 28/29)
- Handle leap years correctly

### 3. Status Assessor

**Purpose**: Determines current status based on timeline and current date

**Interface**:
```
function assessStatus(timeline: Timeline, currentDate: Date) -> Status

type Status = "Pre-OPT" | "Active OPT" | "Grace Period" | "Authorization Expired"
```

**Status Logic**:
- **Pre-OPT**: currentDate < optStartDate
- **Active OPT**: optStartDate ≤ currentDate ≤ optEndDate
- **Grace Period**: optEndDate < currentDate ≤ gracePeriodEndDate
- **Authorization Expired**: currentDate > gracePeriodEndDate

### 4. Unemployment Analyzer

**Purpose**: Calculates unemployment limits and remaining days, identifies risks

**Interface**:
```
function analyzeUnemployment(visaType: string, unemploymentDaysUsed: number) -> UnemploymentAnalysis

type UnemploymentAnalysis = {
  limit: number,
  used: number,
  remaining: number,
  percentageUsed: number,
  isRisk: boolean
}
```

**Logic**:
- F-1 OPT limit: 90 days
- STEM OPT limit: 150 days
- Remaining = limit - used
- Risk threshold: 80% of limit (72 days for F-1, 120 days for STEM)

### 5. Output Formatter

**Purpose**: Formats all calculated data into structured, human-readable output

**Interface**:
```
function formatOutput(
  timeline: Timeline,
  status: Status,
  unemployment: UnemploymentAnalysis
) -> FormattedOutput

type FormattedOutput = {
  timelineSummary: string,
  currentStatus: string,
  unemploymentStatus: string,
  riskIndicators: string[],
  importantNotes: string[]
}
```

**Formatting Rules**:
- All dates in YYYY-MM-DD format
- Clear section headers
- Bullet points for lists
- Risk indicators only when applicable
- Always include educational disclaimer
- Always include recommendation to consult DSO/attorney

## Data Models

### Core Types

```typescript
// Input from user
type TimelineInput = {
  visaType: "F-1 OPT" | "STEM OPT",
  optStartDate: string,        // YYYY-MM-DD
  currentDate: string,          // YYYY-MM-DD
  unemploymentDaysUsed: number  // Non-negative integer
}

// Validated and parsed input
type ValidatedInput = {
  visaType: "F-1 OPT" | "STEM OPT",
  optStartDate: Date,
  currentDate: Date,
  unemploymentDaysUsed: number
}

// Calculated timeline
type Timeline = {
  optStartDate: Date,
  optEndDate: Date,
  gracePeriodEndDate: Date,
  totalDurationMonths: number,
  breakdown: string | null
}

// Current status
type Status = "Pre-OPT" | "Active OPT" | "Grace Period" | "Authorization Expired"

// Unemployment analysis
type UnemploymentAnalysis = {
  limit: number,
  used: number,
  remaining: number,
  percentageUsed: number,
  isRisk: boolean
}

// Final output
type FormattedOutput = {
  timelineSummary: string,
  currentStatus: string,
  unemploymentStatus: string,
  riskIndicators: string[],
  importantNotes: string[]
}

// Error type
type ValidationError = {
  field: string,
  message: string
}
```

### Date Calculation Utilities

The system needs utility functions for date arithmetic:

```typescript
function addMonths(date: Date, months: number) -> Date
function addDays(date: Date, days: number) -> Date
function isLeapYear(year: number) -> boolean
function parseDate(dateString: string) -> Date | null
function formatDate(date: Date) -> string  // YYYY-MM-DD
function compareDates(date1: Date, date2: Date) -> number  // -1, 0, 1
```

These utilities must handle:
- Month-end edge cases (Jan 31 + 1 month = Feb 28/29)
- Leap years (Feb 29 in leap years)
- Date validation and parsing
- Consistent formatting


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Timeline Duration Calculation

*For any* valid OPT start date and visa type, the calculated OPT end date should be exactly 12 months after the start date for F-1 OPT, and exactly 36 months after the start date for STEM OPT.

**Validates: Requirements 1.1**

### Property 2: STEM OPT Breakdown Text

*For any* valid input with visa type "STEM OPT", the output should contain text indicating that the 36-month period consists of "12-month OPT" and "24-month STEM extension".

**Validates: Requirements 1.2**

### Property 3: Grace Period Calculation

*For any* calculated OPT end date, the grace period end date should be exactly 60 days after the OPT end date.

**Validates: Requirements 1.3**

### Property 4: Output Structure Completeness

*For any* valid input, the formatted output should contain all required sections: Timeline Summary, Current Status, Unemployment Status, Important Notes, and (when applicable) Risk Indicators.

**Validates: Requirements 1.5, 3.5, 4.4, 5.1**

### Property 5: Visa Type Validation

*For any* input where visa type is not exactly "F-1 OPT" or "STEM OPT", the system should reject the input and return a validation error.

**Validates: Requirements 2.1**

### Property 6: Date String Validation

*For any* input with an invalid date string format, the system should reject the input and return a validation error indicating which date field is invalid.

**Validates: Requirements 2.2**

### Property 7: Date Ordering Validation

*For any* input where the current date is before the OPT start date, the system should reject the input and return a validation error.

**Validates: Requirements 2.3**

### Property 8: Error Messages on Invalid Input

*For any* invalid input, the system should return a descriptive error message identifying the problematic field and not proceed with calculation.

**Validates: Requirements 2.4**

### Property 9: Status Determination

*For any* timeline and current date, the assessed status should correctly reflect which date range the current date falls into: "Pre-OPT" (before start), "Active OPT" (between start and end), "Grace Period" (between end and grace period end), or "Authorization Expired" (after grace period end).

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 10: Unemployment Remaining Calculation

*For any* visa type and unemployment days used, the calculated remaining unemployment days should equal the limit minus days used, where the limit is 90 for F-1 OPT and 150 for STEM OPT.

**Validates: Requirements 4.3**

### Property 11: Risk Indicator Threshold

*For any* input where unemployment days used exceed 80% of the limit (72 days for F-1 OPT, 120 days for STEM OPT), the output should include a risk indicator; otherwise, no risk indicator should be present.

**Validates: Requirements 4.5**

### Property 12: Date Format Consistency

*For any* valid input, all dates in the formatted output should follow the YYYY-MM-DD format pattern.

**Validates: Requirements 5.2**

### Property 13: Educational Disclaimer Presence

*For any* valid input, the output should include a disclaimer stating that the information is educational only and not legal advice.

**Validates: Requirements 5.5, 6.1**

### Property 14: Consultation Recommendation

*For any* valid input, the output should include a recommendation to consult with a Designated School Official (DSO) or immigration attorney, with additional emphasis when risk indicators are present.

**Validates: Requirements 6.2, 6.5**

## Error Handling

### Validation Errors

The system handles validation errors by:
1. Checking all validation rules before processing
2. Collecting all validation errors (not just the first one)
3. Returning structured error messages with field names and descriptions
4. Never proceeding to calculation with invalid inputs

**Error Response Format**:
```typescript
type ErrorResponse = {
  success: false,
  errors: ValidationError[]
}

type ValidationError = {
  field: string,
  message: string
}
```

### Date Calculation Edge Cases

The system must handle:
- **Month-end dates**: Jan 31 + 1 month = Feb 28 (or Feb 29 in leap years)
- **Leap years**: Correctly identify leap years and handle Feb 29
- **Year boundaries**: Dec 31 + 1 day = Jan 1 of next year
- **Large month additions**: Adding 36 months across multiple years

**Strategy**: Use a robust date library or implement careful date arithmetic that:
1. Adds months by incrementing the month field and adjusting year if needed
2. Clamps day-of-month to valid range for target month
3. Handles leap year detection correctly (divisible by 4, except centuries unless divisible by 400)

### Calculation Assumptions

The system makes these explicit assumptions:
- OPT start date is the official start date on the EAD card
- Unemployment days used is self-reported and accurate
- All dates use the Gregorian calendar
- Time zones are not considered (dates only, no times)

## Testing Strategy

### Dual Testing Approach

The system requires both unit tests and property-based tests for comprehensive coverage:

**Unit Tests** focus on:
- Specific examples demonstrating correct behavior
- Edge cases (leap years, month-end dates, boundary dates)
- Error conditions (invalid inputs, malformed dates)
- Integration between components

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Verifying correctness properties from this design document

Both approaches are complementary: unit tests catch concrete bugs and verify specific scenarios, while property tests verify general correctness across the input space.

### Property-Based Testing Configuration

- **Library**: Use a property-based testing library appropriate for the implementation language (e.g., fast-check for TypeScript/JavaScript, Hypothesis for Python, QuickCheck for Haskell)
- **Iterations**: Minimum 100 iterations per property test
- **Tagging**: Each property test must reference its design document property
- **Tag Format**: `Feature: timeline-generator, Property {number}: {property_text}`

### Test Coverage Requirements

**Must test**:
1. All 14 correctness properties via property-based tests
2. Date edge cases: Jan 31, Feb 28/29, Dec 31, leap years
3. All four status ranges with boundary dates
4. Both visa types (F-1 OPT and STEM OPT)
5. Unemployment threshold boundaries (exactly 80%, just below, just above)
6. All validation error conditions
7. Output format and structure

**Example Unit Tests**:
- Timeline for F-1 OPT starting Jan 31, 2024 → ends Jan 31, 2025
- Timeline for STEM OPT starting Feb 29, 2024 (leap year) → ends Feb 28, 2027
- Status assessment on exact boundary dates (start date, end date, grace period end)
- Unemployment at exactly 72 days (F-1 OPT) and 120 days (STEM OPT)
- Invalid visa type "H-1B"
- Invalid date "2024-13-01" (month 13)
- Current date before start date

### Testing Timeline Calculations

For date arithmetic, tests should verify:
- Correct month addition across year boundaries
- Correct day addition across month boundaries
- Leap year handling (2024 is leap, 2023 is not, 2100 is not, 2000 is)
- Month-end clamping (Jan 31 + 1 month = Feb 28/29, not Mar 2/3)

### Testing Output Format

Tests should verify:
- All required sections are present
- Dates match YYYY-MM-DD regex pattern
- Disclaimer text is present
- Consultation recommendation is present
- Risk indicators appear only when threshold exceeded
- STEM breakdown text appears only for STEM OPT
