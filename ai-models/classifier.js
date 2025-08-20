// OpenAI GPT-based Email Classifier
console.log("Classifier script loaded.");

class OpenAIEmailClassifier {
  constructor() {
    this.apiKey = null;
    this.model = 'gpt-4o-mini'; // Using GPT-4o-mini (GPT-5 nano equivalent)
    this.apiEndpoint = 'https://api.openai.com/v1/chat/completions';
    this.categories = [
      'Work/Professional',
      'Personal', 
      'Promotions/Marketing',
      'Social Media',
      'Finance/Banking',
      'Travel',
      'Shopping',
      'Newsletters',
      'Spam/Unwanted',
      'Important/Urgent'
    ];
  }

  // Set API key
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  // Create classification prompt
  createPrompt(emailData) {
    return `Classify this email into one of the following categories:
${this.categories.join(', ')}

Email Details:
- Sender: ${emailData.sender}
- Subject: ${emailData.subject}
- Preview: ${emailData.preview || 'N/A'}

Instructions:
1. Analyze the sender, subject, and content
2. Choose the most appropriate category
3. Provide a confidence score (0.0 to 1.0)
4. Respond in JSON format: {"category": "category_name", "confidence": 0.85, "reasoning": "brief explanation"}

Response:`;
  }

  // Classify email using OpenAI API
  async classifyEmail(emailData) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const prompt = this.createPrompt(emailData);
      
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: 'You are an expert email classifier. Respond only with valid JSON.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 150,
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No response from OpenAI API');
      }

      // Parse JSON response
      const result = JSON.parse(content);
      
      // Validate response
      if (!this.categories.includes(result.category)) {
        throw new Error('Invalid category returned from API');
      }

      return {
        category: result.category,
        confidence: Math.max(0, Math.min(1, result.confidence || 0.7)),
        reasoning: result.reasoning || 'AI classification',
        model: this.model
      };

    } catch (error) {
      console.error('OpenAI classification error:', error);
      
      // Fallback to rule-based classification
      return this.fallbackClassification(emailData);
    }
  }

  // Fallback rule-based classification
  fallbackClassification(emailData) {
    const subject = emailData.subject.toLowerCase();
    const sender = emailData.sender.toLowerCase();
    
    // Work/Professional keywords
    if (subject.includes('meeting') || subject.includes('project') || 
        subject.includes('deadline') || sender.includes('work') ||
        sender.includes('office') || subject.includes('conference')) {
      return { category: 'Work/Professional', confidence: 0.8, reasoning: 'Rule-based: work keywords' };
    }
    
    // Finance/Banking keywords
    if (subject.includes('payment') || subject.includes('invoice') ||
        subject.includes('bank') || subject.includes('transaction') ||
        subject.includes('bill') || subject.includes('statement')) {
      return { category: 'Finance/Banking', confidence: 0.8, reasoning: 'Rule-based: finance keywords' };
    }
    
    // Promotions/Marketing keywords
    if (subject.includes('sale') || subject.includes('offer') ||
        subject.includes('discount') || subject.includes('deal') ||
        subject.includes('promo') || subject.includes('limited time')) {
      return { category: 'Promotions/Marketing', confidence: 0.8, reasoning: 'Rule-based: marketing keywords' };
    }
    
    // Social Media keywords
    if (sender.includes('facebook') || sender.includes('twitter') ||
        sender.includes('linkedin') || sender.includes('instagram') ||
        sender.includes('social') || subject.includes('notification')) {
      return { category: 'Social Media', confidence: 0.8, reasoning: 'Rule-based: social media' };
    }
    
    // Travel keywords
    if (subject.includes('flight') || subject.includes('hotel') ||
        subject.includes('booking') || subject.includes('trip') ||
        subject.includes('reservation') || subject.includes('travel')) {
      return { category: 'Travel', confidence: 0.8, reasoning: 'Rule-based: travel keywords' };
    }

    // Shopping keywords
    if (subject.includes('order') || subject.includes('shipped') ||
        subject.includes('delivery') || subject.includes('cart') ||
        subject.includes('purchase')) {
      return { category: 'Shopping', confidence: 0.8, reasoning: 'Rule-based: shopping keywords' };
    }

    // Newsletter keywords
    if (subject.includes('newsletter') || subject.includes('weekly') ||
        subject.includes('digest') || subject.includes('update') ||
        sender.includes('newsletter') || sender.includes('news')) {
      return { category: 'Newsletters', confidence: 0.8, reasoning: 'Rule-based: newsletter keywords' };
    }

    // Spam indicators
    if (subject.includes('urgent') || subject.includes('act now') ||
        subject.includes('limited offer') || subject.includes('winner') ||
        subject.includes('congratulations') || subject.includes('free money')) {
      return { category: 'Spam/Unwanted', confidence: 0.9, reasoning: 'Rule-based: spam indicators' };
    }
    
    // Default to Personal
    return { category: 'Personal', confidence: 0.6, reasoning: 'Rule-based: default classification' };
  }

  // Test API connection
  async testConnection() {
    if (!this.apiKey) {
      return { success: false, error: 'API key not configured' };
    }

    try {
      const testEmail = {
        sender: 'test@example.com',
        subject: 'Test email classification',
        preview: 'This is a test email'
      };

      const result = await this.classifyEmail(testEmail);
      return { success: true, result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

// Create global instance
const openAIClassifier = new OpenAIEmailClassifier();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OpenAIEmailClassifier, openAIClassifier };
}
