/**
 * DynamoDB Client for OPT Compliance Sessions
 * AWS SDK v3 implementation
 */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

// Initialize DynamoDB client
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
});

// Create Document Client for easier JSON handling
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "opt-compliance-sessions";

/**
 * Session data structure
 */
export interface SessionData {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  ttl: number;
  visaType: string;
  optStartDate: string;
  currentDate: string;
  unemploymentDaysUsed: number;
  jobLossDate?: string | null;
  riskLevel?: string;
  timeline?: any;
  scenarios?: any;
  primaryScenario?: any;
}

/**
 * Save a new session to DynamoDB
 */
export async function saveSession(data: SessionData): Promise<void> {
  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: data,
  });

  await docClient.send(command);
}

/**
 * Retrieve a session from DynamoDB
 */
export async function getSession(sessionId: string): Promise<SessionData | null> {
  const command = new GetCommand({
    TableName: TABLE_NAME,
    Key: { sessionId },
  });

  const response = await docClient.send(command);
  return response.Item as SessionData | null;
}

/**
 * Update an existing session with new results
 */
export async function updateSession(
  sessionId: string,
  updates: Partial<SessionData>
): Promise<void> {
  const now = new Date().toISOString();
  
  const command = new UpdateCommand({
    TableName: TABLE_NAME,
    Key: { sessionId },
    UpdateExpression: "SET updatedAt = :updatedAt, #rl = :riskLevel, #tl = :timeline, #sc = :scenarios, #ps = :primaryScenario",
    ExpressionAttributeNames: {
      "#rl": "riskLevel",
      "#tl": "timeline",
      "#sc": "scenarios",
      "#ps": "primaryScenario",
    },
    ExpressionAttributeValues: {
      ":updatedAt": now,
      ":riskLevel": updates.riskLevel,
      ":timeline": updates.timeline,
      ":scenarios": updates.scenarios,
      ":primaryScenario": updates.primaryScenario,
    },
  });

  await docClient.send(command);
}

/**
 * Generate TTL timestamp (30 days from now)
 */
export function generateTTL(): number {
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return Math.floor((now + thirtyDays) / 1000);
}
