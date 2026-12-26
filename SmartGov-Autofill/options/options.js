const form = document.getElementById('profileForm');
const fieldsContainer = document.getElementById('profileFields');
const saveStatus = document.getElementById('saveStatus');
const clearProfileButton = document.getElementById('clearProfile');
const addFieldButton = document.getElementById('addField');
const profileList = document.getElementById('profileList');
const newProfileButton = document.getElementById('newProfile');
const renameProfileButton = document.getElementById('renameProfile');
const deleteProfileButton = document.getElementById('deleteProfile');
const saveProfileButton = document.getElementById('saveProfile');
const exportProfilesButton = document.getElementById('exportProfiles');
const importProfilesButton = document.getElementById('importProfilesButton');
const importProfilesFile = document.getElementById('importProfilesFile');

const BACKUP_FORMAT = 'smartgov-autofill-profiles';
const BACKUP_VERSION = 1;
const MAX_BACKUP_SIZE = 5 * 1024 * 1024;
const allowedFieldTypes = new Set(['text', 'email', 'tel', 'date', 'number', 'url', 'textarea']);

function createActionIcon(iconName) {
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.classList.add('button-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  icon.setAttribute('viewBox', '0 0 24 24');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#icon-${iconName}`);
  icon.append(use);
  return icon;
}

const defaultFields = [
  ['applicantNameEn', "Applicant's Name", 'text', 'Personal Information'],
  ['applicantNameBn', 'আবেদনকারীর নাম', 'text', 'Personal Information'],
  ['fatherNameEn', "Father's Name", 'text', 'Personal Information'],
  ['fatherNameBn', 'পিতার নাম', 'text', 'Personal Information'],
  ['motherNameEn', "Mother's Name", 'text', 'Personal Information'],
  ['motherNameBn', 'মাতার নাম', 'text', 'Personal Information'],
  ['dateOfBirth', 'Date of Birth', 'date', 'Personal Information'],
  ['nationality', 'Nationality', 'text', 'Personal Information'],
  ['religion', 'Religion', 'text', 'Personal Information'],
  ['gender', 'Gender', 'text', 'Personal Information'],
  ['nationalId', 'National ID', 'text', 'Personal Information'],
  ['birthRegistration', 'Birth Registration', 'text', 'Personal Information'],
  ['passportId', 'Passport ID', 'text', 'Personal Information'],
  ['maritalStatus', 'Marital Status', 'text', 'Personal Information'],
  ['spouseName', 'Spouse Name', 'text', 'Personal Information'],
  ['mobileNumber', 'Mobile Number', 'tel', 'Personal Information'],
  ['email', 'Email', 'email', 'Personal Information'],
  ['quota', 'Quota', 'text', 'Personal Information'],
  ['departmentalStatus', 'Departmental Status', 'text', 'Personal Information'],
  ['presentCareOf', 'Care Of', 'text', 'Address'],
  ['presentStreetAddress', 'Vill/ Road/ House/ Flat', 'text', 'Address'],
  ['presentDistrict', 'District', 'text', 'Address'],
  ['presentUpazila', 'Upazila/P.S.', 'text', 'Address'],
  ['presentPostOffice', 'Post Office', 'text', 'Address'],
  ['presentPostCode', 'Post Code', 'text', 'Address'],
  ['sscExam', 'SSC Examination', 'text', 'Education: SSC'],
  ['sscRoll', 'SSC Roll No.', 'text', 'Education: SSC'],
  ['sscGroup', 'SSC Group/Subject', 'text', 'Education: SSC'],
  ['sscGroupOther', 'SSC Other Group/Subject', 'text', 'Education: SSC'],
  ['sscBoard', 'SSC Board', 'text', 'Education: SSC'],
  ['sscBoardOther', 'SSC Other Board', 'text', 'Education: SSC'],
  ['sscResultType', 'SSC Result Type', 'text', 'Education: SSC'],
  ['sscResult', 'SSC Result/GPA', 'text', 'Education: SSC'],
  ['sscYear', 'SSC Passing Year', 'text', 'Education: SSC'],
  ['hscExam', 'HSC Examination', 'text', 'Education: HSC'],
  ['hscRoll', 'HSC Roll No.', 'text', 'Education: HSC'],
  ['hscGroup', 'HSC Group/Subject', 'text', 'Education: HSC'],
  ['hscGroupOther', 'HSC Other Group/Subject', 'text', 'Education: HSC'],
  ['hscBoard', 'HSC Board', 'text', 'Education: HSC'],
  ['hscBoardOther', 'HSC Other Board', 'text', 'Education: HSC'],
  ['hscResultType', 'HSC Result Type', 'text', 'Education: HSC'],
  ['hscResult', 'HSC Result/GPA', 'text', 'Education: HSC'],
  ['hscYear', 'HSC Passing Year', 'text', 'Education: HSC'],
  ['graExam', 'Honors Examination', 'text', 'Honors'],
  ['graInstitute', 'Honors University/Institution', 'text', 'Honors'],
  ['graInstituteOther', 'Other Honors Institution', 'text', 'Honors'],
  ['graYear', 'Honors Passing Year', 'text', 'Honors'],
  ['graSubject', 'Honors Subject/Degree', 'text', 'Honors'],
  ['graSubjectOther', 'Other Honors Subject/Degree', 'text', 'Honors'],
  ['graResultType', 'Honors Result Type', 'text', 'Honors'],
  ['graResult', 'Honors Result/GPA', 'text', 'Honors'],
  ['graDuration', 'Honors Course Duration', 'text', 'Honors'],
  ['masExam', 'Masters Examination', 'text', 'Masters'],
  ['masInstitute', 'Masters University/Institution', 'text', 'Masters'],
  ['masInstituteOther', 'Other Masters Institution', 'text', 'Masters'],
  ['masYear', 'Masters Passing Year', 'text', 'Masters'],
  ['masSubject', 'Masters Subject/Degree', 'text', 'Masters'],
  ['masSubjectOther', 'Other Masters Subject/Degree', 'text', 'Masters'],
  ['masResultType', 'Masters Result Type', 'text', 'Masters'],
  ['masResult', 'Masters Result/GPA', 'text', 'Masters'],
  ['masDuration', 'Masters Course Duration', 'text', 'Masters']
].map(([key, label, type, section]) => ({ key, label, type, section, value: '', custom: false }));

let profileFields = defaultFields.map((field) => ({ ...field }));

function renderFields() {
  fieldsContainer.replaceChildren();
  const sectionNames = [
    'Personal Information',
    'Address',
    'Education: SSC',
    'Education: HSC',
    'Honors',
    'Masters',
    'Custom Fields'
  ];

  sectionNames.forEach((sectionName) => {
    const sectionFields = profileFields
      .map((field, index) => ({ field, index }))
      .filter(({ field }) => (field.section || 'Custom Fields') === sectionName);
    if (!sectionFields.length) return;

    const section = document.createElement('section');
    section.className = 'profile-section';
    section.classList.add('active')
    const heading = document.createElement('div');
    heading.className = 'profile-section-heading';
    heading.addEventListener('click', () => { expandOrCollapse(section) })
    const title = document.createElement('h3');
    title.textContent = sectionName;
    heading.append(title);

    const grid = document.createElement('div');
    grid.className = 'profile-fields';

    sectionFields.forEach(({ field, index }) => {
      const card = document.createElement('div');
      card.className = 'profile-field';

      const fieldHeading = document.createElement('div');
      fieldHeading.className = 'field-heading';
      const label = document.createElement('label');
      label.htmlFor = `profile-${field.key}`;
      label.textContent = field.label;
      const keyText = document.createElement('span');
      keyText.className = 'field-key';
      keyText.textContent = field.key;
      label.append(keyText);
      fieldHeading.append(label);

      if (field.custom) {
        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'field-remove';
        removeButton.textContent = 'Remove';
        removeButton.prepend(createActionIcon('delete'));
        removeButton.setAttribute('aria-label', `Remove ${field.label}`);
        removeButton.addEventListener('click', () => {
          profileFields.splice(index, 1);
          renderFields();
        });
        fieldHeading.append(removeButton);
      }

      const control = field.type === 'textarea'
        ? document.createElement('textarea')
        : document.createElement('input');
      if (field.type !== 'textarea') control.type = field.type;
      control.id = `profile-${field.key}`;
      control.name = field.key;
      control.value = field.value || '';
      control.placeholder = field.label;
      control.dataset.profileKey = field.key;
      control.autocomplete = 'true';
      control.className = 'profile-value';
      control.addEventListener('input', () => { field.value = control.value; });

      const controlWrap = document.createElement('div');
      controlWrap.className = 'field-control';
      controlWrap.append(control);
      card.append(fieldHeading, controlWrap);
      grid.append(card);
    });

    section.append(heading, grid);
    fieldsContainer.append(section);
  });
}

function showCustomFieldEditor() {
  if (document.getElementById('customFieldEditor')) return;

  const editor = document.createElement('div');
  editor.id = 'customFieldEditor';
  editor.className = 'custom-field-editor';

  const makeInput = (labelText, name, placeholder) => {
    const wrapper = document.createElement('label');
    wrapper.textContent = labelText;
    const input = document.createElement('input');
    input.name = name;
    input.className = 'custom-field-input';
    input.placeholder = placeholder;
    input.required = true;
    wrapper.append(input);
    return { wrapper, input };
  };

  const labelField = makeInput('Field label', 'customLabel', 'e.g. Emergency contact');
  const nameField = makeInput('Input name', 'customName', 'e.g. emergencyContact');
  const typeLabel = document.createElement('label');
  typeLabel.textContent = 'Input type';
  const typeSelect = document.createElement('select');
  typeSelect.className = 'custom-field-input';
  [['text', 'Text'], ['email', 'Email'], ['tel', 'Phone'], ['date', 'Date'], ['number', 'Number'], ['url', 'URL'], ['textarea', 'Long text']]
    .forEach(([value, text]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = text;
      typeSelect.append(option);
    });
  typeLabel.append(typeSelect);

  const createButton = document.createElement('button');
  createButton.type = 'button';
  createButton.textContent = 'Create';
  createButton.prepend(createActionIcon('add'));
  createButton.addEventListener('click', () => {
    const key = nameField.input.value.trim();
    const label = labelField.input.value.trim();
    if (!label || !/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) {
      saveStatus.textContent = 'Enter a label and a valid input name (letters, numbers, underscores).';
      return;
    }
    if (profileFields.some((field) => field.key.toLowerCase() === key.toLowerCase())) {
      saveStatus.textContent = 'That input name already exists.';
      return;
    }
    profileFields.push({ key, label, type: typeSelect.value, section: 'Custom Fields', value: '', custom: true });
    editor.remove();
    saveStatus.textContent = '';
    renderFields();
    document.getElementById(`profile-${key}`)?.focus();
  });

  editor.append(labelField.wrapper, nameField.wrapper, typeLabel, createButton);
  fieldsContainer.append(editor);
  labelField.input.focus();
}

async function loadProfile() {
  let profiles = await SmartGovProfiles.getProfiles();
  if (!profiles.length) {
    await SmartGovProfiles.createProfile('My Profile', defaultFields.map((field) => ({ ...field })));
    profiles = await SmartGovProfiles.getProfiles();
  }
  const profile = await SmartGovProfiles.getActiveProfile();
  renderProfilePicker(profiles, profile?.id);
  if (Array.isArray(profile?.fields)) {
    const savedByKey = new Map(profile.fields.map((field) => [field.key, field]));
    profileFields = defaultFields.map((field) => ({ ...field, ...(savedByKey.get(field.key) || {}) }));
    profile.fields.forEach((field) => {
      if (field.custom && !profileFields.some((item) => item.key === field.key)) {
        profileFields.push({ ...field, custom: true });
      }
    });
  } else if (profile) {
    // Keep profile values from the previous fixed-field version when they map to a new field.
    const legacyMap = { firstName: 'applicantNameEn', lastName: 'applicantNameEn', phone: 'mobileNumber', address: 'presentStreetAddress', city: 'presentDistrict', postalCode: 'presentPostCode', governmentId: 'nationalId' };
    profileFields = profileFields.map((field) => ({ ...field, value: profile[field.key] || profile[Object.keys(legacyMap).find((key) => legacyMap[key] === field.key)] || '' }));
  }
  renderFields();
}

function getCurrentFields() {
  return profileFields.map((field) => ({ ...field, value: document.querySelector(`[data-profile-key="${CSS.escape(field.key)}"]`)?.value ?? field.value ?? '' }));
}

async function saveCurrentProfile(showStatus = false) {
  const current = await SmartGovProfiles.getActiveProfile();
  if (!current) return null;
  const saved = await SmartGovProfiles.saveProfile({ ...current, fields: getCurrentFields() });
  profileFields = saved.fields;
  if (showStatus) {
    saveStatus.textContent = 'Profile saved';
    setTimeout(() => { saveStatus.textContent = ''; }, 2400);
  }
  return saved;
}

function renderProfilePicker(profiles, activeId) {
  profileList.replaceChildren();
  profiles.forEach((profile) => {
    const item = document.createElement('label');
    item.className = 'profile-list-item';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'activeProfile';
    radio.value = profile.id;
    radio.checked = profile.id === activeId;
    radio.setAttribute('aria-label', `Use ${profile.name}`);
    const name = document.createElement('span');
    name.className = 'profile-list-name';
    name.textContent = profile.name;
    item.append(radio, name);
    profileList.append(item);
  });
  const hasProfiles = profiles.length > 0;
  renameProfileButton.disabled = !hasProfiles;
  deleteProfileButton.disabled = !hasProfiles;
  clearProfileButton.disabled = !hasProfiles;
}

saveProfileButton.addEventListener('click', () => saveCurrentProfile(true));

profileList.addEventListener('change', async (event) => {
  if (event.target.name !== 'activeProfile' || !event.target.checked) return;
  await saveCurrentProfile();
  await SmartGovProfiles.setActiveProfile(event.target.value);
  await loadProfile();
});

newProfileButton.addEventListener('click', async () => {
  await saveCurrentProfile();
  const name = prompt('Name this profile:', 'New Profile');
  if (name === null) return;
  const profile = await SmartGovProfiles.createProfile(name, defaultFields.map((field) => ({ ...field })));
  await loadProfile();
  document.getElementById('profileFields')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  saveStatus.textContent = `${profile.name} created`;
});

renameProfileButton.addEventListener('click', async () => {
  const profile = await SmartGovProfiles.getActiveProfile();
  if (!profile) return;
  await saveCurrentProfile();
  const name = prompt('Rename profile:', profile.name);
  if (name === null || !name.trim()) return;
  await SmartGovProfiles.renameProfile(profile.id, name);
  renderProfilePicker(await SmartGovProfiles.getProfiles(), profile.id);
});

deleteProfileButton.addEventListener('click', async () => {
  const profile = await SmartGovProfiles.getActiveProfile();
  const profiles = await SmartGovProfiles.getProfiles();
  if (!profile) return;
  if (profiles.length === 1) {
    saveStatus.textContent = 'Create another profile before deleting this one.';
    return;
  }
  if (!confirm(`Delete “${profile.name}”? This cannot be undone.`)) return;
  await SmartGovProfiles.deleteProfile(profile.id);
  await loadProfile();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  await saveCurrentProfile(true);
});

/* Save before switching or deleting so edits are not lost. */
clearProfileButton.addEventListener('click', async () => {
  if (!confirm('Clear all values in this profile? Custom fields will be kept.')) return;
  profileFields = getCurrentFields().map((field) => ({ ...field, value: '' }));
  renderFields();
  await saveCurrentProfile();
  saveStatus.textContent = 'Profile values cleared';
  setTimeout(() => { saveStatus.textContent = ''; }, 2400);
});

exportProfilesButton.addEventListener('click', async () => {
  await saveCurrentProfile();
  const profiles = await SmartGovProfiles.getProfiles();
  if (!profiles.length) {
    saveStatus.textContent = 'There are no profiles to export.';
    return;
  }
  const activeProfile = await SmartGovProfiles.getActiveProfile();
  const backup = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    activeProfileId: activeProfile?.id || null,
    profiles
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `smartgov-profiles-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  saveStatus.textContent = `${profiles.length} profile${profiles.length === 1 ? '' : 's'} exported`;
});

importProfilesButton.addEventListener('click', () => importProfilesFile.click());

function validateBackup(payload) {
  if (!payload || payload.format !== BACKUP_FORMAT || payload.version !== BACKUP_VERSION) {
    throw new Error('This is not a supported SmartGov profile backup.');
  }
  if (!Array.isArray(payload.profiles) || payload.profiles.length < 1 || payload.profiles.length > 100) {
    throw new Error('The backup must contain between 1 and 100 profiles.');
  }

  return payload.profiles.map((profile, profileIndex) => {
    if (!profile || typeof profile.name !== 'string' || !profile.name.trim() || !Array.isArray(profile.fields) || profile.fields.length > 1000) {
      throw new Error(`Profile ${profileIndex + 1} has invalid profile data.`);
    }
    const seenKeys = new Set();
    const fields = profile.fields.map((field, fieldIndex) => {
      if (!field || typeof field.key !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(field.key)
        || typeof field.label !== 'string' || !field.label.trim() || !allowedFieldTypes.has(field.type)
        || !['string', 'number', 'boolean'].includes(typeof field.value)) {
        throw new Error(`Profile ${profileIndex + 1}, field ${fieldIndex + 1} is invalid.`);
      }
      const normalizedKey = field.key.toLocaleLowerCase();
      if (seenKeys.has(normalizedKey)) throw new Error(`Profile ${profileIndex + 1} contains duplicate field names.`);
      seenKeys.add(normalizedKey);
      return {
        key: field.key,
        label: field.label.trim(),
        type: field.type,
        section: typeof field.section === 'string' ? field.section : 'Custom Fields',
        value: String(field.value),
        custom: Boolean(field.custom)
      };
    });
    const updatedAt = typeof profile.updatedAt === 'string' && Number.isFinite(Date.parse(profile.updatedAt))
      ? profile.updatedAt
      : new Date().toISOString();
    return { name: profile.name.trim(), fields, updatedAt };
  });
}

importProfilesFile.addEventListener('change', async () => {
  const file = importProfilesFile.files?.[0];
  importProfilesFile.value = '';
  if (!file) return;
  try {
    if (file.size > MAX_BACKUP_SIZE) throw new Error('The backup file is larger than 5 MB.');
    const payload = JSON.parse(await file.text());
    const profiles = validateBackup(payload);
    if (!confirm(`Import ${profiles.length} profile${profiles.length === 1 ? '' : 's'}? Existing profiles will be kept; name conflicts will be renamed.`)) return;

    await saveCurrentProfile();
    const sourceActiveIndex = payload.profiles.findIndex((profile) => profile.id === payload.activeProfileId);
    const addedProfiles = await SmartGovProfiles.importProfiles(profiles, sourceActiveIndex);
    await loadProfile();
    saveStatus.textContent = `${addedProfiles.length} profile${addedProfiles.length === 1 ? '' : 's'} imported`;
  } catch (error) {
    saveStatus.textContent = error instanceof Error ? error.message : 'Unable to import this backup.';
  }
});

/*
 * The extension used one `smartGovProfile` object. Loading it is handled in
 * storage.js, which migrates it into the profiles collection once.
 */
addFieldButton.addEventListener('click', showCustomFieldEditor);

function expandOrCollapse(e) {
  e.classList.toggle('active')
}

loadProfile();
