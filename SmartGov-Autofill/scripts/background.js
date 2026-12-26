importScripts('storage.js');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PROFILE') {
    SmartGovProfiles.getActiveProfile().then((profile) => sendResponse({ profile }));
    return true;
  }
});
