# SmartGov Autofill

SmartGov Autofill is a Chromium browser extension for filling government and public-service forms more quickly. It stores multiple reusable profiles locally in the browser and matches the selected profile's values with form fields on the active page.

## About

The extension includes fields for:

- Personal information
- Present address
- SSC and HSC education details
- Honors and master's degree details
- Custom fields

Profile data is saved in Chrome's local extension storage. Create separate profiles for different applicants or use cases, then choose the active profile in the extension popup or profile settings. The extension does not send saved profile information to a server.

## Installation

1. Open `chrome://extensions` in a Chromium-based browser.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `SmartGov-Autofill` folder from this repository.

## Basic Usage

1. Click the SmartGov Autofill extension icon.
2. Select **Manage profile**.
3. Choose an existing profile or click **New** to create one. Profiles can be renamed or deleted from profile settings.
4. Enter the required personal, address, and education information.
5. Add custom fields if needed.
6. Click **Save profile**.
7. Open the government or public-service form you want to complete.
8. Choose the profile to use in the extension popup and click **Fill this form**.

To capture values already entered on a form, open the popup and click **Save form data to profile**. The extension reads only fields it can match to the active profile, skips blank values, passwords, and checkboxes, and saves the matched values locally without clearing unmatched profile fields. Review the profile before reusing the captured data.

Fields filled by the extension are marked as filled for the current page. Use **Clear filled fields** from the popup to remove values added by the extension.

Use **Clear values** to empty the selected profile while keeping its custom fields, or **Delete** to remove the selected profile entirely. Existing single-profile data is migrated into a profile the first time the updated extension is opened.

Use **Export profiles** in profile settings to download a JSON backup of all profiles. **Import backup** validates a SmartGov JSON backup and adds its profiles without replacing existing profiles; name conflicts are automatically renamed. Importing activates the backup's previously active profile.

## Privacy

Data is stored locally in the browser using `chrome.storage.local`. Review each form before submitting it, and use **Clear values** or **Clear filled fields** when you no longer need the saved or entered information.
