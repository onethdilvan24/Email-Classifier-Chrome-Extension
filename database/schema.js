// Database schema for Email Classifier Chrome Extension
console.log("Schema script loaded.");

// Email Classifications Schema
const EMAIL_CLASSIFICATION_SCHEMA = {
  id: 'string',           // email ID from Gmail
  subject: 'string',      // email subject
  sender: 'string',       // sender email/name
  timestamp: 'number',    // email timestamp
  category: 'string',     // classified category
  confidence: 'number',   // classification confidence (0-1)
  userCorrected: 'boolean', // whether user manually corrected
  created_at: 'number'    // when classification was created
};

// User Preferences Schema
const USER_PREFERENCES_SCHEMA = {
  categories: 'array',    // available categories
  thresholds: 'object',   // confidence thresholds
  autoClassify: 'boolean', // auto-classification enabled
  apiSettings: 'object'   // API configuration if using external service
};

// Default categories from CONTEXT.md
const DEFAULT_CATEGORIES = [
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

// Default user preferences
const DEFAULT_USER_PREFERENCES = {
  categories: DEFAULT_CATEGORIES,
  thresholds: {
    highConfidence: 0.8,
    mediumConfidence: 0.6,
    lowConfidence: 0.4
  },
  autoClassify: true,
  apiSettings: {
    useOpenAI: false,
    openaiApiKey: null,
    openaiModel: 'gpt-4o-mini',
    useLocalModel: true,
    fallbackToRules: true
  }
};

// Export schemas for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    EMAIL_CLASSIFICATION_SCHEMA,
    USER_PREFERENCES_SCHEMA,
    DEFAULT_CATEGORIES,
    DEFAULT_USER_PREFERENCES
  };
}
