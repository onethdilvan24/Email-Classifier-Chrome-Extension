// Database Manager for Email Classifier Chrome Extension
console.log("DB manager script loaded.");

class EmailClassifierDB {
  constructor() {
    this.STORAGE_KEYS = {
      EMAIL_CLASSIFICATIONS: 'email_classifications',
      USER_PREFERENCES: 'user_preferences'
    };
  }

  // Initialize database with default preferences
  async init() {
    try {
      const prefs = await this.getUserPreferences();
      if (!prefs) {
        await this.setUserPreferences(DEFAULT_USER_PREFERENCES);
        console.log('Database initialized with default preferences');
      }
      return true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      return false;
    }
  }

  // Email Classification Methods
  async saveEmailClassification(emailData) {
    try {
      const classifications = await this.getAllEmailClassifications() || {};
      classifications[emailData.id] = {
        ...emailData,
        created_at: Date.now()
      };
      
      await chrome.storage.local.set({
        [this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS]: classifications
      });
      
      console.log('Email classification saved:', emailData.id);
      return true;
    } catch (error) {
      console.error('Failed to save email classification:', error);
      return false;
    }
  }

  async getEmailClassification(emailId) {
    try {
      const result = await chrome.storage.local.get(this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS);
      const classifications = result[this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS] || {};
      return classifications[emailId] || null;
    } catch (error) {
      console.error('Failed to get email classification:', error);
      return null;
    }
  }

  async getAllEmailClassifications() {
    try {
      const result = await chrome.storage.local.get(this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS);
      return result[this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS] || {};
    } catch (error) {
      console.error('Failed to get all email classifications:', error);
      return {};
    }
  }

  async deleteEmailClassification(emailId) {
    try {
      const classifications = await this.getAllEmailClassifications();
      delete classifications[emailId];
      
      await chrome.storage.local.set({
        [this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS]: classifications
      });
      
      return true;
    } catch (error) {
      console.error('Failed to delete email classification:', error);
      return false;
    }
  }

  // User Preferences Methods
  async getUserPreferences() {
    try {
      const result = await chrome.storage.local.get(this.STORAGE_KEYS.USER_PREFERENCES);
      return result[this.STORAGE_KEYS.USER_PREFERENCES] || null;
    } catch (error) {
      console.error('Failed to get user preferences:', error);
      return null;
    }
  }

  async setUserPreferences(preferences) {
    try {
      await chrome.storage.local.set({
        [this.STORAGE_KEYS.USER_PREFERENCES]: preferences
      });
      console.log('User preferences updated');
      return true;
    } catch (error) {
      console.error('Failed to set user preferences:', error);
      return false;
    }
  }

  async updateUserPreferences(updates) {
    try {
      const currentPrefs = await this.getUserPreferences() || DEFAULT_USER_PREFERENCES;
      const newPrefs = { ...currentPrefs, ...updates };
      return await this.setUserPreferences(newPrefs);
    } catch (error) {
      console.error('Failed to update user preferences:', error);
      return false;
    }
  }

  // Utility Methods
  async clearAllData() {
    try {
      await chrome.storage.local.remove([
        this.STORAGE_KEYS.EMAIL_CLASSIFICATIONS,
        this.STORAGE_KEYS.USER_PREFERENCES
      ]);
      console.log('All data cleared');
      return true;
    } catch (error) {
      console.error('Failed to clear data:', error);
      return false;
    }
  }

  async getStorageUsage() {
    try {
      const usage = await chrome.storage.local.getBytesInUse();
      return usage;
    } catch (error) {
      console.error('Failed to get storage usage:', error);
      return 0;
    }
  }
}

// Create global instance
const emailClassifierDB = new EmailClassifierDB();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EmailClassifierDB, emailClassifierDB };
}
