# Implementation Plan: Timeline Generator

## Overview

This implementation plan creates a minimal, demonstration-focused timeline generator for F-1 OPT and STEM OPT compliance. The implementation prioritizes clarity and educational output, using TypeScript for type safety and maintainability. The system will be stateless, with pure functions for easy testing and integration.

## Tasks

- [ ] 1. Set up project structure and core types
  - Create TypeScript project with basic configuration
  - Define all core types and interfaces from design (TimelineInput, ValidatedInput, Timeline, Status, UnemploymentAnalysis, FormattedOutput, ValidationError)
  - Set up testing framework (Jest or Vitest with fast-check for property-based testing)
  - _Requirements: All requirements (foundational)_

- [ ] 2. Implement date utility functions
  - [ ] 2.1 Create date parsing and formatting utilities
    - Implement `parseDate(dateString: string): Date | null` for YYYY-MM-DD format
    - Implement `formatDate(date: Date): string` to output YYYY-MM-DD
    - Implement `isValidDate(dateString: string): boolean`
    - _Requirements: 2.2, 5.2_
  
  - [ ]* 2.2 Write property test for date round-trip
    - **Property: Date Format Consistency (Property 12)**
    - **Validates: Requirements 5.2**
  
  - [ ] 2.3 Create date arithmetic functions
    - Implement `addMonths(date: Date, months: number): Date` with month-end handling
    - Implement `addDays(date: Date, days: number): Date`
    - Implement `compareDates(date1: Date, date2: Date): number`
    - Handle leap years and month-end edge cases
    - _Requirements: 1.1, 1.3, 1.4_
  
  - [ ]* 2.4 Write unit tests for date edge cases
    - Test Jan 31 + 1 month = Feb 28/29
    - Test leap year detection (2024, 2023, 2100, 2000)
    - Test year boundary crossing
    - _Requirements: 1.4_

- [ ] 3. Implement input validation
  - [ ] 3.1 Create input validator function
    - Implement `validateInput(input: TimelineInput): Result<ValidatedInput, ValidationError[]>`
    - Validate visa type is "F-1 OPT" or "STEM OPT"
    - Validate date strings are valid YYYY-MM-DD format
    - Validate current date is not before OPT start date
    - Validate unemployment days is non-negative integer
    - Collect all validation errors before returning
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 3.2 Write property test for visa type validation
    - **Property 5: Visa Type Validation**
    - **Validates: Requirements 2.1**
  
  - [ ]* 3.3 Write property test for date validation
    - **Property 6: Date String Validation**
    - **Validates: Requirements 2.2**
  
  - [ ]* 3.4 Write property test for date ordering
    - **Property 7: Date Ordering Validation**
    - **Validates: Requirements 2.3**
  
  - [ ]* 3.5 Write property test for error messages
    - **Property 8: Error Messages on Invalid Input**
    - **Validates: Requirements 2.4**

- [ ] 4. Checkpoint - Ensure validation tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement timeline calculator
  - [ ] 5.1 Create timeline calculation function
    - Implement `calculateTimeline(input: ValidatedInput): Timeline`
    - Calculate OPT end date (12 months for F-1, 36 months for STEM)
    - Calculate grace period end date (60 days after OPT end)
    - Set breakdown text for STEM OPT ("12-month OPT + 24-month STEM extension")
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [ ]* 5.2 Write property test for timeline duration
    - **Property 1: Timeline Duration Calculation**
    - **Validates: Requirements 1.1**
  
  - [ ]* 5.3 Write property test for STEM breakdown
    - **Property 2: STEM OPT Breakdown Text**
    - **Validates: Requirements 1.2**
  
  - [ ]* 5.4 Write property test for grace period
    - **Property 3: Grace Period Calculation**
    - **Validates: Requirements 1.3**

- [ ] 6. Implement status assessor
  - [ ] 6.1 Create status assessment function
    - Implement `assessStatus(timeline: Timeline, currentDate: Date): Status`
    - Determine status based on date ranges (Pre-OPT, Active OPT, Grace Period, Authorization Expired)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  
  - [ ]* 6.2 Write property test for status determination
    - **Property 9: Status Determination**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
  
  - [ ]* 6.3 Write unit tests for status boundaries
    - Test status on exact boundary dates (start date, end date, grace period end)
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ] 7. Implement unemployment analyzer
  - [ ] 7.1 Create unemployment analysis function
    - Implement `analyzeUnemployment(visaType: string, unemploymentDaysUsed: number): UnemploymentAnalysis`
    - Set limits (90 for F-1 OPT, 150 for STEM OPT)
    - Calculate remaining days
    - Determine risk status (80% threshold)
    - _Requirements: 4.1, 4.2, 4.3, 4.5_
  
  - [ ]* 7.2 Write property test for unemployment calculation
    - **Property 10: Unemployment Remaining Calculation**
    - **Validates: Requirements 4.3**
  
  - [ ]* 7.3 Write property test for risk threshold
    - **Property 11: Risk Indicator Threshold**
    - **Validates: Requirements 4.5**

- [ ] 8. Checkpoint - Ensure calculation tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement output formatter
  - [ ] 9.1 Create output formatting function
    - Implement `formatOutput(timeline: Timeline, status: Status, unemployment: UnemploymentAnalysis): FormattedOutput`
    - Format Timeline Summary section with all dates
    - Format Current Status section
    - Format Unemployment Status section
    - Format Risk Indicators section (when applicable)
    - Format Important Notes section with disclaimers
    - Include educational disclaimer
    - Include DSO/attorney consultation recommendation
    - _Requirements: 5.1, 5.2, 5.5, 6.1, 6.2, 6.5_
  
  - [ ]* 9.2 Write property test for output structure
    - **Property 4: Output Structure Completeness**
    - **Validates: Requirements 1.5, 3.5, 4.4, 5.1**
  
  - [ ]* 9.3 Write property test for disclaimer presence
    - **Property 13: Educational Disclaimer Presence**
    - **Validates: Requirements 5.5, 6.1**
  
  - [ ]* 9.4 Write property test for consultation recommendation
    - **Property 14: Consultation Recommendation**
    - **Validates: Requirements 6.2, 6.5**

- [ ] 10. Create main timeline generator function
  - [ ] 10.1 Wire all components together
    - Create main `generateTimeline(input: TimelineInput): FormattedOutput | ErrorResponse` function
    - Chain validation → calculation → status assessment → unemployment analysis → formatting
    - Handle validation errors and return error responses
    - _Requirements: All requirements_
  
  - [ ]* 10.2 Write integration tests
    - Test complete flow with valid F-1 OPT input
    - Test complete flow with valid STEM OPT input
    - Test complete flow with invalid inputs
    - Test flow with high unemployment days (risk indicator)
    - _Requirements: All requirements_

- [ ] 11. Create demonstration examples
  - [ ] 11.1 Create example usage file
    - Create examples showing F-1 OPT timeline generation
    - Create examples showing STEM OPT timeline generation
    - Create examples showing validation errors
    - Create examples showing risk indicators
    - Add comments explaining each example
    - _Requirements: All requirements (demonstration)_

- [ ] 12. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each property test should run minimum 100 iterations
- Focus on clarity and educational value in output formatting
- All dates use YYYY-MM-DD format consistently
- The system is stateless - each calculation is independent
- Property tests use fast-check library for TypeScript
- Unit tests use Jest or Vitest
