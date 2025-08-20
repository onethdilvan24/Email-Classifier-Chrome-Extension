// Service Worker for Email Classifier Chrome Extension
console.log("Service worker loaded.");

// Temporarily disable imports to fix the service worker
console.log("Service worker running without imports for now");

// Initialize extension when installed
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Extension installed:', details.reason);
  console.log('Extension ready for testing');
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'classifyEmail') {
    handleEmailClassification(request.emailData)
      .then(result => sendResponse({success: true, result}))
      .catch(error => sendResponse({success: false, error: error.message}));
    return true; // Keep message channel open for async response
  }
  
  // Temporarily disable other handlers that depend on imports
  if (request.action === 'getClassification') {
    sendResponse({success: false, error: 'Database not available yet'});
    return true;
  }
  
  if (request.action === 'getUserPreferences') {
    sendResponse({success: false, error: 'Database not available yet'});
    return true;
  }
  
  if (request.action === 'getStats') {
    sendResponse({success: true, emailCount: 0, storageUsed: 0});
    return true;
  }
  
  if (request.action === 'clearAllData') {
    sendResponse({success: true});
    return true;
  }
  
  if (request.action === 'updateUserPreferences') {
    sendResponse({success: true});
    return true;
  }
  
  if (request.action === 'resetUserPreferences') {
    sendResponse({success: true});
    return true;
  }
  
  if (request.action === 'testOpenAI') {
    testOpenAIConnectionSimple(request.apiKey)
      .then(result => sendResponse(result))
      .catch(error => sendResponse({success: false, error: error.message}));
    return true;
  }
});

// Enhanced classification function with OpenAI integration
async function handleEmailClassification(emailData) {
  try {
    console.log('Classifying email:', emailData.subject);
    
    // Get user preferences to check if OpenAI is enabled
    const result = await chrome.storage.local.get('user_preferences');
    const preferences = result.user_preferences;
    
    console.log('User preferences:', preferences);
    
    if (preferences?.apiSettings?.useOpenAI && preferences?.apiSettings?.openaiApiKey) {
      console.log('Using OpenAI for classification');
      
      // Use OpenAI API for classification
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${preferences.apiSettings.openaiApiKey}`
        },
        body: JSON.stringify({
          model: preferences.apiSettings.openaiModel || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an expert email classifier. Respond only with valid JSON.'
            },
            {
              role: 'user',
              content: `Classify this email into one of the following categories:
Work/Professional, Personal, Promotions/Marketing, Social Media, Finance/Banking, Travel, Shopping, Newsletters, Spam/Unwanted, Important/Urgent

Email Details:
- Sender: ${emailData.sender}
- Subject: ${emailData.subject}

Instructions:
1. Analyze the sender, subject, and content
2. Choose the most appropriate category
3. Provide a confidence score (0.0 to 1.0)
4. Respond in JSON format: {"category": "category_name", "confidence": 0.85, "reasoning": "brief explanation"}

Response:`
            }
          ],
          max_tokens: 150,
          temperature: 0.1
        })
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices[0]?.message?.content;
        
        if (content) {
          const result = JSON.parse(content);
          console.log('OpenAI classification result:', result);
          
          return {
            id: emailData.id,
            subject: emailData.subject,
            sender: emailData.sender,
            timestamp: emailData.timestamp || Date.now(),
            category: result.category,
            confidence: result.confidence,
            reasoning: result.reasoning,
            model: preferences.apiSettings.openaiModel || 'gpt-4o-mini',
            userCorrected: false
          };
        }
      }
    }
    
    // Fallback to rule-based classification
    console.log('Using rule-based classification');
    return getRuleBasedClassification(emailData);
    
  } catch (error) {
    console.error('Classification error:', error);
    return getRuleBasedClassification(emailData);
  }
}

// Enhanced rule-based classification
function getRuleBasedClassification(emailData) {
  const subject = emailData.subject.toLowerCase();
  const sender = emailData.sender.toLowerCase();
  
  // Work/Professional keywords
  if (subject.includes('application') || subject.includes('job') || 
      subject.includes('interview') || subject.includes('linkedin') ||
      subject.includes('career') || subject.includes('hiring') ||
      sender.includes('linkedin') || sender.includes('workable') ||
      sender.includes('lever') || sender.includes('greenhouse')) {
    return {
      id: emailData.id,
      subject: emailData.subject,
      sender: emailData.sender,
      timestamp: emailData.timestamp || Date.now(),
      category: 'Work/Professional',
      confidence: 0.8,
      reasoning: 'Rule-based: job/career related',
      model: 'rule-based-enhanced',
      userCorrected: false
    };
  }
  
  // Social Media
  if (sender.includes('reddit') || sender.includes('github') ||
      sender.includes('twitter') || sender.includes('facebook') ||
      sender.includes('instagram') || sender.includes('snapchat') ||
      subject.includes('notification') || subject.includes('update')) {
    return {
      id: emailData.id,
      subject: emailData.subject,
      sender: emailData.sender,
      timestamp: emailData.timestamp || Date.now(),
      category: 'Social Media',
      confidence: 0.8,
      reasoning: 'Rule-based: social platform',
      model: 'rule-based-enhanced',
      userCorrected: false
    };
  }
  
  // Newsletters/Updates
  if (subject.includes('update') || subject.includes('newsletter') ||
      subject.includes('digest') || sender.includes('noreply') ||
      sender.includes('no-reply') || subject.includes('weekly') ||
      subject.includes('monthly')) {
    return {
      id: emailData.id,
      subject: emailData.subject,
      sender: emailData.sender,
      timestamp: emailData.timestamp || Date.now(),
      category: 'Newsletters',
      confidence: 0.8,
      reasoning: 'Rule-based: newsletter/update',
      model: 'rule-based-enhanced',
      userCorrected: false
    };
  }
  
  // Default to Personal
  return {
    id: emailData.id,
    subject: emailData.subject,
    sender: emailData.sender,
    timestamp: emailData.timestamp || Date.now(),
    category: 'Personal',
    confidence: 0.6,
    reasoning: 'Rule-based: default classification',
    model: 'rule-based-enhanced',
    userCorrected: false
  };
}

// Simple rule-based classifier (temporary implementation)
function classifyEmailSimple(emailData) {
  const subject = emailData.subject.toLowerCase();
  const sender = emailData.sender.toLowerCase();
  
  // Work/Professional keywords
  if (subject.includes('meeting') || subject.includes('project') || 
      subject.includes('deadline') || sender.includes('work') ||
      sender.includes('office')) {
    return 'Work/Professional';
  }
  
  // Finance/Banking keywords
  if (subject.includes('payment') || subject.includes('invoice') ||
      subject.includes('bank') || subject.includes('transaction')) {
    return 'Finance/Banking';
  }
  
  // Promotions/Marketing keywords
  if (subject.includes('sale') || subject.includes('offer') ||
      subject.includes('discount') || subject.includes('deal')) {
    return 'Promotions/Marketing';
  }
  
  // Social Media keywords
  if (sender.includes('facebook') || sender.includes('twitter') ||
      sender.includes('linkedin') || sender.includes('instagram')) {
    return 'Social Media';
  }
  
  // Travel keywords
  if (subject.includes('flight') || subject.includes('hotel') ||
      subject.includes('booking') || subject.includes('trip')) {
    return 'Travel';
  }
  
  // Default to Personal
  return 'Personal';
}

// Simplified stats function
async function getExtensionStats() {
  return {
    emailCount: 0,
    storageUsed: 0
  };
}

// Simple OpenAI test without imports
async function testOpenAIConnectionSimple(apiKey) {
  try {
    console.log('Testing OpenAI API key...');
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert email classifier. Respond only with valid JSON.'
          },
          {
            role: 'user',
            content: 'Classify this email: Subject: "Meeting tomorrow", Sender: "john@company.com". Respond with JSON: {"category": "Work/Professional", "confidence": 0.95}'
          }
        ],
        max_tokens: 100,
        temperature: 0.1
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('OpenAI API test successful:', data);
    
    return { 
      success: true, 
      result: {
        category: 'Work/Professional',
        confidence: 0.95,
        reasoning: 'API test successful'
      }
    };

  } catch (error) {
    console.error('OpenAI API test failed:', error);
    return { success: false, error: error.message };
  }
}

// Test OpenAI connection (old function - keeping for compatibility)
async function testOpenAIConnection(apiKey) {
  return await testOpenAIConnectionSimple(apiKey);
}
