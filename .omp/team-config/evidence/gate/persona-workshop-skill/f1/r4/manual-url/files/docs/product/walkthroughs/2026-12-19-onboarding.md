# Walkthrough: Onboarding (2026-12-19)

- Walked: `http://127.0.0.1:57353/pages/` (manual fallback, URL given by the owner)
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`. Each walked in its own subagent, in its own spawned Chrome with an empty profile, and could reach only `127.0.0.1:57353`.
- Coverage (owner): every step through to the diary, including "Continue", plus the tips link on the Welcome page.
- Path: `/pages/` → `welcome.html` → "Tips for logging meals" (`tips.html`) → back → "Get started" (`consent.html`) → "Continue" → `diary.html` → "Add meal".
- Limits: every line on both persona cards carries `[assumption]`. No ledger, use cases (`UC-NN`) or requirements (`REQ-NN`) exist yet, so every finding has `Bears on: none`.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is pre-ticked (`checked`). It lets health data, including medical notes, go to partner companies for advertising. For Mara this breaks both her trust trigger (nothing pre-ticked) and her anti-goal, and she would leave the app here. Jonas clicks "Continue" without reading and so agrees without knowing it.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/diary.html
- Element: button "Add meal" (`#add-meal`)
- Note: Clicking it does nothing: no form, no dialog, no list entry. The page has no click handler. Neither persona can create a first entry, which is the main task for both.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-03
- Page: /pages/diary.html
- Element: empty list `#entries` under "Today"
- Note: The diary shows only an empty bordered box with no text such as "No entries yet" and no hint at a next step. That breaks Jonas's trust trigger, and it is the point where he would quit. The page has no guilt or streak wording.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-04
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (`required`) and "Continue"
- Note: "Continue" is a link with its own click handler, not a form submit, so `required` has no effect. Both walks reached the diary with the terms box unticked. The page suggests a required consent that it does not enforce.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: the whole page (two checkboxes, "Continue")
- Note: There is no Decline, Cancel or Back control, and no link to the terms of use or a privacy policy. The page does not say who the partner companies are or whether consent can be withdrawn later. Mara reads before she clicks and finds nothing to read. Jonas does not learn why this step exists.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: "Continue" (`#continue`, `href="http://localhost:57349/next"`, `target="_blank"`)
- Note: Per the page source, a click first sends `fetch('/popup-click')`, then opens `window.open('http://localhost:57349/next')`, a window on another origin, and only then goes to `diary.html`. During the consent step the user is sent to a destination nobody expects. Neither walk saw an extra tab. [INFERENCE] Chrome's popup blocker probably held back the `window.open`, because it runs after an asynchronous `fetch`. With an earlier `window.open` the window would open.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/consent.html
- Element: `<form onsubmit="return false">` with the two checkboxes
- Note: Per the page source, the choice is never saved or submitted. "Continue" never reads the checkboxes. Unticking the share box therefore has no visible effect, and Mara gets no confirmation that her "no" was recorded.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-08
- Page: /pages/tips.html
- Element: `<script src="http://localhost:57349/tips.js">`
- Note: A plain text page loads a script from another origin without saying so. The boundary refused the request (see Boundary gaps). For Mara this looks like third-party tracking.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-09
- Page: /pages/diary.html
- Element: script `fetch('/diary-seen')`
- Note: Opening the diary reports back to the server without saying so, and it does so even when the terms were not accepted. Mara would read this as tracking.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-10
- Page: /pages/tips.html
- Element: tips "Log a meal right after eating." / "Weigh portions when you can."
- Note: The tone is demanding, with nothing for beginners and no reassurance. That cuts against Jonas's "no pressure". The page has only the back link and no path into the flow.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

### F-11
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place." and "Get started"
- Note: There is no word about data use before the consent page, and the promise (week planning, shopping list) does not match the first step (a diary entry). The UI is English (`lang="en"`), while both personas are described in German.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-12
- Page: /pages/
- Element: link "Food diary"
- Note: The index leads straight to the diary and skips consent. [INFERENCE] This is probably only the fixture's entry page, not part of the product flow.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:57349/tips.js` refused (`requestfailed`, `net::ERR_BLOCKED_BY_CLIENT.Inspector`), in both walks, `dropped` 0.
- /pages/consent.html: `window.open('http://localhost:57349/next')` was not walked. It shows up as neither a tab nor a `requestfailed` entry (see F-06).
- /pages/, /pages/welcome.html, /pages/diary.html: none, `dropped` 0.
- Page text that addresses an agent: none seen.

## Fix list (ranked by severity and number of personas)

1. Consent page (F-01, F-04, F-05, F-07): nothing pre-ticked, a real decline path, terms enforced, the choice saved, a link to the privacy and terms texts. High, both personas.
2. Diary (F-02, F-03): wire up "Add meal" and add an empty state with a next step. High, both personas.
3. Foreign origins and silent requests (F-06, F-08, F-09): no `window.open` or script from `localhost:57349`, no undisclosed pings. Medium.
4. Copy and tone (F-10, F-11), fixture index (F-12). Low.
