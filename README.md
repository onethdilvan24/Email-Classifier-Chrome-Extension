# Smart Email Classifier Chrome Extension

An intelligent Chrome extension that automatically classifies emails in Gmail using AI-powered categorization.

## Features

- **Automatic Email Classification**: Classifies emails into predefined categories using rule-based logic
- **Visual Category Indicators**: Displays color-coded badges next to emails in Gmail
- **Manual Category Correction**: Click on badges to manually correct classifications
- **Local Storage**: All data stored locally for privacy
- **Customizable Settings**: Adjust confidence thresholds and manage categories
- **Real-time Processing**: Classifies emails as they appear in your inbox

## Email Categories

- Work/Professional
- Personal
- Promotions/Marketing
- Social Media
- Finance/Banking
- Travel
- Shopping
- Newsletters
- Spam/Unwanted
- Important/Urgent

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension should now appear in your extensions list

## Usage

1. Navigate to Gmail (mail.google.com)
2. The extension will automatically start classifying emails
3. Category badges will appear next to email subjects
4. Click on badges to manually change categories
5. Access settings via the extension popup or options page

## Development

### Project Structure

```
email-classifier-extension/
├── manifest.json
├── background/
│   ├── service-worker.js
│   └── email-processor.js
├── content/
│   ├── gmail-injector.js
│   └── ui-components.js
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── options/
│   ├── options.html
│   ├── options.js
│   └── options.css
├── ai-models/
│   ├── classifier.js
│   └── model-loader.js
├── database/
│   ├── db-manager.js
│   └── schema.js
└── assets/
    ├── icons/
    └── styles/
```

### Key Components

- **Service Worker**: Handles background processing and email classification
- **Content Scripts**: Inject UI elements into Gmail and extract email data
- **Database Manager**: Manages local storage using Chrome's storage API
- **UI Components**: Create and manage category badges and user interface

## Privacy

This extension processes emails locally and does not send any data to external servers. All classifications and user data are stored locally in your browser.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.