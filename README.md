# MATLAB Grader Study Companion

Chrome Manifest V3 companion for MATLAB Grader pages on `grader.mathworks.com`.

## Automatic screenshot-to-script workflow

1. Open the MATLAB Grader assignment and arrange the page so the questions are visible.
2. Click inside the MATLAB **Script** editor.
3. The extension detects the editor interaction, captures the page in overlapping viewport sections (up to 8 captures), and restores the previous scroll position.
4. The screenshots and extracted page text are sent to Gemini.
5. Gemini generates one MATLAB script for the visible questions. The extension inserts it into the Script editor. If the editor already contains code, it asks before replacing it.

The extension never runs, saves, or submits the assignment automatically. Review generated code and verify it before using it. If the page is longer than the capture limit or content is hidden behind menus, the generated response may be incomplete; use a shorter zoom level or arrange the page to show the full question set.

## Manual fallback

Open the **MATLAB Study Companion** dock and use **Generate from current page**. You can copy the generated script if the Grader editor API cannot be detected.

## Setup

1. Open `chrome://extensions`, enable Developer mode, and choose Load unpacked.
2. Select this folder.
3. Open Extension details → Extension options and add a Gemini API key.
4. Open a MATLAB Grader assignment.

The API key is stored in Chrome sync storage and sent directly to Google's Gemini API only when you trigger generation. It is not committed to this repository.

## Existing checks

The original `review.js` and `tests/review.test.js` are retained. Run `node --test tests\\review.test.js` with Node.js installed.

## Permissions

`storage` stores the Gemini key and model choice; `tabs` captures visible page sections; `sidePanel` provides the optional Chrome side panel; host access is limited to MATLAB Grader and Google's Gemini API.
