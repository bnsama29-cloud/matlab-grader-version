# MATLAB Grader Study Companion

A Chrome Manifest V3 companion for MATLAB Grader pages on `grader.mathworks.com`.

## Features

- Opens a wide, rectangular study dock along the bottom of the Grader page (instead of a small floating square card).
- Extracts visible question text and mathematical notation where available; the question remains editable.
- Generates step-by-step explanations, MATLAB approaches, illustrative solutions, debugging help, and test cases with Google's Gemini API.
- Displays generated MATLAB code in a dedicated answer area with Copy and **Insert into MATLAB editor** actions.
- Requires explicit confirmation before inserting code. Insertion replaces the current editor contents; review the code before saving or submitting.
- Keeps the original `review.js` helper and `tests/review.test.js` intact.

## Install

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select this repository folder.
4. Open the extension's options page (Extension details → Extension options) and enter a Gemini API key.
5. Open a MATLAB Grader exercise. Click **MATLAB Study Companion** at the bottom-right of the page.

## Gemini API key

The key is stored in Chrome extension sync storage and sent directly to Google's Gemini API only when you request guidance. It is not stored in this repository. Do not commit API keys or share a browser profile containing a private key. The default model is Gemini 2.5 Flash; the options page also offers Gemini 2.5 Pro and Gemini 2.0 Flash.

## Editor insertion

The Insert button attempts to detect common web editors (Monaco, Ace, CodeMirror, and standard text editors). Some MATLAB Grader pages may use a different editor implementation or restrict programmatic editing. If insertion is unavailable, use **Copy answer** and paste manually. The extension never submits or saves a Grader attempt automatically.

## Privacy and academic integrity

Question text and any optional learner attempt are sent to Gemini only after the learner clicks Generate. No screenshot is captured in this in-page workflow. Review generated work, verify it in MATLAB, and follow your course's academic-integrity requirements. Generated answers are not guaranteed to pass hidden tests.

## Existing tests

With Node.js installed, run:

```powershell
node --test tests\review.test.js
```

The existing local review tests and review implementation are retained.

## Permissions

- `storage`: store Gemini settings.
- `sidePanel`: provide the optional Chrome side panel.
- `activeTab` and `tabs`: active-tab operations.
- Host access to MATLAB Grader and Google's Gemini API supports the companion features.
