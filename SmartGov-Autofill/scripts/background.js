chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get('smartGovProfile', (result) => {
    if (!result.smartGovProfile) {
      chrome.storage.local.set({ smartGovProfile: null });
    }
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PROFILE') {
    chrome.storage.local.get('smartGovProfile', (result) => {
      sendResponse({ profile: result.smartGovProfile || null });
    });
    return true;
  }
});
