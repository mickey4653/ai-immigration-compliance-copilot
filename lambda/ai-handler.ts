/**
 * Lambda Handler for AI-Powered Compliance Explanations
 * Integrates Amazon Bedrock with existing compliance logic
 */

import {
  generateExplanation,
  explainRiskAssessment,
  answerWhatIfQuestion,
} from "./bedrock-client";
import { checkUsageLimits, trackUsage } from "./usage-tracker";

/**
 * AI Explanation Handler - Explains risk assessments in natural language
 */
export const explainHandler = async (event: any) => {
  try {
    // Check usage limits first
    const usageCheck = await checkUsageLimits();
    if (!usageCheck.allowed) {
      return {
        statusCode: 429, // Too Many Requests
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "Usage limit exceeded",
          message: usageCheck.reason,
          usage: usageCheck.usage,
        }),
      };
    }

    const body = event.body ? JSON.parse(event.body) : event;

    const { riskLevel, scenario, timeline } = body;

    if (!riskLevel || !scenario) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "riskLevel and scenario are required",
        }),
      };
    }

    const result = await explainRiskAssessment(
      riskLevel,
      scenario,
      timeline
    );

    // Track usage after successful call
    await trackUsage(result.usage.input_tokens, result.usage.output_tokens);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
      body: JSON.stringify({
        success: true,
        explanation: result.text,
        disclaimer:
          "This is educational information only. Always consult your DSO or immigration attorney for case-specific guidance.",
      }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};

/**
 * What-If Chat Handler - Answers conversational questions
 */
export const chatHandler = async (event: any) => {
  try {
    // Check usage limits first
    const usageCheck = await checkUsageLimits();
    if (!usageCheck.allowed) {
      return {
        statusCode: 429,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "Usage limit exceeded",
          message: usageCheck.reason,
          usage: usageCheck.usage,
        }),
      };
    }

    const body = event.body ? JSON.parse(event.body) : event;

    const { question, context } = body;

    if (!question || !context) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "question and context are required",
        }),
      };
    }

    // Validate context has required fields
    if (
      !context.visaType ||
      !context.optStartDate ||
      !context.currentDate ||
      context.unemploymentDaysUsed === undefined
    ) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error:
            "context must include visaType, optStartDate, currentDate, and unemploymentDaysUsed",
        }),
      };
    }

    const result = await answerWhatIfQuestion(question, context);

    // Track usage after successful call
    await trackUsage(result.usage.input_tokens, result.usage.output_tokens);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
      body: JSON.stringify({
        success: true,
        answer: result.text,
        disclaimer:
          "This is educational information only. Always consult your DSO or immigration attorney for case-specific guidance.",
      }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};

/**
 * General AI Assistant Handler - Flexible Q&A with context
 */
export const assistHandler = async (event: any) => {
  try {
    // Check usage limits first
    const usageCheck = await checkUsageLimits();
    if (!usageCheck.allowed) {
      return {
        statusCode: 429,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "Usage limit exceeded",
          message: usageCheck.reason,
          usage: usageCheck.usage,
        }),
      };
    }

    const body = event.body ? JSON.parse(event.body) : event;

    const { question, context } = body;

    if (!question) {
      return {
        statusCode: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
        body: JSON.stringify({
          error: "question is required",
        }),
      };
    }

    const result = await generateExplanation(question, context || {});

    // Track usage after successful call
    await trackUsage(result.usage.input_tokens, result.usage.output_tokens);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
      body: JSON.stringify({
        success: true,
        answer: result.text,
        disclaimer:
          "This is educational information only. Always consult your DSO or immigration attorney for case-specific guidance.",
      }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};
