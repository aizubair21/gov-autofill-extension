const form = document.getElementById('profileForm');
const fieldsContainer = document.getElementById('profileFields');
const saveStatus = document.getElementById('saveStatus');
const clearProfileButton = document.getElementById('clearProfile');
const addFieldButton = document.getElementById('addField');

const defaultFields = [
  ['applicantNameEn', "Applicant's Name", 'text'],
  ['applicantNameBn', 'আবেদনকারীর নাম', 'text'],
  ['fatherNameEn', "Father's Name", 'text'],
  ['fatherNameBn', 'পিতার নাম', 'text'],
  ['motherNameEn', "Mother's Name", 'text'],
  ['motherNameBn', 'মাতার নাম', 'text'],
  ['dateOfBirth', 'Date of Birth', 'date'],
  ['nationality', 'Nationality', 'text'],
  ['religion', 'Religion', 'text'],
  ['gender', 'Gender', 'text'],
  ['nationalId', 'National ID', 'text'],
  ['birthRegistration', 'Birth Registration', 'text'],
  ['passportId', 'Passport ID', 'text'],
  ['maritalStatus', 'Marital Status', 'text'],
  ['mobileNumber', 'Mobile Number', 'tel'],
  ['email', 'Email', 'email'],
  ['quota', 'Quota', 'text'],
  ['departmentalStatus', 'Departmental Status', 'text'],
  ['presentCareOf', 'Care Of', 'text'],
  ['presentStreetAddress', 'Vill/ Road/ House/ Flat', 'text'],
  ['presentDistrict', 'District', 'text'],
  ['presentUpazila', 'Upazila/P.S.', 'text'],
  ['presentPostOffice', 'Post Office', 'text'],
  ['presentPostCode', 'Post Code', 'text'],
  ['sscExam', 'SSC Examination', 'text'],
  ['sscRoll', 'SSC Roll No.', 'text'],
  ['sscGroup', 'SSC Group/Subject', 'text'],
  ['sscGroupOther', 'SSC Other Group/Subject', 'text'],
  ['sscBoard', 'SSC Board', 'text'],
  ['sscBoardOther', 'SSC Other Board', 'text'],
  ['sscResultType', 'SSC Result Type', 'text'],
  ['sscResult', 'SSC Result/GPA', 'text'],
  ['sscYear', 'SSC Passing Year', 'text'],
  ['hscExam', 'HSC Examination', 'text'],
  ['hscRoll', 'HSC Roll No.', 'text'],
  ['hscGroup', 'HSC Group/Subject', 'text'],
  ['hscGroupOther', 'HSC Other Group/Subject', 'text'],
  ['hscBoard', 'HSC Board', 'text'],
  ['hscBoardOther', 'HSC Other Board', 'text'],
  ['hscResultType', 'HSC Result Type', 'text'],
  ['hscResult', 'HSC Result/GPA', 'text'],
  ['hscYear', 'HSC Passing Year', 'text'],
  ['graExam', 'Graduate Examination', 'text'],
  ['graInstitute', 'Graduate University/Institution', 'text'],
  ['graInstituteOther', 'Other Graduate Institution', 'text'],
  ['graYear', 'Graduate Passing Year', 'text'],
  ['graSubject', 'Graduate Subject/Degree', 'text'],
  ['graSubjectOther', 'Other Graduate Subject/Degree', 'text'],
  ['graResultType', 'Graduate Result Type', 'text'],
  ['graResult', 'Graduate Result/GPA', 'text'],
  ['graDuration', 'Graduate Course Duration', 'text'],
  ['masExam', 'Masters Examination', 'text'],
  ['masInstitute', 'Masters University/Institution', 'text'],
  ['masInstituteOther', 'Other Masters Institution', 'text'],
  ['masYear', 'Masters Passing Year', 'text'],
  ['masSubject', 'Masters Subject/Degree', 'text'],
  ['masSubjectOther', 'Other Masters Subject/Degree', 'text'],
  ['masResultType', 'Masters Result Type', 'text'],
  ['masResult', 'Masters Result/GPA', 'text'],
  ['masDuration', 'Masters Course Duration', 'text']
].map(([key, label, type]) => ({ key, label, type, value: '', custom: false }));

let profileFields = defaultFields.map((field) => ({ ...field }));

function renderFields() {
  fieldsContainer.replaceChildren();
  profileFields.forEach((field, index) => {
    const card = document.createElement('div');
    card.className = 'profile-field';

    const heading = document.createElement('div');
    heading.className = 'field-heading';
    const label = document.createElement('label');
    label.htmlFor = `profile-${field.key}`;
    label.textContent = field.label;
    const keyText = document.createElement('span');
    keyText.className = 'field-key';
    keyText.textContent = field.key;
    label.append(keyText);
    heading.append(label);

    if (field.custom) {
      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'field-remove';
      removeButton.textContent = 'Remove';
      removeButton.setAttribute('aria-label', `Remove ${field.label}`);
      removeButton.addEventListener('click', () => {
        profileFields.splice(index, 1);
        renderFields();
      });
      heading.append(removeButton);
    }

    const control = field.type === 'textarea'
      ? document.createElement('textarea')
      : document.createElement('input');
    if (field.type !== 'textarea') control.type = field.type;
    control.id = `profile-${field.key}`;
    control.name = field.key;
    control.value = field.value || '';
    control.dataset.profileKey = field.key;
    control.autocomplete = 'off';
    control.className = 'profile-value';
    control.addEventListener('input', () => { field.value = control.value; });

    const controlWrap = document.createElement('div');
    controlWrap.className = 'field-control';
    controlWrap.append(control);
    card.append(heading, controlWrap);
    fieldsContainer.append(card);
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
    profileFields.push({ key, label, type: typeSelect.value, value: '', custom: true });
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
  const result = await chrome.storage.local.get('smartGovProfile');
  const profile = result.smartGovProfile;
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

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const fields = profileFields.map((field) => ({ ...field, value: document.querySelector(`[data-profile-key="${CSS.escape(field.key)}"]`)?.value || '' }));
  await chrome.storage.local.set({ smartGovProfile: { fields, updatedAt: new Date().toISOString() } });
  profileFields = fields;
  saveStatus.textContent = 'Profile saved';
  setTimeout(() => { saveStatus.textContent = ''; }, 2400);
});

addFieldButton.addEventListener('click', showCustomFieldEditor);

clearProfileButton.addEventListener('click', async () => {
  if (!confirm('Clear all saved profile information?')) return;
  await chrome.storage.local.remove('smartGovProfile');
  profileFields = defaultFields.map((field) => ({ ...field }));
  renderFields();
  saveStatus.textContent = 'Profile cleared';
  setTimeout(() => { saveStatus.textContent = ''; }, 2400);
});

loadProfile();
