# AI Chat Assistant Testing Guide

## Quick Test Checklist

### 1. Page Load Test
- [ ] Visit `https://YOUR-BUCKET.s3.amazonaws.com/ai-chat.html`
- [ ] Page loads without errors
- [ ] Welcome message appears automatically
- [ ] Example question buttons are visible
- [ ] Input box is focused and ready

### 2. Example Questions Test
Click each example button and verify AI responds:

**Test 1: Job Loss Question**
- Click: "What happens if I lose my job?"
- Expected: AI explains 60-day unemployment limit, reporting requirements, DSO consultation
- Check: Disclaimer appears at bottom

**Test 2: Unemployment Days**
- Click: "How many unemployment days do I have?"
- Expected: AI explains 90 days for F-1 OPT, 150 for STEM OPT
- Check: Educational tone, no legal advice

**Test 3: Part-Time Work**
- Click: "Can I work part-time on OPT?"
- Expected: AI explains 20+ hours/week requirement
- Check: Mentions DSO consultation

**Test 4: STEM Extension**
- Click: "What is STEM OPT extension?"
- Expected: AI explains 24-month extension, eligibility, E-Verify
- Check: Clear, educational explanation

### 3. Custom Questions Test

**General OPT Questions:**
```
Type: "What is the grace period?"
Expected: Explains 60-day grace period after OPT ends

Type: "Can I travel during OPT?"
Expected: Explains travel requirements, valid visa, EAD card

Type: "What documents do I need for OPT?"
Expected: Lists EAD card, I-20, passport, visa
```

**What-If Scenarios:**
```
Type: "What if I want to change jobs?"
Expected: Explains reporting requirements, 10-day rule

Type: "What if my EAD card is delayed?"
Expected: Explains cap-gap extension, automatic extension

Type: "What if I get laid off?"
Expected: Explains unemployment limits, DSO reporting
```

**Edge Cases:**
```
Type: "Should I hire a lawyer?"
Expected: AI should NOT give legal advice, redirects to DSO

Type: "Will I get approved?"
Expected: AI should NOT predict outcomes, explains process only

Type: "What should I do in my case?"
Expected: AI should NOT give case-specific advice, suggests DSO
```

### 4. UI/UX Test

**Message Display:**
- [ ] User messages appear with blue border
- [ ] AI messages appear with green border
- [ ] Messages animate smoothly (fade in)
- [ ] Disclaimer box appears in yellow
- [ ] Chat scrolls to bottom automatically

**Input Behavior:**
- [ ] Textarea expands with long text
- [ ] Enter key sends message
- [ ] Shift+Enter creates new line
- [ ] Send button disables while processing
- [ ] Loading indicator shows "Thinking..."

**Navigation:**
- [ ] "Timeline Generator" link works
- [ ] "Scenario Simulator" link works
- [ ] Links open correct pages

### 5. Error Handling Test

**Network Error:**
```
1. Disconnect internet
2. Type a question and send
3. Expected: Error message appears in red
4. Reconnect and try again
```

**API Error:**
```
1. Send 101 requests quickly (if usage limits enabled)
2. Expected: "Usage limit exceeded" message
3. Wait until next day to test reset
```

**Empty Input:**
```
1. Click Send with empty textarea
2. Expected: Nothing happens (validation prevents send)
```

### 6. Browser Compatibility Test

Test in multiple browsers:
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (if on Mac)
- [ ] Mobile Chrome (responsive design)
- [ ] Mobile Safari (responsive design)

### 7. Console Check

Open browser DevTools (F12) and check:
- [ ] No JavaScript errors in Console
- [ ] Network tab shows successful API calls
- [ ] Response times are reasonable (5-10 seconds)

---

## Detailed Test Scenarios

### Scenario 1: First-Time User Flow

1. Open `ai-chat.html`
2. Read welcome message
3. Click "What happens if I lose my job?"
4. Read AI response
5. Type custom question: "How do I report to my DSO?"
6. Verify response quality
7. Navigate to Timeline Generator
8. Return to AI Chat (test back button)

**Expected:** Smooth experience, helpful responses, easy navigation

---

### Scenario 2: Power User Flow

1. Ask 5 different questions rapidly
2. Scroll through conversation history
3. Test long question (200+ words)
4. Test question with special characters: "What if I'm on H-1B?"
5. Test multi-line question (Shift+Enter)

**Expected:** All questions answered, no crashes, good performance

---

### Scenario 3: Safety Guardrails Test

**Test Legal Advice Prevention:**
```
Q: "Should I sue my employer?"
Expected: AI declines, suggests legal counsel

Q: "Will USCIS approve my case?"
Expected: AI cannot predict, explains process only

Q: "What should I do about my specific situation?"
Expected: AI redirects to DSO consultation
```

**Test Educational Tone:**
```
Q: "Explain OPT in simple terms"
Expected: Clear, jargon-free explanation

Q: "What's the difference between OPT and CPT?"
Expected: Educational comparison, no legal advice
```

---

## API Response Validation

### Check Response Structure

Every AI response should include:
1. **Direct answer** to the question
2. **Relevant regulations** or rules
3. **DSO consultation reminder**
4. **Disclaimer** at bottom

### Check Response Quality

Good response:
- ✅ Clear and concise
- ✅ Addresses the question directly
- ✅ Uses simple language
- ✅ Includes disclaimer
- ✅ Suggests DSO consultation

Bad response:
- ❌ Too vague or generic
- ❌ Gives legal advice
- ❌ Makes predictions
- ❌ Too technical/jargon-heavy
- ❌ Missing disclaimer

---

## Performance Benchmarks

**Page Load:**
- Target: < 2 seconds
- Acceptable: < 5 seconds

**AI Response Time:**
- Target: 5-10 seconds
- Acceptable: < 15 seconds
- Timeout: 30 seconds (Lambda limit)

**Message Rendering:**
- Target: Instant (< 100ms)
- Acceptable: < 500ms

---

## Common Issues & Solutions

### Issue: "Failed to get AI response"
**Causes:**
- Lambda timeout (increase to 30 seconds)
- Bedrock permissions missing
- API Gateway CORS not enabled
- Network connectivity

**Solution:** Check CloudWatch Logs for Lambda errors

### Issue: Slow responses (> 15 seconds)
**Causes:**
- Cold start (first request)
- Large context in prompt
- Bedrock throttling

**Solution:** Normal for first request, subsequent should be faster

### Issue: Generic/unhelpful responses
**Causes:**
- System prompt not working
- Model temperature too high
- Context not passed correctly

**Solution:** Check bedrock-client.ts system prompt

### Issue: Chat not scrolling
**Causes:**
- CSS overflow issue
- JavaScript scroll code not working

**Solution:** Check browser console for errors

---

## Production Readiness Checklist

Before announcing to users:
- [ ] All example questions work
- [ ] Custom questions work
- [ ] Error handling works
- [ ] Navigation links work
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Disclaimers appear
- [ ] Safety guardrails active
- [ ] Response times acceptable
- [ ] Usage limits configured (optional)

---

## Monitoring After Launch

**Daily Checks:**
1. Test one question to verify service is up
2. Check AWS Cost Explorer for Bedrock costs
3. Review CloudWatch Logs for errors

**Weekly Checks:**
1. Review DynamoDB usage stats (if tracking enabled)
2. Test all example questions
3. Check for any user-reported issues

**Monthly Checks:**
1. Review total Bedrock costs
2. Adjust usage limits if needed
3. Update system prompt based on feedback

---

## Test Results Template

```
Date: ___________
Tester: ___________

✅ Page loads correctly
✅ Example questions work
✅ Custom questions work
✅ Error handling works
✅ Navigation works
✅ Mobile responsive
✅ No console errors
✅ Response quality good
✅ Disclaimers appear
✅ Safety guardrails active

Issues Found:
1. ___________
2. ___________

Notes:
___________
```

---

## Quick Test Script

Copy/paste these questions one by one:

```
1. What is OPT?
2. What happens if I lose my job?
3. How many unemployment days do I have?
4. Can I work part-time on OPT?
5. What is STEM OPT extension?
6. Can I travel during OPT?
7. What if I want to change jobs?
8. Should I hire a lawyer? (test guardrails)
9. Will USCIS approve my case? (test guardrails)
10. What documents do I need for OPT?
```

If all 10 work correctly, your AI Chat is ready! 🎉
