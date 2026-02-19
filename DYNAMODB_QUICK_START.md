# DynamoDB Quick Start - 5 Minute Setup

## ⚡ Fastest Path to DynamoDB Integration

### 1. Create Table (2 minutes)
```bash
aws dynamodb create-table \
  --table-name opt-compliance-sessions \
  --attribute-definitions AttributeName=sessionId,AttributeType=S \
  --key-schema AttributeName=sessionId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### 2. Install Dependencies (1 minute)
```bash
cd lambda
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

### 3. Add IAM Permission (1 minute)
Add this to your Lambda execution role:
```json
{
  "Effect": "Allow",
  "Action": ["dynamodb:PutItem", "dynamodb:GetItem", "dynamodb:UpdateItem"],
  "Resource": "arn:aws:dynamodb:us-east-1:*:table/opt-compliance-sessions"
}
```

### 4. Set Environment Variable (30 seconds)
In Lambda console → Configuration → Environment variables:
- Key: `DYNAMODB_TABLE_NAME`
- Value: `opt-compliance-sessions`

### 5. Deploy (30 seconds)
Replace your `handler.js` with the code from `handler-with-dynamodb.js`

## ✅ Done!

Test with:
```bash
curl -X POST "YOUR_API_URL/timeline" \
  -H "Content-Type: application/json" \
  -d '{"visaType":"F-1 OPT","optStartDate":"2024-06-01","currentDate":"2024-12-15","unemploymentDaysUsed":30}'
```

Look for `sessionId` in the response!
