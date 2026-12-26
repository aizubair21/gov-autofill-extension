const fillButton = document.getElementById('fillButton');
const clearButton = document.getElementById('clearButton');
const optionsButton = document.getElementById('optionsButton');
const statusCard = document.getElementById('statusCard');
const statusTitle = document.getElementById('statusTitle');
const statusText = document.getElementById('statusText');
const savedAt = document.getElementById('savedAt');

async function getProfile() {
  const result = await chrome.storage.local.get('smartGovProfile');
  return result.smartGovProfile || null;
}

async function ensureContentScript(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ['scripts/content.js'] });
}

async function sendToPage(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('No active tab');
  await ensureContentScript(tab.id);
  return chrome.tabs.sendMessage(tab.id, message);
}

async function refreshStatus() {
  const profile = await getProfile();
  if (profile) {
    console.log(profile.fields);

    statusCard.classList.add('ready');
    statusTitle.textContent = profile.fields[0].value;
    statusText.textContent = profile.fields[15].value;
    fillButton.disabled = false;
    savedAt.textContent = profile.updatedAt
      ? `Updated ${new Date(profile.updatedAt).toLocaleDateString()}`
      : 'Profile saved';
  } else {
    statusCard.classList.remove('ready');
    statusTitle.textContent = 'Profile not configured';
    statusText.textContent = 'Add your details to begin';
    fillButton.disabled = true;
  }
}

fillButton.addEventListener('click', async () => {
  try {
    const profile = await getProfile();
    const response = await sendToPage({ type: 'FILL_PROFILE', profile });
    statusTitle.textContent = response?.filled ? `${response.filled} fields filled` : 'No matching fields';
  } catch (error) {
    statusTitle.textContent = 'Unable to fill this page';
  }
});

clearButton.addEventListener('click', async () => {
  try {
    const response = await sendToPage({ type: 'CLEAR_PROFILE' });
    statusTitle.textContent = response?.cleared ? `${response.cleared} fields cleared` : 'Nothing to clear';
  } catch (error) {
    statusTitle.textContent = 'Unable to clear this page';
  }
});

optionsButton.addEventListener('click', () => chrome.runtime.openOptionsPage());
refreshStatus();
