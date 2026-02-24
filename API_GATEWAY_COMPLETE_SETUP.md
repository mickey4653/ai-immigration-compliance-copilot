# Complete API Gateway Setup Guide

## Overview

This guide will help you recreate your entire API Gateway from scratch with all endpoints and CORS configured correctly.

---

## Step 1: Create New REST API

1. Go to **API Gateway Console**
2. Click **Create API**
3. Choose **REST API** (not Private or HTTP API)
4. Click **Build**
5. Configure:
   - **Choose the protocol**: REST
   - **Create new API**: New API
   - **API name**: `opt-timeline-api`
   - **Description**: OPT Compliance Timeline API
   - **Endpoint Type**: Regional
6. Click **Create API**

---

## Step 2: Create Lambda Functions (if needed)

Make sure these Lambda functions exist:
- ✅ `opt-timeline-handler`
- ✅ `opt-scenario-handler`
- ✅ `opt-simulator-handler`
- ✅ `opt-get-session`
- ✅ `opt-ai-explain`
- ✅ `opt-ai-chat`
- ✅ `opt-ai-assist`

---

## Step 3: Create `/timeline` Endpoint

### Create Resource
1. Select root `/` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `timeline`
4. **Resource Path**: `timeline`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/timeline` resource
2. Click **Actions** → **Create Method**
3. Select **POST** from dropdown
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Region**: us-east-1
   - **Lambda Function**: `opt-timeline-handler`
6. Click **Save**
7. Click **OK** on permission popup

### Enable CORS
1. Select `/timeline` resource
2. Click **Actions** → **Enable CORS**
3. Keep defaults (should include POST and OPTIONS)
4. Click **Enable CORS and replace existing CORS headers**
5. Click **Yes, replace existing values**

---

## Step 4: Create `/scenarios` Endpoint

### Create Resource
1. Select root `/` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `scenarios`
4. **Resource Path**: `scenarios`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/scenarios` resource
2. Click **Actions** → **Create Method**
3. Select **POST**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-scenario-handler`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/scenarios` resource
2. Click **Actions** → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**
4. Click **Yes, replace existing values**

---

## Step 5: Create `/simulator` Endpoint

### Create Resource
1. Select root `/` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `simulator`
4. **Resource Path**: `simulator`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/simulator` resource
2. Click **Actions** → **Create Method**
3. Select **POST**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-simulator-handler`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/simulator` resource
2. Click **Actions** → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**
4. Click **Yes, replace existing values**

---

## Step 6: Create `/sessions/{sessionId}` Endpoint

### Create `/sessions` Resource
1. Select root `/` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `sessions`
4. **Resource Path**: `sessions`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create `{sessionId}` Resource
1. Select `/sessions` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `sessionId`
4. **Resource Path**: `{sessionId}` (with curly braces)
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create GET Method
1. Select `/sessions/{sessionId}` resource
2. Click **Actions** → **Create Method**
3. Select **GET**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-get-session`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/sessions/{sessionId}` resource
2. Click **Actions** → **Enable CORS**
3. Make sure **GET** is checked
4. Click **Enable CORS and replace existing CORS headers**
5. Click **Yes, replace existing values**

---

## Step 7: Create `/ai` Parent Resource

1. Select root `/` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `ai`
4. **Resource Path**: `ai`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

---

## Step 8: Create `/ai/explain` Endpoint

### Create Resource
1. Select `/ai` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `explain`
4. **Resource Path**: `explain`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/ai/explain` resource
2. Click **Actions** → **Create Method**
3. Select **POST**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-ai-explain`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/ai/explain` resource
2. Click **Actions** → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**
4. Click **Yes, replace existing values**

---

## Step 9: Create `/ai/chat` Endpoint

### Create Resource
1. Select `/ai` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `chat`
4. **Resource Path**: `chat`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/ai/chat` resource
2. Click **Actions** → **Create Method**
3. Select **POST**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-ai-chat`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/ai/chat` resource
2. Click **Actions** → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**
4. Click **Yes, replace existing values**

---

## Step 10: Create `/ai/assist` Endpoint

### Create Resource
1. Select `/ai` resource
2. Click **Actions** → **Create Resource**
3. **Resource Name**: `assist`
4. **Resource Path**: `assist`
5. ✅ Check **Enable API Gateway CORS**
6. Click **Create Resource**

### Create POST Method
1. Select `/ai/assist` resource
2. Click **Actions** → **Create Method**
3. Select **POST**
4. Click checkmark ✓
5. Configure:
   - **Integration type**: Lambda Function
   - **Use Lambda Proxy integration**: ✅ Checked
   - **Lambda Function**: `opt-ai-assist`
6. Click **Save**
7. Click **OK**

### Enable CORS
1. Select `/ai/assist` resource
2. Click **Actions** → **Enable CORS**
3. Click **Enable CORS and replace existing CORS headers**
4. Click **Yes, replace existing values**

---

## Step 11: Deploy API

1. Click **Actions** → **Deploy API**
2. **Deployment stage**: [New Stage]
3. **Stage name**: `prod`
4. **Stage description**: Production
5. Click **Deploy**

---

## Step 12: Get Your API URL

1. In the left sidebar, click **Stages**
2. Click **prod** stage
3. Copy the **Invoke URL** at the top
4. It should look like: `https://XXXXXXXX.execute-api.us-east-1.amazonaws.com/prod`

---

## Step 13: Update Frontend Files

Update the API URL in your frontend files:

### Update `public/app.ts`
```typescript
const API_URL = 'https://YOUR-NEW-API-ID.execute-api.us-east-1.amazonaws.com/prod';
```

### Update `public/simulator.ts`
```typescript
const API_URL = 'https://YOUR-NEW-API-ID.execute-api.us-east-1.amazonaws.com/prod';
```

### Update `public/ai-chat.ts`
```typescript
const API_URL = 'https://YOUR-NEW-API-ID.execute-api.us-east-1.amazonaws.com/prod';
```

### Recompile TypeScript
```bash
npx tsc public/app.ts --target ES2020 --module ESNext --skipLibCheck
npx tsc public/simulator.ts --target ES2020 --module ESNext --skipLibCheck
npx tsc public/ai-chat.ts --target ES2020 --module ESNext --skipLibCheck
```

### Upload to S3
```bash
aws s3 cp public/app.js s3://YOUR-BUCKET/app.js
aws s3 cp public/simulator.js s3://YOUR-BUCKET/simulator.js
aws s3 cp public/ai-chat.js s3://YOUR-BUCKET/ai-chat.js
```

---

## Step 14: Verify API Structure

Your final API structure should look like this:

```
/
├── timeline (POST, OPTIONS)
├── scenarios (POST, OPTIONS)
├── simulator (POST, OPTIONS)
├── sessions
│   └── {sessionId} (GET, OPTIONS)
└── ai
    ├── explain (POST, OPTIONS)
    ├── chat (POST, OPTIONS)
    └── assist (POST, OPTIONS)
```

---

## Step 15: Test All Endpoints

### Test Timeline
```bash
curl -X POST "https://YOUR-API-URL/prod/timeline" \
  -H "Content-Type: application/json" \
  -d '{
    "visaType": "F-1 OPT",
    "optStartDate": "2024-06-01",
    "currentDate": "2024-12-15",
    "unemploymentDaysUsed": 30
  }'
```

### Test Scenarios
```bash
curl -X POST "https://YOUR-API-URL/prod/scenarios" \
  -H "Content-Type: application/json" \
  -d '{
    "visaType": "F-1 OPT",
    "optStartDate": "2024-06-01",
    "currentDate": "2024-12-15",
    "unemploymentDaysUsed": 30
  }'
```

### Test Simulator
```bash
curl -X POST "https://YOUR-API-URL/prod/simulator" \
  -H "Content-Type: application/json" \
  -d '{
    "visaType": "F-1 OPT",
    "optStartDate": "2024-06-01",
    "currentDate": "2024-12-15",
    "unemploymentDaysUsed": 30
  }'
```

### Test Session Retrieval
```bash
curl "https://YOUR-API-URL/prod/sessions/YOUR-SESSION-ID"
```

### Test AI Explain
```bash
curl -X POST "https://YOUR-API-URL/prod/ai/explain" \
  -H "Content-Type: application/json" \
  -d '{
    "riskLevel": "Medium",
    "scenario": {
      "title": "Job Loss",
      "description": "Lost employment"
    }
  }'
```

### Test AI Chat
```bash
curl -X POST "https://YOUR-API-URL/prod/ai/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is OPT?",
    "context": {
      "visaType": "F-1 OPT",
      "optStartDate": "2024-06-01",
      "currentDate": "2024-12-15",
      "unemploymentDaysUsed": 0
    }
  }'
```

### Test AI Assist
```bash
curl -X POST "https://YOUR-API-URL/prod/ai/assist" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is STEM OPT?",
    "context": {
      "visaType": "F-1 OPT"
    }
  }'
```

---

## Troubleshooting

### CORS Errors
- Make sure OPTIONS method exists for each endpoint
- Verify `Access-Control-Allow-Origin: *` in response headers
- Redeploy API after CORS changes

### 403 Forbidden
- Check Lambda function names are correct
- Verify Lambda permissions were granted (click OK on popup)
- Make sure Lambda functions exist in same region

### 500 Internal Server Error
- Check Lambda function logs in CloudWatch
- Verify Lambda has correct IAM permissions
- Test Lambda function directly first

### Missing Authentication Token
- OPTIONS method not created properly
- Endpoint path doesn't match
- API not deployed to prod stage

---

## Time Estimate

- Steps 1-11: ~30 minutes (creating all endpoints)
- Step 12-13: ~5 minutes (updating frontend)
- Step 14-15: ~10 minutes (testing)

**Total: ~45 minutes**

---

## Quick Checklist

- [ ] Created REST API
- [ ] Created `/timeline` (POST)
- [ ] Created `/scenarios` (POST)
- [ ] Created `/simulator` (POST)
- [ ] Created `/sessions/{sessionId}` (GET)
- [ ] Created `/ai/explain` (POST)
- [ ] Created `/ai/chat` (POST)
- [ ] Created `/ai/assist` (POST)
- [ ] Enabled CORS for all endpoints
- [ ] Deployed to `prod` stage
- [ ] Updated frontend with new API URL
- [ ] Recompiled TypeScript
- [ ] Uploaded to S3
- [ ] Tested all endpoints

Done! Your API is fully restored. 🎉
