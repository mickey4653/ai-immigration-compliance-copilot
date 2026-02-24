import { TimelineInput } from '../src/index';

// API Configuration
const API_URL = 'https://4gvdvzs1cd.execute-api.us-east-1.amazonaws.com/prod'; // Replace with your actual API Gateway URL

// API Functions
async function generateTimeline(input: TimelineInput) {
  try {
    const response = await fetch(`${API_URL}/timeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    
    if (!response.ok) {
      throw new Error('Timeline API request failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Timeline API Error:', error);
    throw error;
  }
}

async function analyzeScenarios(input: TimelineInput) {
  try {
    const response = await fetch(`${API_URL}/scenarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    
    if (!response.ok) {
      throw new Error('Scenarios API request failed');
    }
    
    const data = await response.json();
    
    // Check if response is wrapped in API Gateway format
    if (data.body && typeof data.body === 'string') {
      return JSON.parse(data.body);
    }
    
    return data;
  } catch (error) {
    console.error('Scenarios API Error:', error);
    throw error;
  }
}

// Demo scenarios
const demoScenarios: Record<string, TimelineInput> = {
  'active-f1': {
    visaType: 'F-1 OPT',
    optStartDate: '2024-06-01',
    currentDate: '2024-12-15',
    unemploymentDaysUsed: 30
  },
  'stem-risk': {
    visaType: 'STEM OPT',
    optStartDate: '2023-06-01',
    currentDate: '2024-12-15',
    unemploymentDaysUsed: 125
  },
  'grace-period': {
    visaType: 'F-1 OPT',
    optStartDate: '2023-06-01',
    currentDate: '2024-06-15',
    unemploymentDaysUsed: 45
  },
  'pre-opt': {
    visaType: 'F-1 OPT',
    optStartDate: '2025-06-01',
    currentDate: '2025-05-01',
    unemploymentDaysUsed: 0
  },
  'invalid': {
    visaType: 'H-1B' as any,
    optStartDate: '2024-13-01',
    currentDate: '2024-05-01',
    unemploymentDaysUsed: -10
  }
};

// Get form elements
const form = document.getElementById('timeline-form') as HTMLFormElement;
const visaTypeInput = document.getElementById('visa-type') as HTMLSelectElement;
const optStartDateInput = document.getElementById('opt-start-date') as HTMLInputElement;
const currentDateInput = document.getElementById('current-date') as HTMLInputElement;
const unemploymentDaysInput = document.getElementById('unemployment-days') as HTMLInputElement;

// Get output elements
const outputSection = document.getElementById('output-section') as HTMLElement;
const scenarioSection = document.getElementById('scenario-section') as HTMLElement;
const errorSection = document.getElementById('error-section') as HTMLElement;
const timelineSummary = document.getElementById('timeline-summary') as HTMLElement;
const currentStatus = document.getElementById('current-status') as HTMLElement;
const unemploymentStatus = document.getElementById('unemployment-status') as HTMLElement;
const riskCard = document.getElementById('risk-card') as HTMLElement;
const riskIndicators = document.getElementById('risk-indicators') as HTMLElement;
const importantNotes = document.getElementById('important-notes') as HTMLElement;
const errorContent = document.getElementById('error-content') as HTMLElement;

// Get scenario elements
const scenarioSituation = document.getElementById('scenario-situation') as HTMLElement;
const scenariosContainer = document.getElementById('scenarios-container') as HTMLElement;
const scenarioDisclaimers = document.getElementById('scenario-disclaimers') as HTMLElement;

// Handle form submission
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const input: TimelineInput = {
    visaType: visaTypeInput.value as "F-1 OPT" | "STEM OPT",
    optStartDate: optStartDateInput.value,
    currentDate: currentDateInput.value,
    unemploymentDaysUsed: parseInt(unemploymentDaysInput.value, 10)
  };

  try {
    const result = await generateTimeline(input);
    let scenarioResult = await analyzeScenarios(input);
    
    // Unwrap if needed (backup in case API returns wrapped response)
    if (scenarioResult.body && typeof scenarioResult.body === 'string') {
      scenarioResult = JSON.parse(scenarioResult.body);
    }
    
    displayResult(result, scenarioResult);
  } catch (error) {
    console.error('Error:', error);
    displayError('Failed to connect to calculation service. Please try again.');
  }
});

// Handle demo scenario buttons
document.querySelectorAll('.btn-demo').forEach(button => {
  button.addEventListener('click', async () => {
    const scenario = button.getAttribute('data-scenario');
    if (scenario && demoScenarios[scenario]) {
      fillForm(demoScenarios[scenario]);
      
      // Auto-submit after a brief delay for visual feedback
      setTimeout(async () => {
        try {
          const result = await generateTimeline(demoScenarios[scenario]);
          const scenarioResult = await analyzeScenarios(demoScenarios[scenario]);
          displayResult(result, scenarioResult);
        } catch (error) {
          console.error('Error:', error);
          displayError('Failed to connect to calculation service. Please try again.');
        }
      }, 300);
    }
  });
});

// Fill form with demo data
function fillForm(data: TimelineInput) {
  visaTypeInput.value = data.visaType;
  optStartDateInput.value = data.optStartDate;
  currentDateInput.value = data.currentDate;
  unemploymentDaysInput.value = data.unemploymentDaysUsed.toString();
}

// Display result
function displayResult(result: any, scenarioResult: any) {
  if (result.success) {
    // Hide error section, show output sections
    errorSection.style.display = 'none';
    outputSection.style.display = 'block';
    scenarioSection.style.display = 'block';

    // Populate timeline output sections
    timelineSummary.textContent = result.output.timelineSummary;
    currentStatus.textContent = result.output.currentStatus;
    unemploymentStatus.textContent = result.output.unemploymentStatus;

    // Handle risk indicators
    if (result.output.riskIndicators.length > 0) {
      riskCard.style.display = 'block';
      riskIndicators.textContent = result.output.riskIndicators.join('\n\n');
    } else {
      riskCard.style.display = 'none';
    }

    // Handle important notes
    importantNotes.textContent = result.output.importantNotes.join('\n\n');

    // Populate scenario analysis if available
    if (scenarioResult.success) {
      displayScenarioAnalysis(scenarioResult.scenarioAnalysis);
    }

    // Scroll to output
    outputSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    // Hide output sections, show error section
    outputSection.style.display = 'none';
    scenarioSection.style.display = 'none';
    errorSection.style.display = 'block';

    // Populate error content
    const errorMessages = result.errors
      .map((err: any) => `❌ ${err.field}: ${err.message}`)
      .join('\n');
    errorContent.textContent = errorMessages;

    // Scroll to error
    errorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Display scenario analysis
function displayScenarioAnalysis(analysis: any) {
  // Display current situation with special formatting for Pre-OPT tip
  const situationText = analysis.currentSituation;
  scenarioSituation.innerHTML = formatTextWithTip(situationText);

  // Clear and populate scenarios
  scenariosContainer.innerHTML = '';
  
  analysis.scenarios.forEach((scenario: any) => {
    const scenarioCard = createScenarioCard(scenario);
    scenariosContainer.appendChild(scenarioCard);
  });

  // Display disclaimers
  scenarioDisclaimers.textContent = analysis.disclaimers.join('\n\n');
}

// Format text with special handling for tips
function formatTextWithTip(text: string): string {
  // Check if text contains a tip
  if (text.includes('💡 TIP:')) {
    const parts = text.split('💡 TIP:');
    const mainText = parts[0].trim();
    const tipText = parts[1].trim();
    
    return `<div class="situation-text">${escapeHtml(mainText)}</div>
            <div class="tip-box">
              <div class="tip-icon">💡</div>
              <div class="tip-content">
                <strong>TIP:</strong> ${escapeHtml(tipText)}
              </div>
            </div>`;
  }
  
  return `<div class="situation-text">${escapeHtml(text)}</div>`;
}

// Create scenario card
function createScenarioCard(scenario: any): HTMLElement {
  const card = document.createElement('div');
  card.className = `output-card scenario-card scenario-${scenario.riskLevel.toLowerCase()}`;
  
  const riskEmoji = getRiskEmoji(scenario.riskLevel);
  
  let html = `
    <div class="scenario-header">
      <h3>${riskEmoji} ${escapeHtml(scenario.title)}</h3>
      <span class="risk-badge risk-${scenario.riskLevel.toLowerCase()}">${scenario.riskLevel} Risk</span>
    </div>
    <div class="scenario-description">${escapeHtml(scenario.description)}</div>
  `;
  
  if (scenario.timelineProjection) {
    html += `
      <div class="scenario-projection">
        <strong>📅 Timeline Projection:</strong><br>
        ${escapeHtml(scenario.timelineProjection)}
      </div>
    `;
  }
  
  html += `
    <div class="scenario-actions">
      <strong>✓ Recommended Actions:</strong>
      <ol>
        ${scenario.recommendedActions.map((action: string) => 
          `<li>${escapeHtml(action)}</li>`
        ).join('')}
      </ol>
    </div>
  `;
  
  card.innerHTML = html;
  return card;
}

// Get risk emoji
function getRiskEmoji(riskLevel: string): string {
  switch (riskLevel) {
    case 'High': return '🚨';
    case 'Medium': return '⚠️';
    case 'Low': return '✅';
    default: return 'ℹ️';
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Set current date as default
const today = new Date().toISOString().split('T')[0];
currentDateInput.value = today;

// Display API error
function displayError(message: string) {
  outputSection.style.display = 'none';
  scenarioSection.style.display = 'none';
  errorSection.style.display = 'block';
  
  const errorContent = document.getElementById('error-content') as HTMLElement;
  errorContent.textContent = `❌ ${message}`;
  
  errorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
