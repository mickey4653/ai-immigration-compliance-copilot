# Requirements Document

## Introduction

The Timeline Generator is an educational tool that creates immigration compliance timelines for international students on F-1 OPT (Optional Practical Training) and STEM OPT extensions in the United States. The system translates complex immigration regulations into clear, structured, time-based guidance to help students understand compliance deadlines, track unemployment limits, and identify eligibility windows. The tool provides educational information only and does not offer legal advice.

## Glossary

- **Timeline_Generator**: The system that calculates and presents immigration compliance timelines
- **F-1_OPT**: Optional Practical Training authorization for F-1 visa holders (12 months)
- **STEM_OPT**: Science, Technology, Engineering, and Mathematics OPT extension (additional 24 months)
- **Grace_Period**: The period after OPT ends during which a student may remain in the U.S.
- **Unemployment_Day**: A day when an OPT holder is not employed or engaged in practical training

- **Timeline_Summary**: Structured output showing OPT dates, deadlines, and compliance information
- **Risk_Indicator**: A warning about potential compliance issues based on current status

## Requirements

### Requirement 1: Timeline Calculation

**User Story:** As an international student on OPT, I want to see my OPT timeline with key dates, so that I understand when my authorization starts, ends, and what deadlines I need to meet.

#### Acceptance Criteria

1. WHEN a user provides an OPT start date and visa type, THE Timeline_Generator SHALL calculate the OPT end date based on the visa type (12 months for F-1 OPT, 36 months total for STEM OPT)
2. WHEN visa type is "STEM OPT", THE Timeline_Generator SHALL clearly indicate that the 36-month period consists of 12-month OPT plus 24-month STEM extension
3. WHEN calculating timelines, THE Timeline_Generator SHALL compute the grace period end date as 60 days after the OPT end date
4. WHEN calculating dates, THE Timeline_Generator SHALL account for calendar variations including leap years and month lengths
5. WHEN all dates are calculated, THE Timeline_Generator SHALL present them in a Timeline_Summary with clearly labeled sections

### Requirement 2: Input Validation

**User Story:** As a user, I want the system to validate my inputs, so that I receive accurate timeline calculations based on correct information.

#### Acceptance Criteria

1. WHEN a user submits inputs, THE Timeline_Generator SHALL validate that the visa type is either "F-1 OPT" or "STEM OPT"
2. WHEN a user submits inputs, THE Timeline_Generator SHALL validate that the OPT start date is a valid calendar date
3. WHEN a user submits inputs, THE Timeline_Generator SHALL validate that the current date is not before the OPT start date
4. IF any input is invalid, THEN THE Timeline_Generator SHALL return a descriptive error message and reject the calculation

### Requirement 3: Current Status Assessment

**User Story:** As an OPT holder, I want to see my current status in the timeline, so that I understand where I am in my authorization period.

#### Acceptance Criteria

1. WHEN the current date is between OPT start date and OPT end date, THE Timeline_Generator SHALL indicate status as "Active OPT"
2. WHEN the current date is between OPT end date and grace period end date, THE Timeline_Generator SHALL indicate status as "Grace Period"
3. WHEN the current date is after the grace period end date, THE Timeline_Generator SHALL indicate status as "Authorization Expired"
4. WHEN the current date is before OPT start date, THE Timeline_Generator SHALL indicate status as "Pre-OPT"
5. WHEN status is assessed, THE Timeline_Generator SHALL include the current status in the Timeline_Summary

### Requirement 4: Unemployment Limit Awareness

**User Story:** As an OPT holder, I want to see my unemployment day limit and current usage, so that I can avoid exceeding the limit and maintain my status.

#### Acceptance Criteria

1. WHEN a user is on F-1 OPT, THE Timeline_Generator SHALL display the unemployment day limit as 90 days
2. WHEN a user is on STEM OPT, THE Timeline_Generator SHALL display the unemployment day limit as 150 days total
3. WHERE a user provides current unemployment days used, THE Timeline_Generator SHALL calculate and display remaining unemployment days
4. WHEN unemployment days are displayed, THE Timeline_Generator SHALL include them in the Timeline_Summary
5. IF unemployment days used exceed 80% of the limit, THEN THE Timeline_Generator SHALL include a Risk_Indicator in the output

### Requirement 5: Structured Output Format

**User Story:** As a user, I want to receive timeline information in a clear, structured format, so that I can easily understand and use the information.

#### Acceptance Criteria

1. THE Timeline_Generator SHALL format output with the following sections: Timeline_Summary, Current_Status, Unemployment_Status, Risk_Indicators (if applicable), and Important_Notes
2. WHEN formatting output, THE Timeline_Generator SHALL use clear section labels and consistent date formatting (YYYY-MM-DD)
3. WHEN formatting output, THE Timeline_Generator SHALL present information in human-readable text suitable for web display
4. WHEN formatting output, THE Timeline_Generator SHALL not include legal advice or recommendations
5. THE Timeline_Generator SHALL include a disclaimer stating "This is educational information only and not legal advice"

### Requirement 6: Educational Disclaimers

**User Story:** As a system operator, I want all outputs to include appropriate disclaimers, so that users understand the educational nature of the tool and seek professional advice when needed.

#### Acceptance Criteria

1. THE Timeline_Generator SHALL include a disclaimer in every output stating the information is educational only
2. THE Timeline_Generator SHALL include a statement recommending users consult with their Designated School Official (DSO) or immigration attorney
3. THE Timeline_Generator SHALL not include language that could be construed as legal advice or recommendations
4. THE Timeline_Generator SHALL not guarantee accuracy of calculations or compliance outcomes
5. WHEN Risk_Indicators are present, THE Timeline_Generator SHALL include additional language encouraging professional consultation
