// Options page script for Email Classifier Chrome Extension
console.log("Options script loaded.");

document.addEventListener('DOMContentLoaded', async () => {
  console.log('DOM loaded');
  await loadSettings();
  setupEventListeners();
  
  // Additional check for test button after a small delay
  setTimeout(() => {
    const testBtn = document.getElementById('testApiKey');
    if (testBtn && !testBtn.hasAttribute('data-listener-attached')) {
      testBtn.addEventListener('click', testApiKeySimple);
      testBtn.setAttribute('data-listener-attached', 'true');
      console.log('Test button listener attached via timeout');
    }
  }, 500);
});

async function loadSettings() {
  try {
    console.log('Loading settings...');
    
    // Load directly from Chrome storage
    const result = await chrome.storage.local.get('user_preferences');
    const prefs = result.user_preferences;
    
    console.log('Loaded preferences:', prefs);

    if (prefs) {
      
      // Load checkbox settings
      document.getElementById('autoClassify').checked = prefs.autoClassify !== false;
      document.getElementById('useOpenAI').checked = prefs.apiSettings?.useOpenAI || false;
      
      // Show/hide OpenAI section
      toggleOpenAISection(prefs.apiSettings?.useOpenAI || false);
      
      // Load OpenAI settings
      if (prefs.apiSettings) {
        document.getElementById('openaiApiKey').value = prefs.apiSettings.openaiApiKey || '';
        document.getElementById('openaiModel').value = prefs.apiSettings.openaiModel || 'gpt-4o-mini';
      }
      
      // Load threshold settings
      if (prefs.thresholds) {
        const highConfidence = prefs.thresholds.highConfidence || 0.8;
        const mediumConfidence = prefs.thresholds.mediumConfidence || 0.6;
        const lowConfidence = prefs.thresholds.lowConfidence || 0.4;
        
        document.getElementById('highConfidence').value = highConfidence;
        document.getElementById('mediumConfidence').value = mediumConfidence;
        document.getElementById('lowConfidence').value = lowConfidence;
        
        document.getElementById('highConfidenceValue').textContent = highConfidence;
        document.getElementById('mediumConfidenceValue').textContent = mediumConfidence;
        document.getElementById('lowConfidenceValue').textContent = lowConfidence;
      }
      
      // Load categories
      if (prefs.categories) {
        displayCategories(prefs.categories);
      }
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
    showMessage('Failed to load settings', 'error');
  }
}

function displayCategories(categories) {
  const categoriesList = document.getElementById('categoriesList');
  categoriesList.innerHTML = '';
  
  const categoryColors = {
    'Work/Professional': '#4285f4',
    'Personal': '#34a853',
    'Promotions/Marketing': '#ea4335',
    'Social Media': '#9c27b0',
    'Finance/Banking': '#ff9800',
    'Travel': '#00bcd4',
    'Shopping': '#e91e63',
    'Newsletters': '#795548',
    'Spam/Unwanted': '#607d8b',
    'Important/Urgent': '#f44336'
  };
  
  categories.forEach(category => {
    const categoryItem = document.createElement('div');
    categoryItem.className = 'category-item';
    
    const colorDot = document.createElement('div');
    colorDot.className = 'category-color';
    colorDot.style.backgroundColor = categoryColors[category] || '#666';
    
    const categoryName = document.createElement('span');
    categoryName.textContent = category;
    
    categoryItem.appendChild(colorDot);
    categoryItem.appendChild(categoryName);
    categoriesList.appendChild(categoryItem);
  });
}

function setupEventListeners() {
  // Range input updates
  ['highConfidence', 'mediumConfidence', 'lowConfidence'].forEach(id => {
    const input = document.getElementById(id);
    const valueSpan = document.getElementById(id + 'Value');
    
    input.addEventListener('input', () => {
      valueSpan.textContent = input.value;
    });
  });
  
  // OpenAI checkbox toggle
  document.getElementById('useOpenAI').addEventListener('change', (e) => {
    toggleOpenAISection(e.target.checked);
  });
  
  // Initial toggle based on current checkbox state
  const useOpenAICheckbox = document.getElementById('useOpenAI');
  if (useOpenAICheckbox) {
    toggleOpenAISection(useOpenAICheckbox.checked);
  }
  
  // Test API key - multiple attempts
  const testButton = document.getElementById('testApiKey');
  console.log('Looking for test button:', testButton);
  
  if (testButton) {
    // Remove any existing listeners first
    testButton.removeEventListener('click', testApiKey);
    testButton.removeEventListener('click', testApiKeySimple);
    
    // Add the listener
    testButton.addEventListener('click', function(e) {
      console.log('Button clicked via event listener!');
      e.preventDefault();
      testApiKeySimple();
    });
    
    console.log('Test API button event listener attached');
  } else {
    console.error('Test API button not found');
  }
  
  // Save settings
  const saveButton = document.getElementById('saveSettings');
  if (saveButton) {
    saveButton.addEventListener('click', function(e) {
      console.log('Save button clicked!');
      e.preventDefault();
      saveSettings();
    });
    console.log('Save button event listener attached');
  } else {
    console.error('Save button not found');
  }
  
  // Reset settings
  document.getElementById('resetSettings').addEventListener('click', resetSettings);
}

function toggleOpenAISection(show) {
  const section = document.getElementById('openaiSection');
  if (section) {
    section.style.display = show ? 'block' : 'none';
    console.log('OpenAI section toggled:', show);
  } else {
    console.error('OpenAI section not found');
  }
}

async function saveSettings() {
  try {
    console.log('Saving settings...');
    
    const preferences = {
      autoClassify: document.getElementById('autoClassify').checked,
      thresholds: {
        highConfidence: parseFloat(document.getElementById('highConfidence').value),
        mediumConfidence: parseFloat(document.getElementById('mediumConfidence').value),
        lowConfidence: parseFloat(document.getElementById('lowConfidence').value)
      },
      apiSettings: {
        useOpenAI: document.getElementById('useOpenAI').checked,
        openaiApiKey: document.getElementById('openaiApiKey').value,
        openaiModel: document.getElementById('openaiModel').value,
        useLocalModel: !document.getElementById('useOpenAI').checked,
        fallbackToRules: true
      }
    };
    
    console.log('Preferences to save:', preferences);
    
    // Save directly to Chrome storage
    await chrome.storage.local.set({
      'user_preferences': preferences
    });
    
    console.log('Settings saved to Chrome storage');
    showMessage('Settings saved successfully!', 'success');
    
  } catch (error) {
    console.error('Failed to save settings:', error);
    showMessage('Failed to save settings', 'error');
  }
}

async function resetSettings() {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'resetUserPreferences'
      });
      
      if (response && response.success) {
        await loadSettings();
        showMessage('Settings reset to defaults', 'success');
      } else {
        showMessage('Failed to reset settings', 'error');
      }
    } catch (error) {
      console.error('Failed to reset settings:', error);
      showMessage('Failed to reset settings', 'error');
    }
  }
}

// Make functions globally available for testing
window.testApiKeySimple = testApiKeySimple;
window.saveSettings = saveSettings;

// Simple test function
async function testApiKeySimple() {
  console.log('Test button clicked - simple version');
  
  const apiKey = document.getElementById('openaiApiKey').value;
  const testResult = document.getElementById('testResult');
  const testButton = document.getElementById('testApiKey');
  
  if (!apiKey) {
    testResult.textContent = 'Please enter an API key';
    testResult.style.color = '#d93025';
    return;
  }
  
  testResult.textContent = 'Testing...';
  testResult.style.color = '#5f6368';
  testButton.disabled = true;
  
  try {
    console.log('Sending message to background script...');
    const response = await chrome.runtime.sendMessage({
      action: 'testOpenAI',
      apiKey: apiKey
    });
    
    console.log('Response from background script:', response);
    
    if (response && response.success) {
      testResult.textContent = '✓ Connection successful';
      testResult.style.color = '#137333';
      console.log('API test successful');
    } else {
      testResult.textContent = `✗ Error: ${response ? response.error : 'No response'}`;
      testResult.style.color = '#d93025';
      console.log('API test failed:', response);
    }
  } catch (error) {
    console.error('Exception during API test:', error);
    testResult.textContent = `✗ Test failed: ${error.message}`;
    testResult.style.color = '#d93025';
  }
  
  testButton.disabled = false;
}

async function testApiKey() {
  console.log('Test API button clicked');
  const apiKey = document.getElementById('openaiApiKey').value;
  const testResult = document.getElementById('testResult');
  const testButton = document.getElementById('testApiKey');
  
  console.log('API Key:', apiKey ? 'Present' : 'Missing');
  
  if (!apiKey) {
    testResult.textContent = 'Please enter an API key';
    testResult.style.color = '#d93025';
    return;
  }
  
  testButton.disabled = true;
  testButton.textContent = 'Testing...';
  testResult.textContent = 'Testing connection...';
  testResult.style.color = '#5f6368';
  
  try {
    const response = await chrome.runtime.sendMessage({
      action: 'testOpenAI',
      apiKey: apiKey
    });
    
    if (response.success) {
      testResult.textContent = '✓ Connection successful';
      testResult.style.color = '#137333';
    } else {
      testResult.textContent = `✗ Error: ${response.error}`;
      testResult.style.color = '#d93025';
    }
  } catch (error) {
    testResult.textContent = `✗ Test failed: ${error.message}`;
    testResult.style.color = '#d93025';
  }
  
  testButton.disabled = false;
  testButton.textContent = 'Test API Connection';
}

function showMessage(text, type) {
  const messageEl = document.getElementById('message');
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  messageEl.style.display = 'block';
  
  setTimeout(() => {
    messageEl.style.display = 'none';
  }, 3000);
}
