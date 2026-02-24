# Bedrock Cost Control - Quick Summary

## What We Built

A usage tracking system that prevents unexpected Bedrock costs by setting daily/monthly limits.

## How It Works

```
User Request → Check Limits → Call Bedrock → Track Usage → Return Response
                    ↓
              If limit exceeded
                    ↓
            Return 429 Error
```

## Default Limits

- **Daily**: 100 requests, 100k tokens
- **Monthly**: 2000 requests, 2M tokens
- **Estimated cost**: $3-5/month (well within free tier)

## Setup Steps (10 minutes)

1. **Create DynamoDB table** `opt-ai-usage` with partition key `period`
2. **Enable TTL** on `ttl` attribute
3. **Add IAM permissions** for DynamoDB to Lambda roles
4. **Compile code**: `npx tsc usage-tracker.ts bedrock-client.ts ai-handler.ts --skipLibCheck`
5. **Upload** to Lambda functions
6. **Test** with curl

## What Happens When Limit Reached

**Request:**
```bash
curl -X POST "https://YOUR_API_URL/prod/ai/chat" -d '...'
```

**Response (429 Too Many Requests):**
```json
{
  "error": "Usage limit exceeded",
  "message": "Daily request limit reached (100 requests). Try again tomorrow.",
  "usage": {
    "daily": { "requestCount": 100, "tokenCount": 85000 },
    "monthly": { "requestCount": 450, "tokenCount": 380000 }
  }
}
```

## Adjusting Limits

Edit `lambda/usage-tracker.ts`:

```typescript
const LIMITS = {
  DAILY_REQUESTS: 200,      // Change this
  MONTHLY_REQUESTS: 4000,   // Change this
  DAILY_TOKENS: 200000,     // Change this
  MONTHLY_TOKENS: 4000000,  // Change this
};
```

Then recompile and redeploy.

## Monitoring

**DynamoDB Console** → `opt-ai-usage` table → View items:
- `daily:2024-12-15` - Today's usage
- `monthly:2024-12` - This month's usage

## Cost Comparison

| Scenario | Monthly Cost |
|----------|-------------|
| No limits | $50-100+ |
| 100 requests/day | $3-5 |
| 50 requests/day | $1-3 |

## Files Created

- `lambda/usage-tracker.ts` - Usage tracking logic
- `USAGE_TRACKING_SETUP.md` - Detailed setup guide
- `COST_CONTROL_SUMMARY.md` - This file

## Next Steps

1. Follow `USAGE_TRACKING_SETUP.md` to deploy
2. Monitor usage in DynamoDB
3. Adjust limits based on actual usage
4. Set up AWS billing alerts for extra safety

Done! Your Bedrock costs are protected. 🛡️
