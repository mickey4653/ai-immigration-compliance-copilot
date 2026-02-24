# Amazon Bedrock Integration Setup Guide

## Overview

This guide walks you through adding AI-powered explanations to your OPT Compliance Copilot using Amazon Bedrock.

---

## Step 1: Install Dependencies

```bash
cd lambda
npm install
```

This installs `@aws-sdk/client-bedrock-runtime`.

---

## Step 2: Compile TypeScript

```bash
cd lambda
npx tsc bedrock-client.ts ai-handler.ts
```

This creates:
- `bedrock-client.js`
- `ai-handler.js`

---

## Step 3: Create Lambda Functions

### Function 1: AI Explanation

1. Go to **Lambda Console** → **Create function**
2. **Function name**: `opt-ai-explain`
3. **Runtime**: Node.js 20.x
4. Click **Create function**
5. Upload code:
   - Create ZIP of entire `lambda/` folder
   - Upload to Lambda
6. **Handler**: `ai-handler.explainHandler`
7. **Timeout**: 30 seconds (Bedrock can take 5-10 seconds)
8. **Memory**: 512 MB

### Function 2: What-If Chat

1. **Function name**: `opt-ai-chat`
2. Same settings as above
3. **Handler**: `ai-handler.chatHandler`

### Function 3: General Assistant

1. **Function name**: `opt-ai-assist`
2. Same settings as above
3. **Handler**: `ai-handler.assistHandler`

---

## Step 4: Add Bedrock Permissions

For each Lambda function, add this IAM policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0"
    }
  ]
}
```

**How to add:**
1. Go to Lambda function → **Configuration** → **Permissions**
2. Click on the execution role
3. **Add permissions** → **Create inline policy**
4. Paste JSON above
5. Name: `BedrockInvokePolicy`
6. Click **Create policy**

---

## Step 5: Create API Gateway Endpoints

### Add /ai/explain endpoint

1. Go to **API Gateway** → Your API
2. Create resource: `/ai`
3. Under `/ai`, create resource: `/explain`
4. Create method: **POST**
   - Integration: Lambda Function
   - Function: `opt-ai-explain`
5. Enable CORS
6. Deploy to `prod` stage

### Add /ai/chat endpoint

1. Under `/ai`, create resource: `/chat`
2. Create method: **POST**
   - Integration: Lambda Function
   - Function: `opt-ai-chat`
3. Enable CORS
4. Deploy to `prod` stage

### Add /ai/assist endpoint

1. Under `/ai`, create resource: `/assist`
2. Create method: **POST**
   - Integration: Lambda Function
   - Function: `opt-ai-assist`
3. Enable CORS
4. Deploy to `prod` stage

**Your API structure:**
```
/
├── timeline (POST)
├── scenarios (POST)
├── simulator (POST)
├── sessions/{sessionId} (GET)
└── ai/
    ├── explain (POST)
    ├── chat (POST)
    └── assist (POST)
```

---

## Step 6: Test with curl

### Test AI Explanation

```bash
curl -X POST "https://YOUR_API_URL/prod/ai/explain" \
  -H "Content-Type: application/json" \
  -d '{
    "riskLevel": "Medium",
    "scenario": {
      "title": "Job Loss Scenario",
      "description": "If you lose your current employment, you must report it to your DSO within 10 business days.",
      "timelineProjection": "After job loss, unemployment limit would be reached in 60 days."
    },
    "timeline": {
      "optStartDate": "2024-06-01",
      "optEndDate": "2025-06-01"
    }
  }'
```

### Test What-If Chat

```bash
curl -X POST "https://YOUR_API_URL/prod/ai/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What happens if I lose my job tomorrow?",
    "context": {
      "visaType": "F-1 OPT",
      "optStartDate": "2024-06-01",
      "currentDate": "2024-12-15",
      "unemploymentDaysUsed": 30
    }
  }'
```

### Test General Assistant

```bash
curl -X POST "https://YOUR_API_URL/prod/ai/assist" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Can you explain what STEM OPT extension means?",
    "context": {
      "visaType": "F-1 OPT"
    }
  }'
```

---

## Step 7: Update Frontend

See `public/ai-chat.html` for the chat interface implementation.

---

## Cost Optimization

**Bedrock Pricing (Claude 3 Haiku):**
- Input: $0.00025 per 1K tokens (~$0.25 per 1M tokens)
- Output: $0.00125 per 1K tokens (~$1.25 per 1M tokens)

**Free Tier:**
- 2 months free trial with generous limits
- After trial: ~$0.01-0.05 per conversation

**Tips:**
- Use Claude 3 Haiku (cheapest, fastest)
- Set max_tokens to limit response length
- Cache common questions in DynamoDB (future enhancement)

---

## Troubleshooting

### Error: "Access denied to model"

**Solution:** The model is auto-enabled on first use. Try invoking it once from the Bedrock Playground first.

### Error: "Timeout"

**Solution:** Increase Lambda timeout to 30 seconds. Bedrock can take 5-10 seconds to respond.

### Error: "Rate limit exceeded"

**Solution:** Bedrock has rate limits. Add retry logic or request quota increase.

---

## Next Steps

1. ✅ Test all three endpoints
2. ✅ Add chat interface to frontend
3. ✅ Monitor costs in AWS Cost Explorer
4. ✅ Update article with Bedrock integration

---

## Safety & Compliance

The system prompt includes guardrails to:
- ✅ Prevent legal advice
- ✅ Remind users to consult DSO
- ✅ Maintain educational tone
- ✅ Avoid case-specific recommendations

Always review AI responses for accuracy and appropriateness.
