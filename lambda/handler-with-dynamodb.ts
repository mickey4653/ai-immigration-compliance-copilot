/**
 * Lambda Handlers with DynamoDB Integration
 * Enhanced version with session persistence
 */

import { generateTimeline } from './index';
import { analyzeScenarios } from './scenario-analyzer';
import { calculateSimulation } from './simulator-engine';
import {
  saveSession,
  getSession,
  updateSession,
  generateTTL,
  SessionData,
} from './dynamodb-client';
import { randomUUID } from 'crypto';

/**
 * Timeline Handler with DynamoDB
 */
export const timelineHandler = async (event: any) => {
  try {
    const body = event.body ? JSON.parse(event.body) : event;
    
    // Generate sessionId if not provided
    const sessionId = body.sessionId || randomUUID();
    
    // Calculate timeline
    const result = generateTimeline(body);
    
    // Check if result is an error
    if (!result.success) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify(result),
      };
    }
    
    // Save to DynamoDB
    const sessionData: SessionData = {
      sessionId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ttl: generateTTL(),
      visaType: body.visaType,
      optStartDate: body.optStartDate,
      currentDate: body.currentDate,
      unemploymentDaysUsed: body.unemploymentDaysUsed,
      jobLossDate: body.jobLossDate || null,
      timeline: result.output,
      riskLevel: result.status || 'Unknown',
    };
    
    await saveSession(sessionData);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify({
        ...result,
        sessionId, // Return sessionId to client
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};

/**
 * Scenario Handler with DynamoDB
 */
export const scenarioHandler = async (event: any) => {
  try {
    const body = event.body ? JSON.parse(event.body) : event;
    
    // Generate sessionId if not provided
    const sessionId = body.sessionId || randomUUID();
    
    // Calculate scenarios
    const result = analyzeScenarios(body);
    
    // Check if result is an error
    if (!result.success) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify(result),
      };
    }
    
    // Check if session exists
    const existingSession = await getSession(sessionId);
    
    if (existingSession) {
      // Update existing session
      await updateSession(sessionId, {
        riskLevel: result.scenarioAnalysis.scenarios[0]?.riskLevel || 'Unknown',
        scenarios: result.scenarioAnalysis,
      });
    } else {
      // Create new session
      const sessionData: SessionData = {
        sessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ttl: generateTTL(),
        visaType: body.visaType,
        optStartDate: body.optStartDate,
        currentDate: body.currentDate,
        unemploymentDaysUsed: body.unemploymentDaysUsed,
        jobLossDate: body.jobLossDate || null,
        scenarios: result.scenarioAnalysis,
        riskLevel: result.scenarioAnalysis.scenarios[0]?.riskLevel || 'Unknown',
      };
      
      await saveSession(sessionData);
    }
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify({
        ...result,
        sessionId,
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};

/**
 * Simulator Handler with DynamoDB
 */
export const simulatorHandler = async (event: any) => {
  try {
    const body = event.body ? JSON.parse(event.body) : event;
    
    // Generate sessionId if not provided
    const sessionId = body.sessionId || randomUUID();
    
    // Calculate simulation
    const result = calculateSimulation(body);
    
    // Check if result has errors
    if ('errors' in result) {
      return {
        statusCode: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify(result),
      };
    }
    
    // Check if session exists
    const existingSession = await getSession(sessionId);
    
    if (existingSession) {
      // Update existing session
      await updateSession(sessionId, {
        riskLevel: result.riskLevel,
        timeline: result.timeline,
        scenarios: result.scenarios,
        primaryScenario: result.primaryScenario,
      });
    } else {
      // Create new session
      const sessionData: SessionData = {
        sessionId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ttl: generateTTL(),
        visaType: body.visaType,
        optStartDate: body.optStartDate,
        currentDate: body.currentDate,
        unemploymentDaysUsed: body.unemploymentDaysUsed,
        jobLossDate: body.jobLossDate || null,
        riskLevel: result.riskLevel,
        timeline: result.timeline,
        scenarios: result.scenarios,
        primaryScenario: result.primaryScenario,
      };
      
      await saveSession(sessionData);
    }
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify({
        ...result,
        sessionId,
      }),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};

/**
 * Get Session Handler - Retrieve previous session
 */
export const getSessionHandler = async (event: any) => {
  try {
    const sessionId = event.pathParameters?.sessionId || event.sessionId;
    
    if (!sessionId) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'sessionId is required' }),
      };
    }
    
    const session = await getSession(sessionId);
    
    if (!session) {
      return {
        statusCode: 404,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Session not found' }),
      };
    }
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: JSON.stringify(session),
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ error: (error as Error).message }),
    };
  }
};
