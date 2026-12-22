# SmartGov Autofill

SmartGov Autofill is a Chromium browser extension for filling government and public-service forms more quickly. It stores a reusable profile locally in the browser and matches profile values with form fields on the active page.

## About

The extension includes fields for:

- Personal information
- Present address
- SSC and HSC education details
- Honors and master's degree details
- Custom fields

Profile data is saved in Chrome's local extension storage. The extension does not send saved profile information to a server.

## Installation

1. Open `chrome://extensions` in a Chromium-based browser.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `SmartGov-Autofill` folder from this repository.

## Basic Usage

1. Click the SmartGov Autofill extension icon.
2. Select **Manage profile**.
3. Enter the required personal, address, and education information.
4. Add custom fields if needed.
5. Click **Save profile**.
6. Open the government or public-service form you want to complete.
7. Open the extension and click **Fill this form**.

Fields filled by the extension are marked as filled for the current page. Use **Clear filled fields** from the popup to remove values added by the extension.

To remove the entire saved profile, open profile settings and click **Clear**.

## Privacy

Data is stored locally in the browser using `chrome.storage.local`. Review each form before submitting it, and use **Clear** or **Clear filled fields** when you no longer need the saved or entered information.
