// UI Components for Email Classifier Chrome Extension
console.log("UI components script loaded.");

class EmailClassifierUI {
  constructor() {
    this.categoryColors = {
      'Work/Professional': '#4285f4',     // Blue
      'Personal': '#34a853',              // Green  
      'Promotions/Marketing': '#ea4335',  // Red
      'Social Media': '#9c27b0',          // Purple
      'Finance/Banking': '#ff9800',       // Orange
      'Travel': '#00bcd4',                // Cyan
      'Shopping': '#e91e63',              // Pink
      'Newsletters': '#795548',           // Brown
      'Spam/Unwanted': '#607d8b',         // Blue Grey
      'Important/Urgent': '#f44336'       // Deep Red
    };
  }

  // Create category badge element
  createCategoryBadge(category, confidence = 0.7) {
    const badge = document.createElement('span');
    badge.className = 'email-classifier-badge';
    badge.textContent = category;
    badge.style.cssText = `
      display: inline-block;
      background-color: ${this.categoryColors[category] || '#666'};
      color: white;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
      margin-left: 8px;
      opacity: ${Math.max(0.6, confidence)};
      cursor: pointer;
      transition: opacity 0.2s ease;
    `;
    
    // Add hover effect
    badge.addEventListener('mouseenter', () => {
      badge.style.opacity = '1';
    });
    
    badge.addEventListener('mouseleave', () => {
      badge.style.opacity = Math.max(0.6, confidence);
    });
    
    // Add click handler for manual correction
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showCategorySelector(badge, category);
    });
    
    return badge;
  }

  // Show category selector dropdown
  showCategorySelector(badge, currentCategory) {
    // Remove existing selector if any
    const existingSelector = document.querySelector('.email-classifier-selector');
    if (existingSelector) {
      existingSelector.remove();
    }

    const selector = document.createElement('div');
    selector.className = 'email-classifier-selector';
    selector.style.cssText = `
      position: absolute;
      background: white;
      border: 1px solid #ddd;
      border-radius: 4px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      z-index: 10000;
      min-width: 150px;
      max-height: 200px;
      overflow-y: auto;
    `;

    // Get available categories (we'll fetch from preferences later)
    const categories = Object.keys(this.categoryColors);
    
    categories.forEach(category => {
      const option = document.createElement('div');
      option.textContent = category;
      option.style.cssText = `
        padding: 8px 12px;
        cursor: pointer;
        border-bottom: 1px solid #eee;
        ${category === currentCategory ? 'background-color: #f5f5f5;' : ''}
      `;
      
      option.addEventListener('mouseenter', () => {
        option.style.backgroundColor = '#f0f0f0';
      });
      
      option.addEventListener('mouseleave', () => {
        option.style.backgroundColor = category === currentCategory ? '#f5f5f5' : 'white';
      });
      
      option.addEventListener('click', () => {
        this.updateEmailCategory(badge, category);
        selector.remove();
      });
      
      selector.appendChild(option);
    });

    // Position selector near the badge
    const rect = badge.getBoundingClientRect();
    selector.style.left = rect.left + 'px';
    selector.style.top = (rect.bottom + 5) + 'px';
    
    document.body.appendChild(selector);

    // Close selector when clicking outside
    const closeSelector = (e) => {
      if (!selector.contains(e.target) && e.target !== badge) {
        selector.remove();
        document.removeEventListener('click', closeSelector);
      }
    };
    
    setTimeout(() => {
      document.addEventListener('click', closeSelector);
    }, 100);
  }

  // Update email category
  updateEmailCategory(badge, newCategory) {
    badge.textContent = newCategory;
    badge.style.backgroundColor = this.categoryColors[newCategory] || '#666';
    
    // Here we would send message to background script to update the classification
    console.log('Category updated to:', newCategory);
  }

  // Add category badge to email row
  addCategoryToEmailRow(emailRow, category, confidence) {
    // Check if badge already exists
    const existingBadge = emailRow.querySelector('.email-classifier-badge');
    if (existingBadge) {
      existingBadge.remove();
    }

    const badge = this.createCategoryBadge(category, confidence);
    
    // Find the best place to insert the badge (usually near the subject)
    const subjectElement = emailRow.querySelector('.y6, .bog');
    if (subjectElement) {
      subjectElement.appendChild(badge);
    } else {
      // Fallback: add to the end of the row
      emailRow.appendChild(badge);
    }
  }

  // Create loading indicator
  createLoadingIndicator() {
    const loader = document.createElement('span');
    loader.className = 'email-classifier-loading';
    loader.textContent = '...';
    loader.style.cssText = `
      display: inline-block;
      color: #666;
      font-size: 11px;
      margin-left: 8px;
      animation: pulse 1.5s ease-in-out infinite alternate;
    `;
    
    // Add CSS animation
    if (!document.querySelector('#email-classifier-styles')) {
      const style = document.createElement('style');
      style.id = 'email-classifier-styles';
      style.textContent = `
        @keyframes pulse {
          0% { opacity: 0.6; }
          100% { opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }
    
    return loader;
  }
}

// Create global instance
const emailClassifierUI = new EmailClassifierUI();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EmailClassifierUI, emailClassifierUI };
}
