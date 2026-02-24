/**
 * Usage Tracker for Bedrock API Calls
 * Tracks daily/monthly usage to control costs
 */

import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
  UpdateItemCommand,
} from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const TABLE_NAME = "opt-ai-usage";

// Usage limits (adjust these as needed)
const LIMITS = {
  DAILY_REQUESTS: 100,      // Max 100 AI requests per day
  MONTHLY_REQUESTS: 2000,   // Max 2000 AI requests per month
  DAILY_TOKENS: 100000,     // Max 100k tokens per day
  MONTHLY_TOKENS: 2000000,  // Max 2M tokens per month
};

interface UsageRecord {
  period: string;           // "daily:2024-12-15" or "monthly:2024-12"
  requestCount: number;
  tokenCount: number;
  lastUpdated: string;
  ttl: number;
}

/**
 * Get current usage for a period
 */
async function getUsage(period: string): Promise<UsageRecord | null> {
  try {
    const response = await client.send(
      new GetItemCommand({
        TableName: TABLE_NAME,
        Key: {
          period: { S: period },
        },
      })
    );

    if (!response.Item) {
      return null;
    }

    return {
      period: response.Item.period.S!,
      requestCount: parseInt(response.Item.requestCount.N || "0"),
      tokenCount: parseInt(response.Item.tokenCount.N || "0"),
      lastUpdated: response.Item.lastUpdated.S!,
      ttl: parseInt(response.Item.ttl.N || "0"),
    };
  } catch (error) {
    console.error("Error getting usage:", error);
    return null;
  }
}

/**
 * Increment usage counters
 */
async function incrementUsage(
  period: string,
  tokens: number,
  ttlDays: number
): Promise<void> {
  const ttl = Math.floor(Date.now() / 1000) + ttlDays * 24 * 60 * 60;

  try {
    await client.send(
      new UpdateItemCommand({
        TableName: TABLE_NAME,
        Key: {
          period: { S: period },
        },
        UpdateExpression:
          "ADD requestCount :one, tokenCount :tokens SET lastUpdated = :now, #ttl = :ttl",
        ExpressionAttributeNames: {
          "#ttl": "ttl",
        },
        ExpressionAttributeValues: {
          ":one": { N: "1" },
          ":tokens": { N: tokens.toString() },
          ":now": { S: new Date().toISOString() },
          ":ttl": { N: ttl.toString() },
        },
      })
    );
  } catch (error) {
    // If item doesn't exist, create it
    if ((error as any).name === "ValidationException") {
      await client.send(
        new PutItemCommand({
          TableName: TABLE_NAME,
          Item: {
            period: { S: period },
            requestCount: { N: "1" },
            tokenCount: { N: tokens.toString() },
            lastUpdated: { S: new Date().toISOString() },
            ttl: { N: ttl.toString() },
          },
        })
      );
    } else {
      throw error;
    }
  }
}

/**
 * Check if usage is within limits
 */
export async function checkUsageLimits(): Promise<{
  allowed: boolean;
  reason?: string;
  usage?: {
    daily: UsageRecord | null;
    monthly: UsageRecord | null;
  };
}> {
  const now = new Date();
  const dailyPeriod = `daily:${now.toISOString().split("T")[0]}`; // "daily:2024-12-15"
  const monthlyPeriod = `monthly:${now.toISOString().slice(0, 7)}`; // "monthly:2024-12"

  const [dailyUsage, monthlyUsage] = await Promise.all([
    getUsage(dailyPeriod),
    getUsage(monthlyPeriod),
  ]);

  // Check daily request limit
  if (dailyUsage && dailyUsage.requestCount >= LIMITS.DAILY_REQUESTS) {
    return {
      allowed: false,
      reason: `Daily request limit reached (${LIMITS.DAILY_REQUESTS} requests). Try again tomorrow.`,
      usage: { daily: dailyUsage, monthly: monthlyUsage },
    };
  }

  // Check monthly request limit
  if (monthlyUsage && monthlyUsage.requestCount >= LIMITS.MONTHLY_REQUESTS) {
    return {
      allowed: false,
      reason: `Monthly request limit reached (${LIMITS.MONTHLY_REQUESTS} requests). Try again next month.`,
      usage: { daily: dailyUsage, monthly: monthlyUsage },
    };
  }

  // Check daily token limit
  if (dailyUsage && dailyUsage.tokenCount >= LIMITS.DAILY_TOKENS) {
    return {
      allowed: false,
      reason: `Daily token limit reached (${LIMITS.DAILY_TOKENS} tokens). Try again tomorrow.`,
      usage: { daily: dailyUsage, monthly: monthlyUsage },
    };
  }

  // Check monthly token limit
  if (monthlyUsage && monthlyUsage.tokenCount >= LIMITS.MONTHLY_TOKENS) {
    return {
      allowed: false,
      reason: `Monthly token limit reached (${LIMITS.MONTHLY_TOKENS} tokens). Try again next month.`,
      usage: { daily: dailyUsage, monthly: monthlyUsage },
    };
  }

  return {
    allowed: true,
    usage: { daily: dailyUsage, monthly: monthlyUsage },
  };
}

/**
 * Track usage after successful API call
 */
export async function trackUsage(inputTokens: number, outputTokens: number): Promise<void> {
  const now = new Date();
  const dailyPeriod = `daily:${now.toISOString().split("T")[0]}`;
  const monthlyPeriod = `monthly:${now.toISOString().slice(0, 7)}`;
  const totalTokens = inputTokens + outputTokens;

  await Promise.all([
    incrementUsage(dailyPeriod, totalTokens, 2), // TTL: 2 days
    incrementUsage(monthlyPeriod, totalTokens, 35), // TTL: 35 days
  ]);
}

/**
 * Get current usage stats (for admin/monitoring)
 */
export async function getUsageStats(): Promise<{
  daily: UsageRecord | null;
  monthly: UsageRecord | null;
  limits: typeof LIMITS;
}> {
  const now = new Date();
  const dailyPeriod = `daily:${now.toISOString().split("T")[0]}`;
  const monthlyPeriod = `monthly:${now.toISOString().slice(0, 7)}`;

  const [dailyUsage, monthlyUsage] = await Promise.all([
    getUsage(dailyPeriod),
    getUsage(monthlyPeriod),
  ]);

  return {
    daily: dailyUsage,
    monthly: monthlyUsage,
    limits: LIMITS,
  };
}
