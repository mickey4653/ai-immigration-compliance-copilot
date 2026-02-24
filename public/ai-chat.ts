/**
 * AI Chat Interface Logic
 */

// API Configuration
const API_URL = 'https://4gvdvzs1cd.execute-api.us-east-1.amazonaws.com/prod';

// Get user context from localStorage (if they've used the app before)
function getUserContext() {
  const sessionId = localStorage.getItem('optSessionId');
  
  // Default context if no session
  return {
    visaType: 'F-1 OPT',
    optStartDate: '2024-06-01',
    currentDate: new Date().toISOString().split('T')[0],
    unemploymentDaysUsed: 0
  };
}

// Send question to AI
async function sendQuestion() {
  const input = document.getElementById('questionInput') as HTMLTextAreaElement;
  const question = input.value.trim();
  
  if (!question) return;
  
  // Disable input while processing
  input.disabled = true;
  const sendBtn = document.getElementById('sendBtn') as HTMLButtonElement;
  sendBtn.disabled = true;
  
  // Add user message to chat
  addMessage('user', question);
  
  // Clear input
  input.value = '';
  
  // Show loading
  const loadingId = addMessage('loading', 'Thinking');
  
  try {
    const context = getUserContext();
    
    const response = await fetch(`${API_URL}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        context
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to get AI response');
    }
    
    let data = await response.json();
    
    // Check if response is wrapped in API Gateway format
    if (data.body && typeof data.body === 'string') {
      data = JSON.parse(data.body);
    }
    
    // Remove loading message
    removeMessage(loadingId);
    
    // Add AI response
    addMessage('assistant', data.answer, data.disclaimer);
    
  } catch (error) {
    console.error('Error:', error);
    removeMessage(loadingId);
    addMessage('error', 'Sorry, I encountered an error. Please try again.');
  } finally {
    // Re-enable input
    input.disabled = false;
    sendBtn.disabled = false;
    input.focus();
  }
}

// Add message to chat
function addMessage(type: 'user' | 'assistant' | 'error' | 'loading', content: string, disclaimer?: string): string {
  const chatBox = document.getElementById('chatBox')!;
  const messageId = `msg-${Date.now()}`;
  
  const messageDiv = document.createElement('div');
  messageDiv.id = messageId;
  messageDiv.className = `message ${type}`;
  
  let label = '';
  if (type === 'user') label = 'You';
  else if (type === 'assistant') label = 'AI Assistant';
  else if (type === 'error') label = 'Error';
  else if (type === 'loading') label = 'AI Assistant';
  
  let html = `
    <div class="message-label">${label}</div>
    <div class="message-content">${escapeHtml(content)}</div>
  `;
  
  if (disclaimer) {
    html += `<div class="disclaimer">⚠️ ${escapeHtml(disclaimer)}</div>`;
  }
  
  messageDiv.innerHTML = html;
  chatBox.appendChild(messageDiv);
  
  // Scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return messageId;
}

// Remove message from chat
function removeMessage(messageId: string) {
  const message = document.getElementById(messageId);
  if (message) {
    message.remove();
  }
}

// Ask example question
function askExample(question: string) {
  const input = document.getElementById('questionInput') as HTMLTextAreaElement;
  input.value = question;
  input.focus();
  sendQuestion();
}

// Escape HTML to prevent XSS
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('questionInput') as HTMLTextAreaElement;
  input.focus();
  
  // Add welcome message
  addMessage('assistant', 
    'Hello! I\'m your AI Compliance Assistant. I can help you understand F-1 OPT and STEM OPT regulations.\n\nFeel free to ask me questions about:\n• OPT timelines and deadlines\n• Unemployment day limits\n• Job changes and reporting requirements\n• STEM OPT extensions\n• Grace periods\n\nRemember: I provide educational information only. Always consult your DSO for case-specific guidance.',
    'This is educational information only. Always consult your Designated School Official (DSO) or immigration attorney for case-specific guidance.'
  );
});

// Make functions available globally
(window as any).sendQuestion = sendQuestion;
(window as any).askExample = askExample;
