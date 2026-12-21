const STORAGE_KEY = 'smartGovProfile';

async function getProfile() {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || null;
}

async function saveProfile(profile) {
  await chrome.storage.local.set({
    [STORAGE_KEY]: {
      ...profile,
      updatedAt: new Date().toISOString()
    }
  });
}

async function clearProfile() {
  await chrome.storage.local.remove(STORAGE_KEY);
}
