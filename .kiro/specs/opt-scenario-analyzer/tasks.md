# Implementation Plan: OPT Compliance Scenario Analyzer

## Overview

This implementation plan creates an MVP scenario analyzer that builds on the existing Timeline Generator. The implementation focuses on core functionality: generating relevant scenarios based on current status, classifying risk levels (Low/Medium/High), providing actionable recommendations, and presenting clear, structured output. The system integrates with Timeline Generator to leverage validated timeline data.

## Tasks

- [x] 1. Set up project structure and core types
  - Create TypeScript types for Scenario Analyzer (Scenario, RiskLevel, ScenarioAnalysisOutput, FormattedScenario, ScenarioAnalysisInput, ScenarioAnalysisResponse)
  - Import and reuse Timeline Generator types (Timeline, Status, UnemploymentAnalysis, TimelineInput)
  - Ensure types align with design document specifications
  - _Requirements: 1.1, 2.1, 4.1, 7.2_

- [ ] 2. Implement scenario generator
  - [x] 2.1 Create scenario generation function
    - Implement `generateScenarios(timeline: Timeline, status: Status, unemployment: UnemploymentAnalysis): Scenario[]`
    - Generate scenarios based on current status (Active OPT, Grace Period, Pre-OPT, Authorization Expired)
    - Ensure at least 2 scenarios are generated for any valid input
    - Limit to maximum 4 scenarios to avoid overwhelming users
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  
  - [ ] 2.2 Implement Active OPT scenario templates
    - Create baseline scenario (continued employment)
    - Create job loss scenario
    - Create approaching deadline scenario (if within 6 months)
    - Select scenarios based on unemployment level (low vs high)
    - _Requirements: 1.2, 1.3_
  
  - [ ] 2.3 Implement Grace Period scenario templates
    - Create find employment scenario
    - Create grace period expiration scenario
    - Create status change scenario
    - _Requirements: 1.4_
  
  - [ ] 2.4 Implement Pre-OPT and Authorization Expired scenario templates
    - Create Pre-OPT scenarios (starting OPT, employment planning)
    - Create Authorization Expired scenarios (status expired, departure planning)
    - _Requirements: 1.5_
  
  - [ ]* 2.5 Write unit tests for scenario generation
    - Test scenario generation for each status type
    - Test minimum 2 scenarios generated
    - Test scenario selection based on unemployment level
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 3. Checkpoint - Ensure scenario generation works
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implement risk classifier
  - [x] 4.1 Create risk classification function
    - Implement `classifyRisk(scenario: Scenario, timeline: Timeline, unemployment: UnemploymentAnalysis, currentDate: Date): RiskLevel`
    - Classify as High risk when: unemployment > 80%, grace period < 30 days, OPT expiration < 30 days
    - Classify as Medium risk when: unemployment 60-80%, grace period 30-60 days, OPT expiration < 90 days
    - Classify as Low risk when: unemployment < 60%, > 60 days until grace period end, > 90 days until OPT end
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [ ]* 4.2 Write unit tests for risk classification
    - Test High risk classification at boundary thresholds (80% unemployment, 30 days remaining)
    - Test Medium risk classification at boundary thresholds (60% unemployment, 90 days remaining)
    - Test Low risk classification for good standing
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 5. Implement action recommender
  - [x] 5.1 Create action recommendation function
    - Implement `recommendActions(scenario: Scenario, timeline: Timeline, unemployment: UnemploymentAnalysis): string[]`
    - Generate 2-4 recommended actions per scenario
    - Tailor actions to scenario type (job loss, high unemployment, grace period, approaching expiration, baseline)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_
  
  - [ ] 5.2 Implement action templates for each scenario type
    - Job loss actions: report to DSO, update SEVIS, document job search
    - High unemployment actions: intensify job search, consult DSO, explore alternatives
    - Grace period actions: urgent DSO consultation, status change options, departure planning
    - Approaching expiration actions: STEM extension check, status change prep, timeline planning
    - Baseline actions: maintain records, track unemployment, stay informed
    - _Requirements: 3.2, 3.3, 3.4, 3.5_
  
  - [ ]* 5.3 Write unit tests for action recommendations
    - Test minimum 2 actions per scenario
    - Test action categories match scenario type
    - Test action specificity and clarity
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 6. Checkpoint - Ensure risk classification and actions work
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement Timeline Generator integration
  - [x] 7.1 Create integration function
    - Implement `analyzeScenarios(input: ScenarioAnalysisInput): ScenarioAnalysisResponse`
    - Call Timeline Generator with input to get validated timeline data
    - Extract timeline, status, and unemployment data from Timeline Generator output
    - Handle Timeline Generator validation errors by propagating them
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_
  
  - [x] 7.2 Wire scenario generation pipeline
    - Call generateScenarios with Timeline Generator data
    - Call classifyRisk for each scenario
    - Call recommendActions for each scenario
    - Pass data through the complete pipeline
    - _Requirements: 4.1, 4.3, 4.4, 4.5_
  
  - [ ]* 7.3 Write integration tests
    - Test complete flow with valid F-1 OPT input
    - Test complete flow with valid STEM OPT input
    - Test error propagation from Timeline Generator
    - Test data usage from Timeline Generator
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 8. Implement output formatter
  - [x] 8.1 Create output formatting function
    - Implement `formatScenarioAnalysis(scenarios: Scenario[], timeline: Timeline, status: Status): ScenarioAnalysisOutput`
    - Sort scenarios by risk level (High → Medium → Low)
    - Format each scenario with title, risk level, description, timeline projection, recommended actions
    - Include current situation summary
    - Include educational disclaimers
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [ ] 8.2 Implement scenario formatting
    - Format scenario title and description
    - Format risk level with clear visual indicator
    - Format timeline projection with YYYY-MM-DD dates
    - Format recommended actions as bulleted list
    - Add visual separators between scenarios
    - _Requirements: 7.2, 7.3, 7.4, 7.5_
  
  - [ ] 8.3 Add disclaimers and educational content
    - Add disclaimer that scenarios are educational projections, not legal advice
    - Add recommendation to consult DSO for compliance questions
    - Add disclaimer about regulation changes and individual circumstances
    - Emphasize professional consultation for High risk scenarios
    - _Requirements: 7.2_
  
  - [ ]* 8.4 Write unit tests for output formatting
    - Test scenario ordering by risk level
    - Test scenario structure completeness
    - Test date format consistency (YYYY-MM-DD)
    - Test visual separation between scenarios
    - Test disclaimer presence
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 9. Checkpoint - Ensure output formatting works
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Create demonstration examples
  - [ ] 10.1 Create example usage file
    - Create example with Active OPT, low unemployment (baseline scenarios)
    - Create example with Active OPT, high unemployment (high risk scenarios)
    - Create example with Grace Period status (urgent scenarios)
    - Create example with Pre-OPT status (planning scenarios)
    - Create example with invalid input (error propagation)
    - Add comments explaining each example and expected output
    - _Requirements: All requirements (demonstration)_

- [ ] 11. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Focus on core functionality: scenario generation, risk classification, action recommendations, and clear output
- All integration with Timeline Generator reuses existing validation and calculation logic
- Output should be suitable for both console display and web UI integration
- The system is stateless - each analysis is independent
- Property-based testing is deferred to future iterations
- Advanced features (weekend handling, scenario filtering, time projections) are deferred to future iterations
