# Amazon EventBridge Proactive Reminders Setup

## Overview

This guide implements automated compliance deadline notifications using:
- **Amazon EventBridge** - Scheduled rule triggers
- **AWS Lambda** - Reminder logic and notification generation
- **Amazon SNS** or **Amazon SES** - Email delivery
- **DynamoDB** - User subscriptions and reminder preferences

---

## Architecture

```
EventBridge (Daily 9 AM) 
    ↓
Lambda (Check Reminders)
    ↓
Query DynamoDB Sessions
    ↓
Calculate Upcoming Deadlines
    ↓
SNS/SES (Send Emails)
```

---

## Features to Implement

1. **Grace Period Expiration Alerts** (30, 14, 7, 3, 1 days before)
2. **OPT Expiration Warnings** (90, 60, 30, 14 days before)
3. **Unemployment Day Tracking** (70, 80, 85, 89 days used)
4. **STEM Extension Deadline** (90 days before OPT ends)
5. **Job Loss Reporting Reminder** (Day 5, 8, 10 after job loss)

---

## Step 1: Create Notification Preferences Table

### DynamoDB Table: `opt-notification-preferences`

**Table Settings:**
- **Table name**: `opt-notification-preferences`
- **Partition key**: `email` (String)
- **Sort key**: None

**Attributes:**
```
email (String) - User's email address
sessionId (String) - Link to their session
notificationTypes (StringSet) - Types of notifications enabled
  - "grace-period"
  - "opt-expiration"
  - "unemployment-warning"
  - "stem-extension"
  - "job-loss-reporting"
enabled (Boolean) - Master on/off switch
createdAt (String) - ISO timestamp
updatedAt (String) - ISO timestamp
```

**Create via AWS Console:**
1. Go to **DynamoDB** → **Tables** → **Create table**
2. **Table name**: `opt-notification-preferences`
3. **Partition key**: `email` (String)
4. Click **Create table**

---

## Step 2: Create Reminder Checker Lambda

### File: `lambda/reminder-checker.ts`

```typescript
/**
 * EventBridge Reminder Checker
 * Runs daily to check for upcoming deadlines and send notifications
 */

import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { addDays, differenceInDays, parseISO, format } from "date-fns";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const snsClient = new SNSClient({ region: process.env.AWS_REGION || "us-east-1" });

const SESSIONS_TABLE = "opt-compliance-sessions";
const PREFERENCES_TABLE = "opt-notification-preferences";
const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN || "";

interface Session {
  sessionId: string;
  email?: string;
  visaType: string;
  optStartDate: string;
  currentDate: string;
  unemploymentDaysUsed: number;
  jobLossDate?: string;
  riskLevel: string;
}

interface Reminder {
  type: string;
  priority: "high" | "medium" | "low";
  title: string;
  message: string;
  daysUntil?: number;
  actionRequired: string[];
}

/**
 * Main handler - triggered by EventBridge daily
 */
export const handler = async (event: any) => {
  console.log("Starting reminder check...");

  try {
    // Get all active sessions
    const sessions = await getActiveSessions();
    console.log(`Found ${sessions.length} active sessions`);

    // Check each session for upcoming deadlines
    const reminders: Map<string, Reminder[]> = new Map();

    for (const session of sessions) {
      const sessionReminders = checkSessionReminders(session);
      if (sessionReminders.length > 0 && session.email) {
        reminders.set(session.email, sessionReminders);
      }
    }

    console.log(`Generated reminders for ${reminders.size} users`);

    // Send notifications
    for (const [email, userReminders] of reminders.entries()) {
      await sendReminders(email, userReminders);
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        sessionsChecked: sessions.length,
        remindersSent: reminders.size,
      }),
    };
  } catch (error) {
    console.error("Error checking reminders:", error);
    throw error;
  }
};

/**
 * Get all active sessions from DynamoDB
 */
async function getActiveSessions(): Promise<Session[]> {
  const command = new ScanCommand({
    TableName: SESSIONS_TABLE,
    FilterExpression: "attribute_exists(email)",
  });

  const response = await dynamoClient.send(command);
  
  if (!response.Items) {
    return [];
  }

  return response.Items.map((item) => ({
    sessionId: item.sessionId.S!,
    email: item.email?.S,
    visaType: item.visaType.S!,
    optStartDate: item.optStartDate.S!,
    currentDate: item.currentDate.S!,
    unemploymentDaysUsed: parseInt(item.unemploymentDaysUsed.N || "0"),
    jobLossDate: item.jobLossDate?.S,
    riskLevel: item.riskLevel.S!,
  }));
}

/**
 * Check a session for upcoming deadlines
 */
function checkSessionReminders(session: Session): Reminder[] {
  const reminders: Reminder[] = [];
  const today = new Date();
  const optStart = parseISO(session.optStartDate);

  // Calculate key dates
  const optDuration = session.visaType === "STEM OPT" ? 36 : 12;
  const optEnd = addDays(optStart, optDuration * 30);
  const gracePeriodEnd = addDays(optEnd, 60);
  const unemploymentLimit = session.visaType === "STEM OPT" ? 150 : 90;

  // 1. Grace Period Expiration Alerts
  const daysUntilGracePeriodEnd = differenceInDays(gracePeriodEnd, today);
  if (daysUntilGracePeriodEnd <= 30 && daysUntilGracePeriodEnd > 0) {
    if ([30, 14, 7, 3, 1].includes(daysUntilGracePeriodEnd)) {
      reminders.push({
        type: "grace-period",
        priority: daysUntilGracePeriodEnd <= 7 ? "high" : "medium",
        title: `Grace Period Ending in ${daysUntilGracePeriodEnd} Days`,
        message: `Your grace period will end on ${format(gracePeriodEnd, "MMMM d, yyyy")}. You must depart the U.S. or change status before this date.`,
        daysUntil: daysUntilGracePeriodEnd,
        actionRequired: [
          "Confirm departure plans or status change application",
          "Consult with your DSO about your options",
          "Ensure all documents are in order",
        ],
      });
    }
  }

  // 2. OPT Expiration Warnings
  const daysUntilOptEnd = differenceInDays(optEnd, today);
  if (daysUntilOptEnd <= 90 && daysUntilOptEnd > 0) {
    if ([90, 60, 30, 14].includes(daysUntilOptEnd)) {
      reminders.push({
        type: "opt-expiration",
        priority: daysUntilOptEnd <= 30 ? "high" : "medium",
        title: `OPT Expiring in ${daysUntilOptEnd} Days`,
        message: `Your OPT authorization will end on ${format(optEnd, "MMMM d, yyyy")}. Plan ahead for status transitions or extensions.`,
        daysUntil: daysUntilOptEnd,
        actionRequired: [
          "Check STEM OPT extension eligibility (if applicable)",
          "Explore H-1B or other visa options",
          "Consult with your DSO about next steps",
          "Update your resume and job search if needed",
        ],
      });
    }
  }

  // 3. Unemployment Day Tracking
  const unemploymentPercentage = (session.unemploymentDaysUsed / unemploymentLimit) * 100;
  if (unemploymentPercentage >= 70) {
    const daysRemaining = unemploymentLimit - session.unemploymentDaysUsed;
    let priority: "high" | "medium" | "low" = "low";
    if (unemploymentPercentage >= 95) priority = "high";
    else if (unemploymentPercentage >= 85) priority = "medium";

    reminders.push({
      type: "unemployment-warning",
      priority,
      title: `Unemployment Days: ${session.unemploymentDaysUsed}/${unemploymentLimit}`,
      message: `You have used ${session.unemploymentDaysUsed} of ${unemploymentLimit} allowed unemployment days (${unemploymentPercentage.toFixed(1)}%). Only ${daysRemaining} days remaining.`,
      actionRequired: [
        "Actively search for employment opportunities",
        "Document all job search activities",
        "Report any employment changes to your DSO within 10 days",
        "Consider consulting with your DSO if you're having difficulty finding work",
      ],
    });
  }

  // 4. STEM Extension Deadline (F-1 OPT only)
  if (session.visaType === "F-1 OPT" && daysUntilOptEnd <= 90 && daysUntilOptEnd > 0) {
    reminders.push({
      type: "stem-extension",
      priority: "medium",
      title: "STEM OPT Extension Application Window Open",
      message: `You can now apply for STEM OPT extension. Your current OPT ends on ${format(optEnd, "MMMM d, yyyy")}.`,
      daysUntil: daysUntilOptEnd,
      actionRequired: [
        "Verify your degree is STEM-designated",
        "Ensure your employer is enrolled in E-Verify",
        "Prepare Form I-983 (Training Plan)",
        "Submit application to your DSO before OPT expires",
      ],
    });
  }

  // 5. Job Loss Reporting Reminder
  if (session.jobLossDate) {
    const daysSinceJobLoss = differenceInDays(today, parseISO(session.jobLossDate));
    if ([5, 8, 10].includes(daysSinceJobLoss)) {
      reminders.push({
        type: "job-loss-reporting",
        priority: daysSinceJobLoss >= 8 ? "high" : "medium",
        title: `Job Loss Reporting Deadline: Day ${daysSinceJobLoss}/10`,
        message: `You must report your job loss to your DSO within 10 business days. ${10 - daysSinceJobLoss} days remaining.`,
        actionRequired: [
          "Contact your DSO immediately to report employment termination",
          "Update your SEVIS information",
          "Begin job search and document activities",
        ],
      });
    }
  }

  return reminders;
}

/**
 * Send reminders via SNS
 */
async function sendReminders(email: string, reminders: Reminder[]) {
  // Sort by priority
  const sortedReminders = reminders.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  // Format email
  const subject = `OPT Compliance Reminder: ${sortedReminders.length} Alert${sortedReminders.length > 1 ? "s" : ""}`;
  
  let message = `Hello,\n\nYou have ${sortedReminders.length} compliance reminder${sortedReminders.length > 1 ? "s" : ""} for your OPT status:\n\n`;
  
  sortedReminders.forEach((reminder, index) => {
    const priorityEmoji = reminder.priority === "high" ? "🚨" : reminder.priority === "medium" ? "⚠️" : "ℹ️";
    message += `${priorityEmoji} ${index + 1}. ${reminder.title}\n`;
    message += `${reminder.message}\n\n`;
    message += `Action Required:\n`;
    reminder.actionRequired.forEach((action) => {
      message += `  • ${action}\n`;
    });
    message += `\n`;
  });

  message += `---\n`;
  message += `This is an automated reminder from OPT Compliance Copilot.\n`;
  message += `For personalized guidance, always consult your Designated School Official (DSO).\n\n`;
  message += `To manage your notification preferences, visit: [Your App URL]\n`;

  // Send via SNS
  try {
    await snsClient.send(
      new PublishCommand({
        TopicArn: SNS_TOPIC_ARN,
        Subject: subject,
        Message: message,
        MessageAttributes: {
          email: {
            DataType: "String",
            StringValue: email,
          },
        },
      })
    );
    console.log(`Sent reminders to ${email}`);
  } catch (error) {
    console.error(`Failed to send reminders to ${email}:`, error);
  }
}
```

---

## Step 3: Create SNS Topic for Notifications

### Using AWS Console:

1. Go to **SNS Console** → **Topics** → **Create topic**
2. **Type**: Standard
3. **Name**: `opt-compliance-reminders`
4. Click **Create topic**
5. Copy the **ARN** (you'll need this for Lambda)

### Subscribe Email Addresses:

1. Click on your topic
2. Click **Create subscription**
3. **Protocol**: Email
4. **Endpoint**: Your email address
5. Click **Create subscription**
6. Check your email and confirm subscription

---

## Step 4: Create EventBridge Rule

### Using AWS Console:

1. Go to **EventBridge Console** → **Rules** → **Create rule**
2. **Name**: `opt-daily-reminder-check`
3. **Description**: Daily check for OPT compliance reminders
4. **Event bus**: default
5. **Rule type**: Schedule
6. **Schedule pattern**: Cron expression
7. **Cron expression**: `0 13 * * ? *` (9 AM EST = 1 PM UTC)
8. Click **Next**
9. **Target**: Lambda function
10. **Function**: `opt-reminder-checker`
11. Click **Next** → **Next** → **Create rule**

---

## Step 5: Update Session Storage to Include Email

### Modify `lambda/handler-with-dynamodb.ts`:

Add email field to session storage:

```typescript
// In timelineHandler, add email parameter
const sessionData = {
  sessionId,
  email: input.email || null, // Add this
  visaType: input.visaType,
  optStartDate: input.optStartDate,
  // ... rest of fields
};
```

### Update Frontend to Collect Email:

Add email input to `public/index.html`:

```html
<div class="form-group">
  <label for="user-email">Email (Optional - for reminders)</label>
  <input type="email" id="user-email" placeholder="your.email@example.com">
  <small>Receive automated compliance deadline reminders</small>
</div>
```

---

## Step 6: Deploy Lambda Function

### Compile TypeScript:

```bash
cd lambda
npm install date-fns @aws-sdk/client-sns
npx tsc reminder-checker.ts --skipLibCheck
```

### Create Lambda Function:

1. Go to **Lambda Console** → **Create function**
2. **Function name**: `opt-reminder-checker`
3. **Runtime**: Node.js 20.x
4. Click **Create function**
5. Upload ZIP of `lambda/` folder
6. **Handler**: `reminder-checker.handler`
7. **Timeout**: 60 seconds
8. **Memory**: 256 MB
9. **Environment variables**:
   - `SNS_TOPIC_ARN`: Your SNS topic ARN

### Add IAM Permissions:

Add this policy to Lambda execution role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:GetItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:us-east-1:*:table/opt-compliance-sessions",
        "arn:aws:dynamodb:us-east-1:*:table/opt-notification-preferences"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "sns:Publish"
      ],
      "Resource": "arn:aws:sns:us-east-1:*:opt-compliance-reminders"
    }
  ]
}
```

---

## Step 7: Test the System

### Manual Test:

1. Go to Lambda Console → `opt-reminder-checker`
2. Click **Test**
3. Create test event (empty JSON: `{}`)
4. Click **Test**
5. Check CloudWatch Logs for output
6. Check your email for notifications

### Test with Real Data:

1. Create a session with email via Timeline Generator
2. Manually trigger the Lambda
3. Verify email received

---

## Cost Estimate

- **EventBridge**: $1/million events = ~$0.03/month (daily triggers)
- **Lambda**: Free tier covers this easily
- **SNS**: $0.50 per 1M requests = ~$0.015/month (100 users)
- **DynamoDB**: Covered by free tier

**Total: ~$0.05/month** (essentially free!)

---

## Next Steps

1. ✅ Create DynamoDB tables
2. ✅ Create SNS topic
3. ✅ Create Lambda function
4. ✅ Create EventBridge rule
5. ✅ Add email collection to frontend
6. ✅ Test with sample data
7. ✅ Monitor CloudWatch Logs

Done! Your users will now receive proactive compliance reminders. 🎉
