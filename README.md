# MATLAB Grader Study Companion

A small Chrome Manifest V3 extension that adds a study-review panel to MATLAB Grader pages on `grader.mathworks.com`.

## What it does

- Lets you paste your own MATLAB attempt into a panel at the bottom of the page.
- Offers lightweight prompts about unfinished markers, array-operation intent, outputs, and edge cases.
- Runs locally in the browser. It has no network requests, storage, or permissions.

The extension does not read the Grader editor, generate complete answers, fill the editor, or submit work. Its checks are intentionally limited and are not a MATLAB parser or proof that code is correct.

## Install in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose this folder.
4. Open a MATLAB Grader page on `grader.mathworks.com`; use **Study review** near the bottom-right of the page.

The host match covers pages and assignment links on that MATLAB Grader domain. It does not run on unrelated domains.

## Run the checks

With Node.js installed, run:

```powershell
node --test tests\review.test.js
```
