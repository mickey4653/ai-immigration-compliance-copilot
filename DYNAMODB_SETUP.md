# DynamoDB Integration Setup Guide

## 📋 Overview

This guide walks you through adding DynamoDB persistence to your OPT Compliance Copilot.

---

## 🗄️ Step 1: Create DynamoDB Table

### Using AWS Console:

1. Go to **DynamoDB Console** → **Tables** → **Create table**
2. Configure:
   - **Table name**: `opt-compliance-sessions`
   - **Partition key**: `sessionId` (String)
   - **Table settings**: Use default settings (On-demand capacity)
3. Click **Create table**

### Enable TTL (Time To Live):

1. Go to your table → **Additional settings** tab
2. Click **Edit** under **Time to Live (TTL)**
3. **TTL attribute**: `ttl`
4. Click **Save**

This automatically deletes sessions after 30 days (Free Tier compliant).

### Using AWS CLI:

```bash
# Create table
aws dynamodb create-table \
  --table-name opt-compliance-sessions \
  --attribute-definitions AttributeName=sessionId,AttributeType=S \
  --key-schema AttributeName=sessionId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

# Enable TTL
aws dynamodb update-time-to-live \
  --table-name opt-compliance-sessions \
  --time-to-live-specification "Enabled=true, AttributeName=ttl" \
  --region us-east-1
```

---

## 🔐 Step 2: Update IAM Role Permissions

Your Lambda functions need permission to access DynamoDB.

### IAM Policy JSON:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:UpdateItem",
        "dynamodb:Query"
      ],
      "Resource": "arn:aws:dynamodb:us-east-1:YOUR_ACCOUNT_ID:table/opt-compliance-sessions"
    }
  ]
}
```

### Apply to Lambda Role:

1. Go to **IAM Console** → **Roles**
2. Find your Lambda execution role (e.g., `opt-timeline-generator-role`)
3. Click **Add permissions** → **Create inline policy**
4. Paste the JSON above (replace `YOUR_ACCOUNT_ID`)
5. Name it: `DynamoDBAccessPolicy`
6. Click **Create policy**
7. Repeat for all 3 Lambda functions

---

## 📦 Step 3: Install AWS SDK v3

In your `lambda/` folder:

```bash
cd lambda
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

Update `lambda/package.json`:

```json
{
  "dependencies": {
    "date-fns": "^3.0.0",
    "@aws-sdk/client-dynamodb": "^3.0.0",
    "@aws-sdk/lib-dynamodb": "^3.0.0"
  }
}
```

---

## 🔧 Step 4: Update Lambda Configuration

### Add Environment Variable:

For each Lambda function:

1. Go to **Lambda Console** → Your function → **Configuration** → **Environment variables**
2. Click **Edit** → **Add environment variable**
3. **Key**: `DYNAMODB_TABLE_NAME`
4. **Value**: `opt-compliance-sessions`
5. Click **Save**

---

## 🚀 Step 5: Deploy Updated Code

### Option A: Replace handler.js (Quick)

1. Compile TypeScript:
   ```bash
   cd lambda
   npx tsc dynamodb-client.ts handler-with-dynamodb.ts
   ```

2. Replace `handler.js` content with compiled `handler-with-dynamodb.js`

3. Upload to Lambda console

### Option B: Full ZIP Upload (Recommended)

1. Compile all TypeScript:
   ```bash
   cd lambda
   npm run build  # or npx tsc
   ```

2. Create deployment package:
   ```bash
   # Windows (PowerShell)
   Compress-Archive -Path * -DestinationPath ../lambda-deployment.zip -Force
   
   # Mac/Linux
   zip -r ../lambda-deployment.zip .
   ```

3. Upload to all 3 Lambda functions

---

## 🧪 Step 6: Test DynamoDB Integration

### Test Timeline API:

```bash
curl -X POST "https://YOUR_API_GATEWAY_URL/prod/timeline" \
  -H "Content-Type: application/json" \
  -d '{
    "visaType": "F-1 OPT",
    "optStartDate": "2024-06-01",
    "currentDate": "2024-12-15",
    "unemploymentDaysUsed": 30
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "output": { ... },
  "sessionId": "uuid-here"
}
```

### Verify in DynamoDB:

1. Go to **DynamoDB Console** → **Tables** → `opt-compliance-sessions`
2. Click **Explore table items**
3. You should see your session with the returned `sessionId`

### Test Session Retrieval:

```bash
curl "https://YOUR_API_GATEWAY_URL/prod/sessions/YOUR_SESSION_ID"
```

---

## 🌐 Step 7: Update Frontend (Optional)

To use sessions in your frontend, modify `public/app.ts`:

```typescript
// Store sessionId in localStorage
let sessionId = localStorage.getItem('optSessionId');

async function generateTimeline(input: TimelineInput) {
  const response = await fetch(`${API_URL}/timeline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...input,
      sessionId // Include sessionId if exists
    })
  });
  
  const result = await response.json();
  
  // Save sessionId for future requests
  if (result.sessionId) {
    sessionId = result.sessionId;
    localStorage.setItem('optSessionId', sessionId);
  }
  
  return result;
}
```

---

## 💰 Free Tier Compliance

**DynamoDB Free Tier (Always Free):**
- ✅ 25 GB storage
- ✅ 25 read/write capacity units
- ✅ 2.5 million stream read requests

**Your Usage:**
- Each session: ~5 KB
- 25 GB = ~5 million sessions
- TTL cleanup keeps you well within limits

---

## 🔍 Monitoring

### Check DynamoDB Metrics:

1. Go to **DynamoDB Console** → Your table → **Monitor** tab
2. View:
   - Read/Write capacity usage
   - Item count
   - Storage size

### Check Lambda Logs:

```bash
aws logs tail /aws/lambda/opt-timeline-generator --follow
```

---

## 🐛 Troubleshooting

### Error: "User is not authorized to perform: dynamodb:PutItem"
- Check IAM role has DynamoDB permissions
- Verify table name matches environment variable

### Error: "Cannot find module '@aws-sdk/client-dynamodb'"
- Run `npm install` in lambda folder
- Include node_modules in ZIP upload

### Sessions not appearing in DynamoDB
- Check Lambda CloudWatch logs for errors
- Verify environment variable `DYNAMODB_TABLE_NAME` is set
- Test with AWS CLI:
  ```bash
  aws dynamodb get-item \
    --table-name opt-compliance-sessions \
    --key '{"sessionId": {"S": "your-session-id"}}'
  ```

---

## 📝 Next Steps

1. ✅ Add GET endpoint to API Gateway for session retrieval
2. ✅ Update frontend to persist sessionId
3. ✅ Add "Load Previous Session" feature
4. ✅ Document in your AWS Builder Center article

---

## 🎯 Competition Benefits

Adding DynamoDB demonstrates:
- ✅ Multi-service AWS architecture
- ✅ Serverless best practices
- ✅ Data persistence strategy
- ✅ Free Tier optimization
- ✅ Production-ready design

This significantly strengthens your competition submission!
