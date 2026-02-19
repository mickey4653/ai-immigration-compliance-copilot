# Scenario Simulator - Browser Testing Guide

## Setup

1. **Start the simulator:**
   ```bash
   npm run build:simulator
   npm run serve
   ```

2. **Open in browser:**
   ```
   http://localhost:3000/simulator.html
   ```

---

## Test Scenario 1: New Graduate (Low Risk)

**Story:** You're a recent graduate who just started OPT and found a job immediately.

### Steps:

1. **Enter Baseline Information:**
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2024-12-15` (today)
   - Unemployment Days Used: `10`
   - Click **"Start Simulation"**

2. **Expected Results:**
   - **Risk Level:** Green badge showing "Low Risk"
   - **Primary Scenario:** "Continued Employment (Baseline)"
   - **Timeline Summary:** 
     - OPT End Date: 2025-06-01
     - Grace Period End: 2025-07-31
   - **Unemployment Status:** 10/90 days used (11.1%)
   - **Recommended Actions:** Continue job search, document employment, monitor unemployment days

3. **Test Parameter Adjustment:**
   - Change unemployment days to `75`
   - **Wait 300ms** (debounce)
   - **Expected:** Risk changes to Yellow "Medium Risk" or Red "High Risk"
   - **Expected:** Recommended actions become more urgent

4. **Test Reset:**
   - Click **"Reset to Baseline"**
   - **Expected:** All values return to original (unemployment = 10, Low risk)

---

## Test Scenario 2: Job Loss Simulation (Medium/High Risk)

**Story:** You've been employed for 6 months but want to see what happens if you lose your job.

### Steps:

1. **Use Previous Baseline** (or enter new):
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2024-12-15`
   - Unemployment Days Used: `30`

2. **Simulate Job Loss:**
   - In the simulator interface, find **"Job Loss Date (Optional)"**
   - Enter: `2024-11-01` (lost job on November 1st)
   - **Wait 300ms**

3. **Expected Results:**
   - **Unemployment Days:** Should automatically calculate days from Nov 1 to Dec 15 (44 days)
   - **Total Unemployment:** 30 (baseline) + 44 (since job loss) = 74 days
   - **Risk Level:** Red "High Risk" (74/90 = 82%, exceeds 80% threshold)
   - **Primary Scenario:** "High Unemployment Risk"
   - **Recommended Actions:** 
     - Report job loss to DSO within 10 days
     - Intensify job search
     - Document job search efforts
     - Consult DSO immediately

4. **Test Different Job Loss Dates:**
   - Change job loss date to `2024-12-01` (more recent)
   - **Expected:** Lower unemployment days (30 + 14 = 44 days, 48.9%)
   - **Expected:** Risk drops to Yellow "Medium Risk"

5. **Clear Job Loss:**
   - Clear the job loss date field (delete the date)
   - **Expected:** Returns to baseline unemployment (30 days, Low risk)

---

## Test Scenario 3: Approaching Deadline (High Risk)

**Story:** You're near the end of your OPT period with high unemployment.

### Steps:

1. **Enter Critical Situation:**
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2025-05-15` (2 weeks before OPT ends)
   - Unemployment Days Used: `85`

2. **Expected Results:**
   - **Risk Level:** Red "High Risk"
   - **Primary Scenario:** "High Unemployment Risk" or "Approaching OPT Expiration"
   - **Timeline Summary:** OPT ends in ~17 days
   - **Unemployment Status:** 85/90 days (94.4%)
   - **Recommended Actions:**
     - URGENT: Check STEM extension eligibility
     - Consult DSO immediately
     - Explore alternative status (H-1B, etc.)
     - Plan departure if no extension

3. **Test Time Progression:**
   - Change current date to `2025-06-05` (after OPT ends, in grace period)
   - **Expected:** Status changes to "Grace Period"
   - **Expected:** Different scenarios about grace period expiration

---

## Test Scenario 4: STEM OPT Extension (Low Risk)

**Story:** You're on STEM OPT extension with plenty of time remaining.

### Steps:

1. **Enter STEM Baseline:**
   - Visa Type: `STEM OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2024-12-15`
   - Unemployment Days Used: `50`

2. **Expected Results:**
   - **Risk Level:** Green "Low Risk"
   - **Primary Scenario:** "Continued Employment (Baseline)"
   - **Timeline Summary:** 
     - OPT End Date: 2027-06-01 (36 months)
     - Breakdown: "12-month OPT + 24-month STEM extension"
   - **Unemployment Status:** 50/150 days (33.3%)

3. **Test Higher Unemployment:**
   - Change unemployment to `120` days
   - **Expected:** Risk changes to Yellow "Medium Risk" (120/150 = 80%)
   - Change to `130` days
   - **Expected:** Risk changes to Red "High Risk" (130/150 = 86.7%)

---

## Test Scenario 5: Pre-OPT Planning (Low Risk)

**Story:** You're a student planning ahead before OPT starts.

### Steps:

1. **Enter Future OPT:**
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2025-06-01` (future date)
   - Current Date: `2024-12-15` (today, before OPT starts)
   - Unemployment Days Used: `0`

2. **Expected Results:**
   - **Risk Level:** Green "Low Risk"
   - **Primary Scenario:** "Starting OPT on Schedule"
   - **Status:** "Pre-OPT"
   - **Timeline Summary:** Shows future OPT dates
   - **Recommended Actions:**
     - Prepare for job search
     - Research employers
     - Understand OPT requirements
     - Cannot work until OPT start date

---

## Test Scenario 6: Non-Compliance Exploration

**Story:** You want to understand what happens if you exceed unemployment limits.

### Steps:

1. **Enter Baseline:**
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2024-12-15`
   - Unemployment Days Used: `30`

2. **Exceed Limit:**
   - Change unemployment days to `100` (exceeds 90-day limit)
   - **Expected Warning:** Yellow box appears below unemployment field:
     ```
     ⚠️ Unemployment days exceed the 90-day limit. 
     This represents a non-compliance scenario.
     ```
   - **Expected:** Calculation still proceeds (allows exploration)
   - **Risk Level:** Red "High Risk"
   - **Recommended Actions:**
     - URGENT: Consult DSO immediately
     - Your status may be in jeopardy
     - Explore status reinstatement options

3. **Test Negative Values:**
   - Change unemployment to `-5`
   - **Expected Error:** Red error box appears:
     ```
     ❌ unemploymentDaysUsed: Unemployment days cannot be negative
     ```
   - **Expected:** Calculation blocked until fixed

---

## Test Scenario 7: Visa Type Switching

**Story:** You want to compare F-1 OPT vs STEM OPT limits.

### Steps:

1. **Start with F-1 OPT:**
   - Visa Type: `F-1 OPT`
   - OPT Start Date: `2024-06-01`
   - Current Date: `2024-12-15`
   - Unemployment Days Used: `80`
   - **Expected:** 80/90 days (88.9%), High Risk

2. **Switch to STEM OPT:**
   - Change visa type to `STEM OPT`
   - **Wait 300ms**
   - **Expected:** 
     - Unemployment: 80/150 days (53.3%)
     - Risk drops to Green "Low Risk"
     - OPT end date extends to 2027-06-01 (36 months)
     - Timeline shows STEM breakdown

3. **Switch Back:**
   - Change back to `F-1 OPT`
   - **Expected:** Returns to High Risk, 12-month duration

---

## Test Scenario 8: Rapid Parameter Changes (Debouncing)

**Story:** Test that debouncing prevents excessive calculations.

### Steps:

1. **Enter Baseline:**
   - Any valid baseline

2. **Rapidly Change Unemployment:**
   - Type quickly: `10` → `20` → `30` → `40` → `50`
   - **Expected:** Only the final value (50) triggers calculation
   - **Expected:** No flickering or multiple updates
   - **Expected:** Smooth transition to final result

3. **Verify Final State:**
   - **Expected:** Unemployment shows 50 days
   - **Expected:** Risk level reflects 50 days
   - **Expected:** No stale values from intermediate changes

---

## Test Scenario 9: Invalid Date Formats

**Story:** Test validation of date inputs.

### Steps:

1. **Enter Baseline:**
   - Any valid baseline

2. **Test Invalid OPT Start Date:**
   - Change OPT start to `2024-13-01` (invalid month)
   - **Expected Error:** 
     ```
     ❌ optStartDate: OPT start date must be in YYYY-MM-DD format
     ```

3. **Test Job Loss Before OPT Start:**
   - OPT Start: `2024-06-01`
   - Job Loss Date: `2024-05-01` (before OPT start)
   - **Expected Error:** Red box below job loss field:
     ```
     ❌ Job loss date cannot be before OPT start date
     ```

4. **Test Job Loss After Current Date:**
   - Current Date: `2024-12-15`
   - Job Loss Date: `2024-12-20` (future)
   - **Expected Error:**
     ```
     ❌ Job loss date cannot be after current date
     ```

---

## Visual Checks

### Risk Indicator Colors
- **Low Risk:** Green background, green badge
- **Medium Risk:** Yellow background, yellow badge
- **High Risk:** Red background, red badge

### Layout
- **Baseline Form:** Centered, clear labels, help text visible
- **Simulator Interface:** 
  - Parameter controls at top with reset button
  - Results in 2-column grid (3 rows)
  - Disclaimers at bottom, always visible
  - Responsive on mobile (stacks to 1 column)

### Disclaimers (Always Visible)
- 📚 Educational information only
- 👤 Consult professionals
- 🔄 Simulation only

---

## Performance Checks

1. **Debouncing:** Changes should wait 300ms before recalculating
2. **Calculation Speed:** Results should appear within 500ms
3. **No Flickering:** Smooth transitions between risk levels
4. **No Stale Data:** Final displayed values match most recent inputs

---

## Browser Compatibility

Test in:
- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (responsive design)

---

## Common Issues to Check

1. **Dates not updating:** Make sure to rebuild (`npm run build:simulator`)
2. **No results showing:** Check browser console for errors
3. **Debouncing not working:** Wait full 300ms between changes
4. **Reset not working:** Check that baseline was saved on initial form submission

---

## Success Criteria

✅ All scenarios show correct risk levels  
✅ Parameter changes trigger recalculation  
✅ Validation errors appear for invalid inputs  
✅ Warnings appear for non-compliance scenarios  
✅ Reset button restores baseline values  
✅ Job loss date calculates unemployment correctly  
✅ Disclaimers always visible  
✅ Responsive design works on mobile  
✅ No console errors  
✅ Smooth, professional user experience  

---

## Quick Test Checklist

- [ ] Enter baseline and see Low risk
- [ ] Increase unemployment to 80+ days → High risk
- [ ] Add job loss date → unemployment increases
- [ ] Reset to baseline → returns to original
- [ ] Switch F-1 ↔ STEM → limits change
- [ ] Enter negative unemployment → error
- [ ] Enter unemployment > limit → warning
- [ ] Enter future OPT start → Pre-OPT status
- [ ] Rapidly change values → debouncing works
- [ ] Check mobile view → responsive layout

**All checks passing = Simulator working perfectly!** ✅
