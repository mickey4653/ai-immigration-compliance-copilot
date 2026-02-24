# Usage Tracking Setup Guide

## Overview

This guide shows you how to set up usage tracking for your Bedrock AI features to control costs.

---

## Step 1: Create DynamoDB Table

### Using AWS Console

1. Go to **DynamoDB Console** → **Tables** → **Create table**
2. **Table name**: `opt-ai-usage`
3. **Partition key**: `period` (String)
4. **Table settings**: Default settings
5. Click **Create table**

### Enable TTL (Auto-cleanup)

1. Go to your table → **Additional settings** → **Time to Live (TTL)**
2. Click **Enable TTL**
3. **TTL attribute**: `ttl`
4. Click **Enable**

This automatically deletes old usage records to save storage costs.

---

## Step 2: Update IAM Permissions

Add DynamoDB permissions to your Lambda execution roles:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem"
      ],
      "Resource": "arn:aws:dynamodb:us-east-1:YOUR_ACCOUNT_ID:table/opt-ai-usage"
    }
  ]
}
```

**Apply to these Lambda functions:**
- `opt-ai-explain`
- `opt-ai-chat`
- `opt-ai-assist`

---

## Step 3: Compile Updated Code

```bash
cd lambda
npx tsc usage-tracker.ts bedrock-client.ts ai-handler.ts --skipLibCheck
```

This creates:
- `usage-tracker.js`
- Updated `bedrock-client.js`
- Updated `ai-handler.js`

---

## Step 4: Upload to Lambda

1. Create ZIP of entire `lambda/` folder
2. Upload to all three Lambda functions:
   - `opt-ai-explain`
   - `opt-ai-chat`
   - `opt-ai-assist`

---

## Step 5: Configure Limits

Edit `lambda/usage-tracker.ts` to adjust limits:

```typescript
const LIMITS = {
  DAILY_REQUESTS: 100,      // Max 100 AI requests per day
  MONTHLY_REQUESTS: 2000,   // Max 2000 AI requests per month
  DAILY_TOKENS: 100000,     // Max 100k tokens per day
  MONTHLY_TOKENS: 2000000,  // Max 2M tokens per month
};
```

**Recommended limits based on budget:**

| Budget/Month | Daily Requests | Monthly Requests | Daily Tokens | Monthly Tokens |
|--------------|----------------|------------------|--------------|----------------|
| Free Tier    | 100            | 2000             | 100k         | 2M             |
| $5/month     | 50             | 1000             | 50k          | 1M             |
| $10/month    | 100            | 2000             | 100k         | 2M             |
| $25/month    | 250            | 5000             | 250k         | 5M             |

---

## Step 6: Test Usage Limits

### Test Normal Request

```bash
curl -X POST "https://YOUR_API_URL/prod/ai/chat" \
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

**Expected:** Status 200, normal response

### Test After Limit Reached

Make 101 requests (if daily limit is 100), then:

```bash
# 101st request
curl -X POST "https://YOUR_API_URL/prod/ai/chat" \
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

**Expected Response:**
```json
{
  "error": "Usage limit exceeded",
  "message": "Daily request limit reached (100 requests). Try again tomorrow.",
  "usage": {
    "daily": {
      "period": "daily:2024-12-15",
      "requestCount": 100,
      "tokenCount": 85000
    },
    "monthly": {
      "period": "monthly:2024-12",
      "requestCount": 450,
      "tokenCount": 380000
    }
  }
}
```

---

## How It Works

### 1. Before Each Request
- Lambda checks current usage in DynamoDB
- Compares against daily/monthly limits
- Returns 429 error if limit exceeded

### 2. After Successful Request
- Bedrock returns token usage stats
- Lambda increments counters in DynamoDB
- Tracks both request count and token count

### 3. Automatic Cleanup
- Daily records expire after 2 days (TTL)
- Monthly records expire after 35 days (TTL)
- DynamoDB automatically deletes expired records

---

## Monitoring Usage

### Check Current Usage in DynamoDB

1. Go to **DynamoDB Console** → **opt-ai-usage** table
2. Click **Explore table items**
3. View records:
   - `daily:2024-12-15` - Today's usage
   - `monthly:2024-12` - This month's usage

### Example Record

```json
{
  "period": "daily:2024-12-15",
  "requestCount": 45,
  "tokenCount": 38500,
  "lastUpdated": "2024-12-15T14:30:00.000Z",
  "ttl": 1734393600
}
```

---

## Cost Savings

**Without Limits:**
- Unlimited usage could cost $50-100/month
- Risk of unexpected bills

**With Limits (100 requests/day):**
- Max cost: ~$3-5/month
- Predictable billing
- Protects against abuse

---

## Adjusting Limits

### Increase Limits

Edit `lambda/usage-tracker.ts`:

```typescript
const LIMITS = {
  DAILY_REQUESTS: 200,      // Increased from 100
  MONTHLY_REQUESTS: 4000,   // Increased from 2000
  DAILY_TOKENS: 200000,     // Increased from 100k
  MONTHLY_TOKENS: 4000000,  // Increased from 2M
};
```

Then recompile and redeploy.

### Disable Limits

Comment out the usage check in `lambda/ai-handler.ts`:

```typescript
// const usageCheck = await checkUsageLimits();
// if (!usageCheck.allowed) {
//   return { statusCode: 429, ... };
// }
```

---

## Troubleshooting

### Error: "Table does not exist"

**Solution:** Create the `opt-ai-usage` table in DynamoDB.

### Error: "Access denied to DynamoDB"

**Solution:** Add DynamoDB permissions to Lambda execution role.

### Usage not tracking

**Solution:** Check CloudWatch Logs for errors in usage-tracker.

---

## Next Steps

1. ✅ Create DynamoDB table
2. ✅ Add IAM permissions
3. ✅ Compile and deploy code
4. ✅ Test usage limits
5. ✅ Monitor usage in DynamoDB
6. ✅ Adjust limits based on actual usage

Done! Your Bedrock costs are now under control. 🎉
