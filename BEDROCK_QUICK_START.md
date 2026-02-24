# Bedrock Integration - Quick Start

## What We Built

Three AI-powered features using Amazon Bedrock (Claude 3 Haiku):

1. **AI Explanation** - Natural language explanations of risk assessments
2. **What-If Chat** - Conversational Q&A about OPT compliance
3. **General Assistant** - Flexible AI assistant for compliance questions

## Quick Deploy Steps

### 1. Install Dependencies (2 minutes)

```bash
cd lambda
npm install
```

### 2. Compile TypeScript (1 minute)

```bash
npx tsc bedrock-client.ts ai-handler.ts
```

### 3. Create Lambda Functions (5 minutes)

Create 3 Lambda functions with these settings:
- Runtime: Node.js 20.x
- Timeout: 30 seconds
- Memory: 512 MB
- Upload: ZIP of entire `lambda/` folder

| Function Name | Handler |
|--------------|---------|
| `opt-ai-explain` | `ai-handler.explainHandler` |
| `opt-ai-chat` | `ai-handler.chatHandler` |
| `opt-ai-assist` | `ai-handler.assistHandler` |

### 4. Add Bedrock Permissions (3 minutes)

Add this IAM policy to each Lambda execution role:

```json
{
  "Effect": "Allow",
  "Action": ["bedrock:InvokeModel"],
  "Resource": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0"
}
```

### 5. Create API Gateway Endpoints (5 minutes)

Add these endpoints to your existing API:
- `POST /ai/explain` → `opt-ai-explain`
- `POST /ai/chat` → `opt-ai-chat`
- `POST /ai/assist` → `opt-ai-assist`

Enable CORS and deploy to `prod` stage.

### 6. Build Frontend (2 minutes)

```bash
npm run build:web
# This compiles ai-chat.ts to ai-chat.js
```

Or manually compile:
```bash
npx tsc public/ai-chat.ts --target ES2020 --module ESNext
```

### 7. Upload Files (1 minute)

Upload to S3:
- `public/ai-chat.html`
- `public/ai-chat.js`

### 8. Test! (2 minutes)

Visit: `https://your-s3-bucket.s3.amazonaws.com/ai-chat.html`

Ask: "What happens if I lose my job?"

## Total Time: ~20 minutes

## Test with curl

```bash
curl -X POST "https://YOUR_API_URL/prod/ai/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What happens if I lose my job?",
    "context": {
      "visaType": "F-1 OPT",
      "optStartDate": "2024-06-01",
      "currentDate": "2024-12-15",
      "unemploymentDaysUsed": 30
    }
  }'
```

## Costs

- **Free Tier**: 2 months free
- **After**: ~$0.01-0.05 per conversation
- **Model**: Claude 3 Haiku (cheapest option)

## Troubleshooting

**"Access denied"** → Model auto-enables on first use. Try from Bedrock Playground first.

**"Timeout"** → Increase Lambda timeout to 30 seconds.

**TypeScript errors** → Run `npm install` in lambda folder.

## Next Steps

1. Test all three endpoints
2. Add link to ai-chat.html from your main pages
3. Update your article with Bedrock integration
4. Push to GitHub

Done! 🎉
