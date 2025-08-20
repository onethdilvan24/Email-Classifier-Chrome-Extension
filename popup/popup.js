// Popup script for Email Classifier Chrome Extension
console.log("Popup script loaded.");

document.addEventListener('DOMContentLoaded', async () => {
  await loadPopupData();
  setupEventListeners();
});

async function loadPopupData() {
  try {
    // Update status
    const statusEl = document.getElementById('status');
    statusEl.textContent = 'Status: Active';
    statusEl.style.backgroundColor = '#e8f5e8';
    statusEl.style.color = '#137333';

    // Get email count
    const response = await chrome.runtime.sendMessage({
      action: 'getStats'
    });

    if (response && response.success) {
      document.getElementById('emailCount').textContent = response.emailCount || 0;
      document.getElementById('storageUsed').textContent = formatBytes(response.storageUsed || 0);
    }

  } catch (error) {
    console.error('Failed to load popup data:', error);
    const statusEl = document.getElementById('status');
    statusEl.textContent = 'Status: Error';
    statusEl.style.backgroundColor = '#fce8e6';
    statusEl.style.color = '#d93025';
  }
}

function setupEventListeners() {
  // Open options page
  document.getElementById('openOptions').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Clear data
  document.getElementById('clearData').addEventListener('click', async () => {
    if (confirm('Are you sure you want to clear all classification data?')) {
      try {
        const response = await chrome.runtime.sendMessage({
          action: 'clearAllData'
        });

        if (response && response.success) {
          // Refresh the popup data
          await loadPopupData();
          alert('Data cleared successfully!');
        } else {
          alert('Failed to clear data');
        }
      } catch (error) {
        console.error('Failed to clear data:', error);
        alert('Failed to clear data');
      }
    }
  });
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
