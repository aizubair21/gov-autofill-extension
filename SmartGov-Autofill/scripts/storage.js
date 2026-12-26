(() => {
  const PROFILES_KEY = 'smartGovProfiles';
  const ACTIVE_PROFILE_KEY = 'smartGovActiveProfileId';
  const LEGACY_PROFILE_KEY = 'smartGovProfile';

  function createId() {
    return globalThis.crypto?.randomUUID?.() || `profile-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  async function readState() {
    const result = await chrome.storage.local.get([PROFILES_KEY, ACTIVE_PROFILE_KEY, LEGACY_PROFILE_KEY]);
    if (Array.isArray(result[PROFILES_KEY])) {
      const profiles = result[PROFILES_KEY];
      let activeProfileId = result[ACTIVE_PROFILE_KEY];
      if (!profiles.some((profile) => profile.id === activeProfileId)) activeProfileId = profiles[0]?.id || null;
      return { profiles, activeProfileId };
    }

    const legacyProfile = result[LEGACY_PROFILE_KEY];
    const profiles = legacyProfile && typeof legacyProfile === 'object'
      ? [{ ...legacyProfile, id: createId(), name: 'My Profile' }]
      : [];
    const activeProfileId = profiles[0]?.id || null;
    await chrome.storage.local.set({ [PROFILES_KEY]: profiles, [ACTIVE_PROFILE_KEY]: activeProfileId });
    await chrome.storage.local.remove(LEGACY_PROFILE_KEY);
    return { profiles, activeProfileId };
  }

  async function persistState(profiles, activeProfileId) {
    await chrome.storage.local.set({ [PROFILES_KEY]: profiles, [ACTIVE_PROFILE_KEY]: activeProfileId || null });
  }

  async function getProfiles() {
    return (await readState()).profiles;
  }

  async function getActiveProfile() {
    const { profiles, activeProfileId } = await readState();
    return profiles.find((profile) => profile.id === activeProfileId) || null;
  }

  async function setActiveProfile(profileId) {
    const { profiles } = await readState();
    if (!profiles.some((profile) => profile.id === profileId)) return null;
    await persistState(profiles, profileId);
    return profiles.find((profile) => profile.id === profileId);
  }

  async function saveProfile(profile) {
    const { profiles, activeProfileId } = await readState();
    const saved = {
      ...profile,
      id: profile.id || activeProfileId || createId(),
      name: String(profile.name || 'My Profile').trim() || 'My Profile',
      updatedAt: new Date().toISOString()
    };
    const index = profiles.findIndex((item) => item.id === saved.id);
    if (index === -1) profiles.push(saved);
    else profiles[index] = saved;
    await persistState(profiles, saved.id);
    return saved;
  }

  async function createProfile(name, fields = []) {
    const { profiles } = await readState();
    const profile = { id: createId(), name: String(name || '').trim() || 'New Profile', fields, updatedAt: new Date().toISOString() };
    profiles.push(profile);
    await persistState(profiles, profile.id);
    return profile;
  }

  async function renameProfile(profileId, name) {
    const { profiles, activeProfileId } = await readState();
    const profile = profiles.find((item) => item.id === profileId);
    if (!profile) return null;
    profile.name = String(name || '').trim() || profile.name;
    await persistState(profiles, activeProfileId);
    return profile;
  }

  async function deleteProfile(profileId) {
    const { profiles, activeProfileId } = await readState();
    const remaining = profiles.filter((profile) => profile.id !== profileId);
    const nextActiveId = activeProfileId === profileId ? (remaining[0]?.id || null) : activeProfileId;
    await persistState(remaining, nextActiveId);
    return { profiles: remaining, activeProfileId: nextActiveId };
  }

  async function importProfiles(importedProfiles, activeIndex = 0) {
    const { profiles } = await readState();
    const usedNames = new Set(profiles.map((profile) => String(profile.name || '').toLocaleLowerCase()));
    const added = importedProfiles.map((source, index) => {
      const baseName = String(source.name || 'Imported Profile').trim() || 'Imported Profile';
      let name = baseName;
      let suffix = 1;
      while (usedNames.has(name.toLocaleLowerCase())) {
        name = `${baseName} (Imported${suffix > 1 ? ` ${suffix}` : ''})`;
        suffix++;
      }
      usedNames.add(name.toLocaleLowerCase());
      return {
        id: createId(),
        name,
        fields: source.fields,
        updatedAt: source.updatedAt || new Date().toISOString(),
        sourceIndex: index
      };
    });
    const importedActive = added[activeIndex] || added[0];
    profiles.push(...added.map(({ sourceIndex, ...profile }) => profile));
    await persistState(profiles, importedActive?.id || profiles[0]?.id || null);
    return added.map(({ sourceIndex, ...profile }) => profile);
  }

  globalThis.SmartGovProfiles = { getProfiles, getActiveProfile, setActiveProfile, saveProfile, createProfile, renameProfile, deleteProfile, importProfiles };
})();
