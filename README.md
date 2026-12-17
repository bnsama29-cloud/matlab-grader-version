# MATLAB Grader Study Companion

Chrome Manifest V3 companion for MATLAB Grader pages on `grader.mathworks.com`.

## Exact two-click workflow

1. Open a MATLAB Grader assignment and arrange/zoom the page so the complete set of questions can be captured.
2. Click the blue **MATLAB Study Companion** button at the bottom-right. The extension captures the page in up to 8 overlapping viewport screenshots, extracts visible page text, and restores the original scroll position. It does not call Gemini yet.
3. Click inside the MATLAB Grader **Script** editor. That click triggers the Gemini request using the screenshots captured in step 2.
4. Gemini returns one complete MATLAB script. The extension inserts it into the Script editor. If the editor already contains code, it asks before replacing it.

The dock stays minimized after capture so it does not cover the Script editor. If capture fails, the companion opens and displays the error. If you click the Script editor before capturing, the companion asks you to click its blue button first.

## Important notes

- The capture is performed only after the user clicks the blue companion button.
- Gemini is called only after the user clicks inside the Script editor.
- The page is captured in viewport-sized sections, with an upper limit of 8 screenshots. If the assignment is longer, zoom out or arrange the page so all questions fit within those sections.
- The extension does not run, save, or submit the assignment automatically.
- If the editor API is not recognized on a particular Grader page, the generated script is shown in the companion panel for copying.

## Setup

1. Open `chrome://extensions`, enable Developer mode, and choose Load unpacked.
2. Select this folder.
3. Open Extension details → Extension options and add a Gemini API key.
4. Open a MATLAB Grader assignment and follow the two-click workflow above.

The API key is stored in Chrome sync storage and sent directly to Google's Gemini API only after the Script editor click triggers generation. It is not committed to this repository.

## Existing checks

The original `review.js` and `tests/review.test.js` are retained. Run `node --test tests\\review.test.js` with Node.js installed.

## Permissions

`storage` stores the Gemini key and model choice; `tabs` captures visible page sections; `sidePanel` provides the optional Chrome side panel; host access is limited to MATLAB Grader and Google's Gemini API.


## Version 2.2.0 improvements
- Editor click detection also runs inside embedded frames, with a message bridge back to the main page.
- The companion button remains visible and displays capture/generation status.
- Screenshot capture is limited to six overlapping JPEG viewport captures at reduced quality to reduce request size.
- The default model is now `gemini-3.8-flash`; the previous Gemini 2.x defaults are outdated. Google's current model documentation lists Gemini 3.8 Flash as a stable general-purpose model. See https://firebase.google.com/docs/ai-logic/models.
