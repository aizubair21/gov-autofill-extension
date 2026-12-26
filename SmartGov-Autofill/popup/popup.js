const fillButton = document.getElementById('fillButton');
const saveFormButton = document.getElementById('saveFormButton');
const clearButton = document.getElementById('clearButton');
const optionsButton = document.getElementById('optionsButton');
const statusCard = document.getElementById('statusCard');
const statusTitle = document.getElementById('statusTitle');
const statusText = document.getElementById('statusText');
const savedAt = document.getElementById('savedAt');
const activeProfilePicker = document.getElementById('activeProfile');

async function getProfile() {
  return SmartGovProfiles.getActiveProfile();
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
  const profiles = await SmartGovProfiles.getProfiles();
  const profile = await getProfile();
  activeProfilePicker.replaceChildren();
  profiles.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.name;
    option.selected = item.id === profile?.id;
    activeProfilePicker.append(option);
  });
  activeProfilePicker.disabled = profiles.length < 2;
  if (profile) {
    const values = new Map((profile.fields || []).map((field) => [field.key, field.value]));
    const hasValues = [...values.values()].some((value) => String(value || '').trim());
    statusCard.classList.toggle('ready', hasValues);
    statusTitle.textContent = profile.name;
    statusText.textContent = values.get('mobileNumber') || (hasValues ? 'Active profile' : 'No saved details');
    fillButton.disabled = !hasValues;
    saveFormButton.disabled = false;
    savedAt.textContent = profile.updatedAt
      ? `Updated ${new Date(profile.updatedAt).toLocaleDateString()}`
      : 'Profile saved';
  } else {
    statusCard.classList.remove('ready');
    statusTitle.textContent = 'Profile not configured';
    statusText.textContent = 'Add your details to begin';
    fillButton.disabled = true;
    saveFormButton.disabled = true;
  }
}

activeProfilePicker.addEventListener('change', async () => {
  await SmartGovProfiles.setActiveProfile(activeProfilePicker.value);
  await refreshStatus();
});

fillButton.addEventListener('click', async () => {
  try {
    const profile = await getProfile();
    const response = await sendToPage({ type: 'FILL_PROFILE', profile });
    statusTitle.textContent = response?.filled ? `${response.filled} fields filled` : 'No matching fields';
  } catch (error) {
    statusTitle.textContent = 'Unable to fill this page';
  }
});

saveFormButton.addEventListener('click', async () => {
  saveFormButton.disabled = true;
  try {
    const profile = await getProfile();
    if (!profile) throw new Error('No active profile');
    const response = await sendToPage({ type: 'EXTRACT_PROFILE', profile });
    const extractedValues = response?.values || {};
    const extractedKeys = new Set(Object.keys(extractedValues));
    if (!extractedKeys.size) {
      statusTitle.textContent = 'No matching form data found';
      statusText.textContent = 'Check the form labels or enter values first';
      return;
    }

    const fields = (profile.fields || []).map((field) => extractedKeys.has(field.key)
      ? { ...field, value: extractedValues[field.key] }
      : field);
    await SmartGovProfiles.saveProfile({ ...profile, fields });
    statusTitle.textContent = `${extractedKeys.size} values saved`;
    statusText.textContent = `Saved to ${profile.name}`;
    savedAt.textContent = `Updated ${new Date().toLocaleDateString()}`;
  } catch (error) {
    statusTitle.textContent = 'Unable to save form data';
    statusText.textContent = 'This page may not allow form access';
  } finally {
    saveFormButton.disabled = false;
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
