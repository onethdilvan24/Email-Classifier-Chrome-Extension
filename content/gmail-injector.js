console.log("Gmail injector script is running - v2.0 - btoa fixed");

// Safe email ID generation function
function generateSafeEmailId(text) {
    // Create a simple hash from the text
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        const char = text.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    
    // Convert to positive number and add timestamp for uniqueness
    const positiveHash = Math.abs(hash);
    const timestamp = Date.now().toString().slice(-6); // Last 6 digits of timestamp
    
    return 'email_' + positiveHash + '_' + timestamp;
}

function injectTestElement() {
    const mainContainer = document.querySelector('.nH.aqK');
    if (mainContainer && !document.getElementById('email-classifier-test-banner')) {
        console.log("Gmail UI is ready. Injecting test element.");
        const testBanner = document.createElement('div');
        testBanner.id = 'email-classifier-test-banner';
        testBanner.style.backgroundColor = 'lightblue';
        testBanner.style.padding = '10px';
        testBanner.style.textAlign = 'center';
        testBanner.style.fontWeight = 'bold';
        testBanner.textContent = 'Smart Email Classifier is active!';
        mainContainer.prepend(testBanner);
        return true;
    }
    return false;
}

function processEmailNode(node) {
    if (node.nodeType !== 1 || node.hasAttribute('data-email-processed')) {
        return;
    }

    // A common selector for email rows is 'tr.zA'.
    const emailRows = node.querySelectorAll('tr.zA:not([data-email-processed])');
    
    emailRows.forEach(async row => {
        const senderEl = row.querySelector('.yP,.zF');
        const subjectEl = row.querySelector('.y6');

        if (senderEl && subjectEl) {
            const sender = senderEl.innerText.trim();
            const subject = subjectEl.innerText.trim();
            
            // Generate unique email ID (safe for all characters)
            const emailId = generateSafeEmailId(subject + sender);
            
            const emailData = {
                id: emailId,
                sender,
                subject,
                timestamp: Date.now()
            };
            
            console.log('Processing email:', emailData);

            // Add loading indicator
            const loadingIndicator = emailClassifierUI.createLoadingIndicator();
            const subjectElement = row.querySelector('.y6, .bog');
            if (subjectElement) {
                subjectElement.appendChild(loadingIndicator);
            }

            // Check if we already have classification for this email
            try {
                const response = await chrome.runtime.sendMessage({
                    action: 'getClassification',
                    emailId: emailId
                });

                if (response.success && response.result) {
                    // Use existing classification
                    loadingIndicator.remove();
                    emailClassifierUI.addCategoryToEmailRow(row, response.result.category, response.result.confidence);
                } else {
                    // Classify the email
                    const classificationResponse = await chrome.runtime.sendMessage({
                        action: 'classifyEmail',
                        emailData: emailData
                    });

                    loadingIndicator.remove();

                    if (classificationResponse.success) {
                        const classification = classificationResponse.result;
                        emailClassifierUI.addCategoryToEmailRow(row, classification.category, classification.confidence);
                        console.log('Email classified:', classification);
                    } else {
                        console.error('Classification failed:', classificationResponse.error);
                        // Add fallback category
                        emailClassifierUI.addCategoryToEmailRow(row, 'Personal', 0.5);
                    }
                }
            } catch (error) {
                console.error('Error processing email:', error);
                loadingIndicator.remove();
                // Add fallback category
                emailClassifierUI.addCategoryToEmailRow(row, 'Personal', 0.5);
            }

            // Mark as processed to avoid duplicates
            row.setAttribute('data-email-processed', 'true');
        }
    });
}

function observeEmails() {
    // The target is a container that holds the email list.
    const targetNode = document.querySelector('div.UI');
    if (!targetNode) {
        console.log("Could not find target node for observer. Retrying...");
        setTimeout(observeEmails, 1000);
        return;
    }

    const config = { childList: true, subtree: true };

    const callback = function(mutationsList, observer) {
        for(const mutation of mutationsList) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(node => processEmailNode(node));
            }
        }
    };

    const observer = new MutationObserver(callback);
    observer.observe(targetNode, config);
    console.log("MutationObserver is now watching for emails.");

    // Process any emails that are already on the page when the script loads
    processEmailNode(document.body);
}

// Start the whole process
const injectionInterval = setInterval(() => {
    if (injectTestElement()) {
        clearInterval(injectionInterval);
        observeEmails(); // Start observing after the UI is confirmed to be ready
    }
}, 1000);
