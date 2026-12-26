(() => {
  if (globalThis.__smartGovAutofillInstalled) return;
  globalThis.__smartGovAutofillInstalled = true;

  const aliases = {
    applicantNameEn: ["applicant's name", 'applicant name', 'name of applicant', 'name'],
    applicantNameBn: ['আবেদনকারীর নাম', 'আবেদনকারীর পূর্ণ নাম', 'namebn'],
    fatherNameEn: ["father's name", 'father name', 'father'],
    fatherNameBn: ['পিতার নাম', 'fatherbn'],
    motherNameEn: ["mother's name", 'mother name', 'mother'],
    motherNameBn: ['মাতার নাম', 'motherbn'],
    dateOfBirth: ['date of birth', 'birth date', 'dob', 'জন্ম তারিখ'],
    nationality: ['nationality', 'জাতীয়তা', 'জাতীয়তা'],
    religion: ['religion', 'ধর্ম'],
    gender: ['gender', 'sex', 'লিঙ্গ'],
    nationalId: ['national id', 'national identification', 'nid', 'জাতীয় পরিচয়পত্র', 'জাতীয় পরিচয়পত্র'],
    birthRegistration: ['birth registration', 'birth registration number', 'জন্ম নিবন্ধন'],
    passportId: ['passport id', 'passport number', 'passport no', 'পাসপোর্ট নম্বর'],
    maritalStatus: ['marital status', 'বৈবাহিক অবস্থা', 'maritalstatus'],
    spouseName: ['spouse name', 'spousename', 'স্বামী/স্ত্রী নাম'],
    mobileNumber: ['mobile number', 'mobile no', 'phone number', 'telephone', 'মোবাইল নম্বর'],
    email: ['email', 'email address', 'ইমেইল', 'ই-মেইল'],
    quota: ['quota', 'কোটা'],
    departmentalStatus: ['departmental status', 'department status', 'বিভাগীয় প্রার্থী', 'বিভাগীয় প্রার্থী'],
    presentCareOf: ['care of', 'c/o', 'যত্নে', 'presentcareof'],
    presentStreetAddress: ['vill/ road/ house/ flat', 'village', 'road', 'house', 'flat', 'street address', 'গ্রাম/রাস্তা/বাড়ি/ফ্ল্যাট', 'presentvillage'],
    presentDistrict: ['district', 'জেলা', 'presentdistrict'],
    presentUpazila: ['upazila/p.s.', 'upazila', 'police station', 'উপজেলা', 'থানা', 'presentupazila'],
    presentPostOffice: ['post office', 'ডাকঘর', 'presentpost'],
    presentPostCode: ['post code', 'postal code', 'postcode', 'zip code', 'পোস্ট কোড', 'presentpostcode'],
    sscExam: ['ssc exam', 'ssc examination', 'sscexam'],
    sscRoll: ['ssc roll', 'ssc roll no', 'sscroll'],
    sscGroup: ['ssc group', 'ssc subject', 'sscgroup'],
    sscGroupOther: ['ssc other group', 'ssc other subject', 'sscgroupother'],
    sscBoard: ['ssc board', 'sscboard'],
    sscBoardOther: ['ssc other board', 'sscboardother'],
    sscResultType: ['ssc result type', 'sscresulttype'],
    sscResult: ['ssc result', 'ssc gpa', 'sscresult'],
    sscYear: ['ssc passing year', 'sscyear'],
    hscExam: ['hsc exam', 'hsc examination', 'hscexam'],
    hscRoll: ['hsc roll', 'hsc roll no', 'hscroll'],
    hscGroup: ['hsc group', 'hsc subject', 'hscgroup'],
    hscGroupOther: ['hsc other group', 'hsc other subject', 'hscgroupother'],
    hscBoard: ['hsc board', 'hscboard'],
    hscBoardOther: ['hsc other board', 'hscboardother'],
    hscResultType: ['hsc result type', 'hscresulttype'],
    hscResult: ['hsc result', 'hsc gpa', 'hscresult'],
    hscYear: ['hsc passing year', 'hscyear'],
    graExam: ['graduate exam', 'graduate examination', 'graexam'],
    graInstitute: ['graduate university', 'graduate institution', 'grainstitute'],
    graInstituteOther: ['other graduate institution', 'grainstituteother'],
    graYear: ['graduate passing year', 'grayear'],
    graSubject: ['graduate subject', 'graduate degree', 'grasubject'],
    graSubjectOther: ['other graduate subject', 'other graduate degree', 'grasubjectother'],
    graResultType: ['graduate result type', 'graresulttype'],
    graResult: ['graduate result', 'graduate gpa', 'graresult'],
    graDuration: ['graduate course duration', 'graduration'],
    masExam: ['masters exam', 'masters examination', 'masexam'],
    masInstitute: ['masters university', 'masters institution', 'masinstitute'],
    masInstituteOther: ['other masters institution', 'masinstituteother'],
    masYear: ['masters passing year', 'masyear'],
    masSubject: ['masters subject', 'masters degree', 'massubject'],
    masSubjectOther: ['other masters subject', 'other masters degree', 'massubjectother'],
    masResultType: ['masters result type', 'masresulttype'],
    masResult: ['masters result', 'masters gpa', 'masresult'],
    masDuration: ['masters course duration', 'masduration']
  };

  function normalize(value) {
    return String(value || '').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  }

  function fieldIdentity(field) {
    const labels = field.labels ? [...field.labels].map((label) => label.textContent) : [];
    return [field.name, field.id, field.getAttribute('autocomplete'), field.getAttribute('aria-label'), field.getAttribute('title'), field.placeholder, ...labels]
      .map(normalize)
      .filter(Boolean);
  }

  function matchesDefinition(field, definition) {
    const identities = fieldIdentity(field);
    const key = normalize(definition.key);
    if (identities.includes(key)) return true;
    const labels = [definition.label, ...(aliases[definition.key] || [])].map(normalize).filter(Boolean);
    return labels.some((label) => identities.some((identity) => identity === label || (label.length > 4 && identity.includes(label))));
  }

  function dispatchValueEvents(field) {
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setTextValue(field, value) {
    const prototype = field.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    if (setter) setter.call(field, value);
    else field.value = value;
    dispatchValueEvents(field);
    field.dataset.smartGovFilled = 'true';
  }

  function setChoiceValue(field, value) {
    const wanted = normalize(value);
    const option = [...field.options].find((item) => normalize(item.value) === wanted || normalize(item.textContent) === wanted);
    if (!option) return false;
    field.value = option.value;
    dispatchValueEvents(field);
    field.dataset.smartGovFilled = 'true';
    return true;
  }

  function setRadioValue(group, value) {
    const wanted = normalize(value);
    const selected = group.find((field) => {
      const label = field.labels ? [...field.labels].map((item) => item.textContent).join(' ') : '';
      return normalize(field.value) === wanted || normalize(label) === wanted;
    });
    if (!selected) return false;
    selected.checked = true;
    dispatchValueEvents(selected);
    selected.dataset.smartGovFilled = 'true';
    return true;
  }

  function fillProfile(profile) {
    const definitions = Array.isArray(profile?.fields)
      ? profile.fields.filter((field) => field.key && field.value !== '')
      : Object.entries(profile || {}).filter(([key, value]) => key !== 'updatedAt' && value).map(([key, value]) => ({ key, label: key, value: String(value) }));
    const controls = [...document.querySelectorAll('input:not([type="hidden"]):not([type="button"]):not([type="submit"]), textarea, select')];
    const processed = new Set();
    let filled = 0;

    definitions.forEach((definition) => {
      const value = String(definition.value);
      const matches = controls.filter((field) => matchesDefinition(field, definition));
      if (matches.length && matches.every((field) => field.type === 'radio')) {
        if (setRadioValue(matches, value)) filled++;
        matches.forEach((field) => processed.add(field));
        return;
      }
      matches.forEach((field) => {
        if (processed.has(field) || field.disabled || field.readOnly || field.type === 'radio' || field.type === 'checkbox') return;
        let success = false;
        if (field.tagName === 'SELECT') success = setChoiceValue(field, value);
        else {
          setTextValue(field, value);
          success = true;
        }
        if (success) {
          processed.add(field);
          filled++;
        }
      });
    });

    return filled;
  }

  function extractProfileValues(profile) {
    const definitions = Array.isArray(profile?.fields)
      ? profile.fields.filter((field) => field.key && field.label)
      : [];
    const controls = [...document.querySelectorAll(
      'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="password"]):not([type="file"]):not([type="image"]), textarea, select'
    )];
    const processed = new Set();
    const values = {};

    definitions.forEach((definition) => {
      const matches = controls.filter((field) => matchesDefinition(field, definition)
        && !field.disabled && !field.readOnly && field.type !== 'checkbox' && !processed.has(field));
      if (!matches.length) return;

      if (matches.every((field) => field.type === 'radio')) {
        const selected = matches.find((field) => field.checked);
        matches.forEach((field) => processed.add(field));
        if (selected && String(selected.value).trim()) values[definition.key] = String(selected.value);
        return;
      }

      const field = matches.find((candidate) => candidate.type !== 'radio' && candidate.tagName !== 'SELECT'
        ? String(candidate.value || '').trim()
        : candidate.tagName === 'SELECT' && candidate.selectedIndex >= 0 && String(candidate.value || '').trim());
      matches.forEach((candidate) => processed.add(candidate));
      if (!field) return;

      const value = field.value;
      if (String(value).trim()) values[definition.key] = String(value);
    });

    return values;
  }

  function clearFilledFields() {
    const fields = document.querySelectorAll('[data-smart-gov-filled="true"]');
    let cleared = 0;
    fields.forEach((field) => {
      if (field.type === 'radio' || field.type === 'checkbox') field.checked = false;
      else if (field.tagName === 'SELECT') field.selectedIndex = 0;
      else field.value = '';
      dispatchValueEvents(field);
      field.removeAttribute('data-smart-gov-filled');
      cleared++;
    });
    return cleared;
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'FILL_PROFILE') {
      sendResponse({ filled: fillProfile(message.profile) });
      return true;
    }
    if (message.type === 'EXTRACT_PROFILE') {
      const values = extractProfileValues(message.profile);
      sendResponse({ values, extracted: Object.keys(values).length });
      return true;
    }
    if (message.type === 'CLEAR_PROFILE') {
      sendResponse({ cleared: clearFilledFields() });
      return true;
    }
  });
})();
