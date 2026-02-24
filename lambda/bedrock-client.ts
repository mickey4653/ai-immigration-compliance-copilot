/**
 * Amazon Bedrock Client for AI-Powered Compliance Explanations
 * Uses Claude 3 Haiku for cost-effective, fast responses
 */

import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";

// Initialize Bedrock client
const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
});

// Model ID - Claude 3 Haiku (fast and cost-effective)
const MODEL_ID = "anthropic.claude-3-haiku-20240307-v1:0";

/**
 * System prompt with safety guardrails
 */
const SYSTEM_PROMPT = `You are an educational assistant helping international students understand F-1 OPT and STEM OPT compliance requirements.

CRITICAL RULES:
1. You provide EDUCATIONAL INFORMATION ONLY - never legal advice
2. Always remind users to consult their DSO or immigration attorney
3. Explain regulations clearly but emphasize you cannot interpret individual cases
4. Use simple, clear language avoiding legal jargon when possible
5. If asked for legal advice, politely decline and redirect to proper authorities

Your role is to:
- Explain OPT/STEM OPT rules and timelines in plain language
- Help users understand compliance requirements
- Clarify what different scenarios might mean educationally
- Provide context about immigration regulations

You must NOT:
- Give legal advice or case-specific recommendations
- Interpret USCIS decisions or predict outcomes
- Advise on specific actions without DSO consultation
- Make guarantees about immigration status or applications`;

/**
 * Generate AI explanation for a scenario
 */
export async function generateExplanation(
  userQuestion: string,
  context: {
    visaType: string;
    riskLevel?: string;
    timeline?: any;
    scenario?: any;
  }
): Promise<{ text: string; usage: { input_tokens: number; output_tokens: number } }> {
  const contextInfo = `
User Context:
- Visa Type: ${context.visaType}
${context.riskLevel ? `- Current Risk Level: ${context.riskLevel}` : ""}
${context.timeline ? `- Timeline: ${JSON.stringify(context.timeline, null, 2)}` : ""}
${context.scenario ? `- Scenario: ${JSON.stringify(context.scenario, null, 2)}` : ""}
`;

  const prompt = `${contextInfo}

User Question: ${userQuestion}

Provide a clear, educational explanation. Remember to:
1. Start with a brief, direct answer
2. Explain the relevant regulations
3. Remind the user this is educational information only
4. Suggest consulting their DSO for case-specific guidance`;

  try {
    const response = await client.send(
      new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
          anthropic_version: "bedrock-2023-05-31",
          max_tokens: 1000,
          temperature: 0.7,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      })
    );

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    
    // Return both text and usage stats
    return {
      text: responseBody.content[0].text,
      usage: responseBody.usage || { input_tokens: 0, output_tokens: 0 },
    };
  } catch (error) {
    console.error("Bedrock API Error:", error);
    throw new Error("Failed to generate AI explanation");
  }
}

/**
 * Generate natural language explanation of risk assessment
 */
export async function explainRiskAssessment(
  riskLevel: string,
  scenario: any,
  timeline: any
): Promise<{ text: string; usage: { input_tokens: number; output_tokens: number } }> {
  const prompt = `Explain this OPT compliance situation in simple, clear language:

Risk Level: ${riskLevel}
Scenario: ${scenario.title}
Description: ${scenario.description}
Timeline Projection: ${scenario.timelineProjection || "N/A"}

Provide:
1. What this risk level means in practical terms
2. Why this situation has this risk level
3. What students should understand about this scenario
4. Reminder to consult DSO for personalized guidance

Keep it concise (3-4 paragraphs) and educational.`;

  try {
    const response = await client.send(
      new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
          anthropic_version: "bedrock-2023-05-31",
          max_tokens: 800,
          temperature: 0.7,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      })
    );

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    return {
      text: responseBody.content[0].text,
      usage: responseBody.usage || { input_tokens: 0, output_tokens: 0 },
    };
  } catch (error) {
    console.error("Bedrock API Error:", error);
    throw new Error("Failed to generate risk explanation");
  }
}

/**
 * Answer "what-if" questions about OPT compliance
 */
export async function answerWhatIfQuestion(
  question: string,
  userContext: {
    visaType: string;
    optStartDate: string;
    currentDate: string;
    unemploymentDaysUsed: number;
  }
): Promise<{ text: string; usage: { input_tokens: number; output_tokens: number } }> {
  const prompt = `A student on ${userContext.visaType} is asking a "what-if" question about their OPT compliance.

Their Current Situation:
- OPT Start Date: ${userContext.optStartDate}
- Current Date: ${userContext.currentDate}
- Unemployment Days Used: ${userContext.unemploymentDaysUsed}

Their Question: ${question}

Provide an educational response that:
1. Explains what generally happens in this scenario
2. References relevant OPT regulations
3. Clarifies any common misconceptions
4. Emphasizes the need to consult their DSO for their specific case
5. Avoids giving legal advice or case-specific recommendations

Keep it practical and easy to understand.`;

  try {
    const response = await client.send(
      new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
          anthropic_version: "bedrock-2023-05-31",
          max_tokens: 1000,
          temperature: 0.7,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        }),
      })
    );

    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    return {
      text: responseBody.content[0].text,
      usage: responseBody.usage || { input_tokens: 0, output_tokens: 0 },
    };
  } catch (error) {
    console.error("Bedrock API Error:", error);
    throw new Error("Failed to answer question");
  }
}
