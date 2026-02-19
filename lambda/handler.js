const { generateTimeline } = require('./index');
const { analyzeScenarios } = require('./scenario-analyzer');
const { calculateSimulation } = require('./simulator-engine');

exports.timelineHandler = async (event) => {
  try {
    // Handle both API Gateway format and direct invocation
    const body = event.body ? JSON.parse(event.body) : event;
    const result = generateTimeline(body);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: JSON.stringify(result)
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: error.message })
    };
  }
};

exports.scenarioHandler = async (event) => {
  try {
    // Handle both API Gateway format and direct invocation
    const body = event.body ? JSON.parse(event.body) : event;
    const result = analyzeScenarios(body);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: JSON.stringify(result)
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: error.message })
    };
  }
};

exports.simulatorHandler = async (event) => {
  try {
    // Handle both API Gateway format and direct invocation
    const body = event.body ? JSON.parse(event.body) : event;
    const result = calculateSimulation(body);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: JSON.stringify(result)
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({ error: error.message })
    };
  }
};
