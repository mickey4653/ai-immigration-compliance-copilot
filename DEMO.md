# Web UI Demo Guide

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Build and serve the web UI:
```bash
npm run build:web
npm run serve
```

3. Open your browser to `http://localhost:3000`

## Running Command-Line Demos

### Timeline Generator Demo
```bash
npm run demo
```
Shows 5 examples of the Timeline Generator with different scenarios.

### Scenario Analyzer Demo
```bash
npm run demo:scenarios
```
Shows 5 examples of the OPT Compliance Scenario Analyzer with risk forecasting and recommended actions.

### Test Scenario Fixes
```bash
npx ts-node src/test-scenario.ts
```
Runs validation tests for grace period calculations and Pre-OPT handling.

## Features

### 1. Timeline Generator
Calculates OPT timelines with key dates, current status, and unemployment tracking.

**Key Features:**
- Calculates OPT end date (12 months for F-1, 36 months for STEM)
- Computes 60-day grace period
- Tracks unemployment days (90-day limit for F-1, 150-day limit for STEM)
- Risk indicators at 80% unemployment threshold
- Educational disclaimers and DSO consultation reminders

### 2. OPT Compliance Scenario Analyzer (NEW)
Analyzes current status and generates scenario-based guidance with risk forecasting.

**Key Features:**
- Generates 2-4 relevant scenarios based on current status
- Risk classification (Low/Medium/High) for each scenario
- 2-4 recommended actions per scenario
- Timeline projections for scenarios
- Handles Pre-OPT, Active OPT, Grace Period, and Expired statuses
- Educational focus with comprehensive disclaimers

## Demo Scenarios

The web UI includes 5 pre-configured demo scenarios accessible via quick buttons:

### 1. Active F-1 OPT (Low Unemployment)
- Shows a student currently on F-1 OPT with 30 days of unemployment used
- Status: Active OPT
- No risk indicators
- **Scenario Analysis**: Baseline scenario with job loss planning

### 2. STEM OPT (High Risk)
- Shows a STEM OPT student with 125 days of unemployment (83% of limit)
- Status: Active OPT
- Risk indicator: Approaching unemployment limit
- **Scenario Analysis**: High-risk unemployment scenarios with urgent actions

### 3. Grace Period
- Shows a student in the 60-day grace period after OPT ends
- Status: Grace Period
- Risk indicator: Must depart, change status, or transfer
- **Scenario Analysis**: Finding employment, grace period expiration, status change options

### 4. Pre-OPT Status
- Shows a student whose OPT hasn't started yet
- Status: Pre-OPT
- No risk indicators
- **Scenario Analysis**: Starting OPT planning, employment preparation strategies

### 5. Invalid Input
- Demonstrates validation error handling
- Shows multiple validation errors
- Error messages clearly identify problematic fields

## Scenario Analyzer Output Structure

Each scenario includes:
- **Title**: Clear description of the scenario
- **Risk Level**: Visual indicator (🚨 High, ⚠️ Medium, ✅ Low)
- **Description**: Detailed explanation of the scenario
- **Timeline Projection**: Future dates and deadlines (when applicable)
- **Recommended Actions**: 2-4 specific steps to take

### Example Scenarios by Status

**Active OPT (Low Unemployment):**
- Continued Employment (Baseline) - Low Risk
- Job Loss Scenario - Medium Risk
- Approaching OPT Expiration - Low/Medium Risk (if within 6 months)

**Active OPT (High Unemployment >60%):**
- High Unemployment Risk - High Risk
- Finding Employment - Urgent - Medium Risk
- Job Loss Scenario - High Risk

**Grace Period:**
- Finding Employment Before Grace Period Ends - High/Medium Risk
- Grace Period Expiration - High Risk
- Status Change Options - Medium Risk

**Pre-OPT:**
- Starting OPT on Schedule - Low Risk
- Initial Employment Planning - Low Risk

**Authorization Expired:**
- Authorization Expired - High Risk
- Departure Planning - High Risk

## Features to Highlight in Screenshots/Videos

### Visual Design
- Clean, modern gradient header
- Card-based layout for easy reading
- Color-coded sections (risk indicators in red)
- Risk level badges with emojis (🚨⚠️✅)
- Mobile-responsive design

### User Experience
- One-click demo scenarios for quick testing
- Clear form validation with helpful error messages
- Smooth scrolling to results
- Auto-populated current date
- Tabbed interface for Timeline vs Scenario Analysis

### Educational Value
- Comprehensive timeline information
- Clear status indicators
- Unemployment tracking with percentage
- Risk warnings at 80% threshold
- **NEW**: Scenario-based guidance with risk forecasting
- **NEW**: Recommended actions for each scenario
- **NEW**: Timeline projections for planning
- Educational disclaimers and consultation reminders

## Screenshot Recommendations

1. **Hero Shot**: Full page view with Active F-1 OPT scenario showing both timeline and scenario analysis
2. **Risk Indicator**: STEM OPT scenario showing red warning card and high-risk scenarios
3. **Scenario Analysis**: Grace Period with 3 scenarios (finding employment, expiration, status change)
4. **Pre-OPT Planning**: Pre-OPT status with friendly planning scenarios
5. **Mobile View**: Responsive design on phone screen
6. **Demo Buttons**: Highlight the quick scenario buttons
7. **Validation**: Show error handling with invalid input scenario

## Video Demo Script

1. Start on empty form
2. Click "Active F-1 OPT" demo button
3. Show auto-filled form
4. Scroll through timeline results highlighting each section
5. **NEW**: Switch to Scenario Analysis tab
6. **NEW**: Show baseline scenarios with recommended actions
7. Click "STEM OPT (Risk)" button
8. Point out red risk indicator card in timeline
9. **NEW**: Show high-risk scenarios with urgent actions
10. Click "Grace Period" button
11. **NEW**: Highlight 3 scenarios with different risk levels
12. Click "Pre-OPT" button
13. **NEW**: Show friendly planning scenarios
14. Click "Invalid Input" button
15. Show validation error handling
16. Manually fill form with custom data
17. Submit and show personalized results

## Technical Notes

- Pure client-side application (no backend needed)
- TypeScript for type safety
- Bundled with esbuild for fast builds
- Uses `generateTimeline` function from core library
- **NEW**: Uses `analyzeScenarios` function for scenario analysis
- All calculations happen in the browser
- Stateless design - each analysis is independent

## Integration Notes

### Using Timeline Generator
```typescript
import { generateTimeline } from './index';

const result = generateTimeline({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
});

if (result.success) {
  console.log(result.output);
} else {
  console.log(result.errors);
}
```

### Using Scenario Analyzer
```typescript
import { analyzeScenarios } from './scenario-analyzer';

const result = analyzeScenarios({
  visaType: "F-1 OPT",
  optStartDate: "2024-06-01",
  currentDate: "2024-12-15",
  unemploymentDaysUsed: 30
});

if (result.success) {
  console.log(result.timelineOutput);
  console.log(result.scenarioAnalysis);
} else {
  console.log(result.errors);
}
```

## Known Fixes

### Grace Period Date Calculation
- Fixed negative days calculation in grace period scenarios
- Now correctly uses currentDate from input instead of system date

### Pre-OPT Handling
- Pre-OPT scenarios now work without validation errors
- Friendly planning scenarios generated for dates before OPT start
- Includes helpful tips for Pre-OPT students

### Risk Classification
- Accurate risk levels based on unemployment percentage and days remaining
- High risk: >80% unemployment, <30 days remaining
- Medium risk: 60-80% unemployment, 30-90 days remaining
- Low risk: <60% unemployment, >90 days remaining

