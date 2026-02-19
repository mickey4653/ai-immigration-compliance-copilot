# Implementation Plan: Scenario Simulator

## Overview

This implementation plan creates an interactive Scenario Simulator for F-1 OPT and STEM OPT students. The MVP focuses on core interactive functionality: parameter adjustment, real-time timeline updates, baseline management, risk indicators, and recommended actions display. The implementation builds on existing Timeline Generator and Scenario Analyzer components.

## Tasks

- [x] 1. Set up core types and state management
  - Create TypeScript types for SimulationState, SimulationResult, and ParameterValidation
  - Implement state initialization and update functions
  - Implement baseline save and reset functionality
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ]* 1.1 Write property test for baseline management
  - **Property 10: Reset Restores Baseline**
  - **Validates: Requirements 4.5**

- [ ] 2. Implement parameter validation
  - [x] 2.1 Create parameter validator function
    - Validate visa type, dates, unemployment days
    - Handle edge cases: negative unemployment, invalid dates, date ordering
    - Return structured validation errors
    - _Requirements: 2.1, 2.2, 2.4, 2.5_
  
  - [ ]* 2.2 Write property test for parameter validation
    - **Property 5: Parameter Validation Occurs**
    - **Validates: Requirements 2.1**
  
  - [ ]* 2.3 Write unit tests for validation edge cases
    - Test negative unemployment days (should reject)
    - Test unemployment exceeding limit (should accept with warning)
    - Test job loss date before OPT start (should reject)
    - Test invalid date formats
    - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [ ] 3. Implement job loss calculator
  - [x] 3.1 Create function to calculate unemployment from job loss date
    - Calculate days between job loss date and current date
    - Add to baseline unemployment
    - Handle edge cases: job loss date after current date, before OPT start
    - _Requirements: 1.3, 6.2_
  
  - [ ]* 3.2 Write property test for job loss calculation
    - **Property 2: Job Loss Date Updates Unemployment**
    - **Validates: Requirements 1.3, 6.2**

- [ ] 4. Implement calculation engine
  - [x] 4.1 Create calculation coordinator function
    - Convert SimulationState to TimelineInput
    - Call Timeline Generator
    - Call Scenario Analyzer
    - Extract primary scenario and risk level
    - Return SimulationResult
    - _Requirements: 3.1, 5.1, 7.1, 10.1, 10.2_
  
  - [ ]* 4.2 Write property test for Timeline Generator integration
    - **Property 6: Timeline Generator Integration**
    - **Validates: Requirements 3.1, 10.1**
  
  - [ ]* 4.3 Write property test for Scenario Analyzer integration
    - **Property 11: Scenario Analyzer Integration for Actions**
    - **Validates: Requirements 5.1, 10.2**
  
  - [ ] 4.2 Implement debouncing logic
    - Debounce calculation calls by 300ms
    - Cancel pending calculations on new parameter changes
    - Ensure final state reflects most recent values
    - _Requirements: 9.4, 9.5_
  
  - [ ]* 4.5 Write property test for debouncing
    - **Property 20: Debouncing Prevents Excessive Computation**
    - **Validates: Requirements 9.4, 9.5**

- [ ] 5. Checkpoint - Ensure core logic tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement UI components
  - [x] 6.1 Create parameter control components
    - Visa type selector (dropdown)
    - Date inputs (OPT start, current date, job loss date)
    - Number input (unemployment days)
    - Add help text/tooltips for each parameter
    - _Requirements: 1.1, 6.1, 6.5, 8.1_
  
  - [ ]* 6.2 Write unit test for parameter controls presence
    - Test that all required controls are rendered
    - Test that help text is displayed
    - _Requirements: 1.1, 6.1, 6.5_
  
  - [ ] 6.3 Create timeline display component
    - Display OPT start date, end date, grace period end date
    - Display current status (Pre-OPT, Active OPT, Grace Period, Expired)
    - Display unemployment status (used, remaining, percentage)
    - _Requirements: 3.2_
  
  - [ ] 6.4 Create risk indicator component
    - Display risk level with color coding (green/yellow/red)
    - Show risk level text (Low/Medium/High)
    - _Requirements: 7.2, 7.3, 7.4_
  
  - [ ]* 6.5 Write unit tests for risk indicator colors
    - Test High risk shows red/warning styling
    - Test Medium risk shows yellow/caution styling
    - Test Low risk shows green/safe styling
    - _Requirements: 7.2, 7.3, 7.4_
  
  - [ ] 6.6 Create recommended actions component
    - Display actions as bulleted list
    - Emphasize urgent actions for High risk scenarios
    - _Requirements: 5.2, 5.3_
  
  - [ ] 6.7 Create disclaimers component
    - Display educational disclaimer
    - Display DSO consultation recommendation
    - _Requirements: 5.5, 8.3, 8.4_
  
  - [ ]* 6.8 Write property test for disclaimers presence
    - **Property 13: Educational Disclaimers Present**
    - **Validates: Requirements 5.5, 8.3, 8.4**

- [ ] 7. Implement main simulator component
  - [ ] 7.1 Create main Scenario Simulator component
    - Initialize state with baseline prompt
    - Handle parameter changes
    - Trigger recalculation on parameter changes
    - Display validation errors inline
    - Display loading indicator for slow calculations
    - _Requirements: 1.2, 3.5, 4.1_
  
  - [ ]* 7.2 Write property test for parameter updates
    - **Property 1: Parameter Adjustment Triggers Recalculation**
    - **Validates: Requirements 1.2**
  
  - [ ]* 7.3 Write property test for UI updates
    - **Property 7: UI Updates After Recalculation**
    - **Validates: Requirements 3.2**
  
  - [ ] 7.4 Implement baseline management UI
    - Baseline entry form on first load
    - Reset to baseline button
    - Validate baseline using Timeline Generator
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [ ]* 7.5 Write property test for baseline validation
    - **Property 8: Baseline Validation**
    - **Validates: Requirements 4.2**

- [ ] 8. Implement parameter interdependencies
  - [ ] 8.1 Wire up job loss date to unemployment calculation
    - When job loss date changes, recalculate unemployment
    - Update unemployment days display
    - _Requirements: 6.2, 6.4_
  
  - [ ]* 8.2 Write property test for interdependent parameters
    - **Property 14: Interdependent Parameters Update**
    - **Validates: Requirements 6.4**
  
  - [ ] 8.3 Wire up OPT start date to dependent dates
    - When OPT start changes, recalculate end date and grace period
    - _Requirements: 1.5_
  
  - [ ]* 8.4 Write property test for OPT start date updates
    - **Property 4: OPT Start Date Updates Dependent Dates**
    - **Validates: Requirements 1.5**
  
  - [ ] 8.5 Wire up current date to status updates
    - When current date changes, recalculate status
    - _Requirements: 6.3_
  
  - [ ]* 8.6 Write property test for current date updates
    - **Property 15: Current Date Adjustment Updates Status**
    - **Validates: Requirements 6.3**

- [ ] 9. Checkpoint - Ensure integration tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement error handling and edge cases
  - [ ] 10.1 Handle Timeline Generator validation errors
    - Display errors from Timeline Generator
    - Show errors inline next to relevant fields
    - _Requirements: 10.3_
  
  - [ ]* 10.2 Write property test for error propagation
    - **Property 21: Validation Errors Displayed**
    - **Validates: Requirements 10.3**
  
  - [ ] 10.3 Handle non-compliance scenarios
    - Display explanation when unemployment exceeds limit
    - Show educational context for compliance issues
    - _Requirements: 8.2, 8.5_
  
  - [ ]* 10.4 Write property test for non-compliance explanation
    - **Property 17: Non-Compliance Explanation**
    - **Validates: Requirements 8.2**
  
  - [ ]* 10.5 Write property test for compliance context
    - **Property 18: Compliance Context Display**
    - **Validates: Requirements 8.5**

- [ ] 11. Implement performance optimizations
  - [ ] 11.1 Add performance monitoring
    - Measure recalculation start time
    - Measure recalculation completion time
    - Show loading indicator if > 100ms
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [ ]* 11.2 Write property test for recalculation timing
    - **Property 19: Recalculation Starts Promptly**
    - **Validates: Requirements 9.1**
  
  - [ ]* 11.3 Write unit test for loading indicator
    - Test loading indicator appears for slow calculations
    - Test no loading indicator for fast calculations
    - _Requirements: 9.2, 9.3_

- [ ] 12. Implement consistency checks
  - [ ] 12.1 Ensure consistent date formatting
    - Use YYYY-MM-DD format throughout
    - Match Timeline Generator format
    - _Requirements: 10.5_
  
  - [ ]* 12.2 Write property test for formatting consistency
    - **Property 22: Consistent Formatting**
    - **Validates: Requirements 10.5**
  
  - [ ] 12.3 Ensure consistent terminology
    - Match Timeline Generator and Scenario Analyzer terminology
    - Use consistent labels and descriptions
    - _Requirements: 10.5_

- [ ] 13. Create HTML page and wire everything together
  - [ ] 13.1 Create simulator HTML page
    - Add container for simulator component
    - Include necessary CSS for styling
    - Add script tag for bundled JavaScript
    - _Requirements: All_
  
  - [ ] 13.2 Wire up all components
    - Mount main simulator component
    - Connect parameter controls to state
    - Connect calculation engine to UI updates
    - Test end-to-end flow
    - _Requirements: All_
  
  - [ ]* 13.3 Write integration tests
    - Test complete user workflow: baseline → adjust → reset
    - Test job loss simulation workflow
    - Test validation error workflow
    - _Requirements: All_

- [ ] 14. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties
- Unit tests validate specific examples and edge cases
- The implementation builds on existing Timeline Generator and Scenario Analyzer components
- Focus on simplicity and clarity for MVP - advanced features deferred to future iterations
