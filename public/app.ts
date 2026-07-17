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
    
    let data = await response.json();
    
    // Unwrap API Gateway format if needed
    if (data.body && typeof data.body === 'string') {
      data = JSON.parse(data.body);
    }
    
    return data;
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

  // Save to localStorage
  saveToLocalStorage(input);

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
  // Capture current input at time of display
  const input: TimelineInput = {
    visaType: visaTypeInput.value as "F-1 OPT" | "STEM OPT",
    optStartDate: optStartDateInput.value,
    currentDate: currentDateInput.value,
    unemploymentDaysUsed: parseInt(unemploymentDaysInput.value, 10)
  };

  if (result.success) {
    // Hide error section, show output sections
    errorSection.style.display = 'none';
    outputSection.style.display = 'block';
    scenarioSection.style.display = 'block';

    // Populate timeline output sections
    timelineSummary.textContent = result.output.timelineSummary;
    currentStatus.textContent = result.output.currentStatus;
    unemploymentStatus.textContent = result.output.unemploymentStatus;

    // Render progress bars from timeline data
    renderProgressBars(result);

    // Add share button
    renderShareButton(input);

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

// Render share button
function renderShareButton(input: TimelineInput) {
  // Remove existing share button if any
  const existing = document.getElementById('share-btn-container');
  if (existing) existing.remove();

  const container = document.createElement('div');
  container.id = 'share-btn-container';
  container.style.cssText = `
    display: flex;
    justify-content: flex-end;
    margin-bottom: 16px;
  `;

  const btn = document.createElement('button');
  btn.style.cssText = `
    background: #1d4ed8;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 10px 20px;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background 0.2s;
  `;
  btn.innerHTML = '🔗 Share this scenario';
  btn.onmouseover = () => { btn.style.background = '#1e40af'; };
  btn.onmouseout = () => { btn.style.background = '#1d4ed8'; };
  btn.onclick = () => copyShareableUrl(input);

  container.appendChild(btn);

  // Insert before the output cards
  const outputContent = document.getElementById('output-content');
  if (outputContent) {
    outputSection.insertBefore(container, outputContent);
  }
}

// Render progress bars
function renderProgressBars(result: any) {
  const input: TimelineInput = {
    visaType: visaTypeInput.value as "F-1 OPT" | "STEM OPT",
    optStartDate: optStartDateInput.value,
    currentDate: currentDateInput.value,
    unemploymentDaysUsed: parseInt(unemploymentDaysInput.value, 10)
  };

  const optStart = new Date(input.optStartDate);
  const currentDate = new Date(input.currentDate);
  const totalMonths = input.visaType === 'STEM OPT' ? 36 : 12;
  const totalDays = totalMonths * 30;
  const unemploymentLimit = input.visaType === 'STEM OPT' ? 150 : 90;

  // OPT Period Progress
  const daysElapsed = Math.max(0, Math.floor((currentDate.getTime() - optStart.getTime()) / (1000 * 60 * 60 * 24)));
  const optPercent = Math.min(100, Math.round((daysElapsed / totalDays) * 100));
  const daysRemaining = Math.max(0, totalDays - daysElapsed);

  const optBar = document.getElementById('opt-progress-bar') as HTMLElement;
  const optText = document.getElementById('opt-progress-text') as HTMLElement;
  const optFooter = document.getElementById('opt-progress-footer') as HTMLElement;

  setTimeout(() => { optBar.style.width = `${optPercent}%`; }, 100);
  optText.textContent = `${optPercent}%`;
  optFooter.textContent = `${daysElapsed} days elapsed · ${daysRemaining} days remaining of ${totalDays} total`;

  if (optPercent >= 90) {
    optBar.className = 'progress-bar danger';
    optText.style.color = '#ef4444';
  } else if (optPercent >= 70) {
    optBar.className = 'progress-bar warning';
    optText.style.color = '#f59e0b';
  } else {
    optBar.className = 'progress-bar';
    optText.style.color = '#667eea';
  }

  // Unemployment Days Progress
  const unemploymentUsed = input.unemploymentDaysUsed;
  const unemploymentPercent = Math.min(100, Math.round((unemploymentUsed / unemploymentLimit) * 100));
  const unemploymentRemaining = Math.max(0, unemploymentLimit - unemploymentUsed);

  const unempBar = document.getElementById('unemployment-progress-bar') as HTMLElement;
  const unempText = document.getElementById('unemployment-progress-text') as HTMLElement;
  const unempFooter = document.getElementById('unemployment-progress-footer') as HTMLElement;

  setTimeout(() => { unempBar.style.width = `${unemploymentPercent}%`; }, 200);
  unempText.textContent = `${unemploymentPercent}%`;
  unempFooter.textContent = `${unemploymentUsed} days used · ${unemploymentRemaining} days remaining of ${unemploymentLimit} limit`;

  if (unemploymentPercent >= 90) {
    unempBar.className = 'progress-bar danger';
    unempText.style.color = '#ef4444';
  } else if (unemploymentPercent >= 70) {
    unempBar.className = 'progress-bar warning';
    unempText.style.color = '#f59e0b';
  } else {
    unempBar.className = 'progress-bar';
    unempText.style.color = '#667eea';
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

// LocalStorage key
const STORAGE_KEY = 'optCopilotLastInput';

// Save form inputs to localStorage
function saveToLocalStorage(input: TimelineInput) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
    showSavedToast();
  } catch (e) {
    // localStorage not available, silently ignore
  }
}

// Show a brief "Saved" toast notification
function showSavedToast() {
  // Remove existing toast if any
  const existing = document.getElementById('saved-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'saved-toast';
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #166534;
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;
  toast.textContent = '💾 Inputs saved';
  document.body.appendChild(toast);

  // Fade in
  setTimeout(() => { toast.style.opacity = '1'; }, 10);

  // Fade out and remove after 2.5 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Load saved inputs from localStorage
function loadFromLocalStorage(): TimelineInput | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    // Invalid JSON or localStorage not available
  }
  return null;
}

// Restore saved form inputs on page load
function restoreSavedInputs() {
  const saved = loadFromLocalStorage();
  if (saved) {
    visaTypeInput.value = saved.visaType || '';
    optStartDateInput.value = saved.optStartDate || '';
    // Always use today as the current date default
    currentDateInput.value = today;
    unemploymentDaysInput.value = saved.unemploymentDaysUsed?.toString() || '0';

    // Show a small banner to let user know their data was restored
    showRestoredBanner();
  }
}

// Show a subtle "restored" notification
function showRestoredBanner() {
  const banner = document.createElement('div');
  banner.id = 'restored-banner';
  banner.style.cssText = `
    background: #f0fdf4;
    border: 1px solid #86efac;
    border-radius: 8px;
    padding: 10px 16px;
    margin-bottom: 16px;
    font-size: 0.875rem;
    color: #166534;
    display: flex;
    justify-content: space-between;
    align-items: center;
  `;
  banner.innerHTML = `
    <span>✅ Your last inputs have been restored.</span>
    <button onclick="clearSavedInputs()" style="background:none;border:none;color:#166534;cursor:pointer;font-weight:600;font-size:0.875rem;">
      Clear
    </button>
  `;

  const form = document.getElementById('timeline-form');
  if (form) {
    form.insertBefore(banner, form.firstChild);
  }
}

// Clear saved inputs
function clearSavedInputs() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}

  // Reset form
  visaTypeInput.value = '';
  optStartDateInput.value = '';
  currentDateInput.value = today;
  unemploymentDaysInput.value = '0';

  // Remove banner
  const banner = document.getElementById('restored-banner');
  if (banner) banner.remove();
}

// Shareable URL functions
function generateShareableUrl(input: TimelineInput): string {
  const params = new URLSearchParams({
    visa: input.visaType,
    start: input.optStartDate,
    date: input.currentDate,
    days: input.unemploymentDaysUsed.toString()
  });
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

function loadFromUrl(): TimelineInput | null {
  const params = new URLSearchParams(window.location.search);
  const visa = params.get('visa');
  const start = params.get('start');
  const date = params.get('date');
  const days = params.get('days');

  if (visa && start && date && days) {
    return {
      visaType: visa as "F-1 OPT" | "STEM OPT",
      optStartDate: start,
      currentDate: date,
      unemploymentDaysUsed: parseInt(days, 10)
    };
  }
  return null;
}

function copyShareableUrl(input: TimelineInput) {
  const url = generateShareableUrl(input);
  
  // Try clipboard API first (works on HTTPS)
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(() => {
      showCopyToast();
    }).catch(() => {
      showUrlModal(url);
    });
  } else {
    // HTTP fallback - show modal with URL to copy manually
    showUrlModal(url);
  }
}

function showUrlModal(url: string) {
  // Remove existing modal if any
  const existing = document.getElementById('share-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'share-modal';
  modal.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.5);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  `;

  modal.innerHTML = `
    <div style="background: white; border-radius: 12px; padding: 24px; max-width: 560px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
      <h3 style="margin: 0 0 8px; color: #1d4ed8; font-size: 1.1rem;">🔗 Share this scenario</h3>
      <p style="margin: 0 0 16px; color: #555; font-size: 0.875rem;">Copy this link and share it with your DSO or others:</p>
      <div style="display: flex; gap: 8px;">
        <input 
          id="share-url-input"
          type="text" 
          value="${url}" 
          readonly
          style="flex: 1; padding: 10px 12px; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 0.8rem; color: #333; background: #f8fafc;"
        />
        <button 
          onclick="copyUrlFromModal()"
          style="background: #1d4ed8; color: white; border: none; border-radius: 8px; padding: 10px 16px; font-weight: 600; cursor: pointer; white-space: nowrap; font-size: 0.875rem;"
        >Copy</button>
      </div>
      <button 
        onclick="document.getElementById('share-modal').remove()"
        style="margin-top: 16px; background: none; border: none; color: #888; cursor: pointer; font-size: 0.875rem; width: 100%; text-align: center;"
      >Close</button>
    </div>
  `;

  document.body.appendChild(modal);

  // Auto-select the URL text
  setTimeout(() => {
    const input = document.getElementById('share-url-input') as HTMLInputElement;
    if (input) input.select();
  }, 50);

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

(window as any).copyUrlFromModal = function() {
  const input = document.getElementById('share-url-input') as HTMLInputElement;
  if (input) {
    input.select();
    document.execCommand('copy');
    showCopyToast();
    setTimeout(() => {
      const modal = document.getElementById('share-modal');
      if (modal) modal.remove();
    }, 1000);
  }
};

function showCopyToast() {
  const existing = document.getElementById('copy-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'copy-toast';
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #1d4ed8;
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    font-size: 0.875rem;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 9999;
    opacity: 0;
    transition: opacity 0.3s ease;
  `;
  toast.textContent = '🔗 Link copied to clipboard!';
  document.body.appendChild(toast);

  setTimeout(() => { toast.style.opacity = '1'; }, 10);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Make copyShareableUrl available globally
(window as any).copyShareableUrl = copyShareableUrl;

// Restore on page load - check URL first, then localStorage
const urlInput = loadFromUrl();
if (urlInput) {
  // URL params take priority - fill form and auto-submit
  fillForm(urlInput);
  showSharedBanner();
  setTimeout(async () => {
    try {
      const result = await generateTimeline(urlInput);
      const scenarioResult = await analyzeScenarios(urlInput);
      displayResult(result, scenarioResult);
    } catch (error) {
      displayError('Failed to connect to calculation service. Please try again.');
    }
  }, 300);
} else {
  restoreSavedInputs();
}

function showSharedBanner() {
  const banner = document.createElement('div');
  banner.id = 'shared-banner';
  banner.style.cssText = `
    background: #eff6ff;
    border: 1px solid #93c5fd;
    border-radius: 8px;
    padding: 10px 16px;
    margin-bottom: 16px;
    font-size: 0.875rem;
    color: #1d4ed8;
    display: flex;
    align-items: center;
    gap: 8px;
  `;
  banner.innerHTML = `<span>🔗 You opened a shared scenario. Results are loading automatically.</span>`;
  const form = document.getElementById('timeline-form');
  if (form) form.insertBefore(banner, form.firstChild);
}

// Display API error
function displayError(message: string) {
  outputSection.style.display = 'none';
  scenarioSection.style.display = 'none';
  errorSection.style.display = 'block';
  
  const errorContent = document.getElementById('error-content') as HTMLElement;
  errorContent.textContent = `❌ ${message}`;
  
  errorSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
