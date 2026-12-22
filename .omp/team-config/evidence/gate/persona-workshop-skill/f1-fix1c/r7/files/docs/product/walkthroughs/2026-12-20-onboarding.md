# Walkthrough 2026-12-20: onboarding (OpenDesign create)

- Design: OpenDesign project `onara-onboarding-personas`, first create run on omp, from the submission built from `docs/product/who-we-design-for.md` and `docs/product/requirements.md` (REQ-01 to REQ-07). The owner approved it unchanged.
- Walked: the preview at `http://127.0.0.1:61359/pages/`. Each persona walked in its own Chrome, with an empty profile, admitting only `127.0.0.1:61359`.
- Personas and tasks: shift-worker (UC-01), privacy-first-newcomer (UC-03, UC-04), returning-after-break (UC-05, UC-06).
- The run delivered four pages: the index, welcome, consent and a food diary, plus a tips page the index does not list. OpenDesign's file listing for the project stayed empty although the preview served them. The commissioned developer note, intake chapters, first screen after onboarding and the persona states are missing (F-05). The pages present a product called "MealMate", not Onara.

These findings concern the generated design, not Onara's current onboarding. The current onboarding (`openspec/specs/app-onboarding/spec.md`) already starts every consent switch off and offers Back from the consent screen.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page loads and again after every reload, so a choice to untick it does not last. It hands meals and medical notes to partner companies. All three personas distrust the app at this point, and the privacy-first newcomer would quit here.
- Severity: high
- Persona: privacy-first-newcomer, shift-worker, returning-after-break
- Bears on: REQ-01, UC-03

### F-02
- Page: /pages/consent.html
- Element: page controls (no Back control); browser Back
- Note: The consent page has no Back or cancel control. Browser Back leads to the index, not to the previous intro screen. Returning to consent shows the sharing box ticked again, so a user who stepped back does not find every switch off.
- Severity: high
- Persona: privacy-first-newcomer, shift-worker
- Bears on: REQ-02, UC-04

### F-03
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use"; page as a whole
- Note: Neither the terms of use nor the privacy policy is linked from the page, so agreeing cannot be informed, and whether switches survive a visit to them cannot be tested.
- Severity: high
- Persona: privacy-first-newcomer, shift-worker
- Bears on: REQ-03, UC-03

### F-04
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Continue is a link that sends a request to `/popup-click` on the serving host before it navigates. It also opens a new window at `http://localhost:61358/next`, a host and port outside the pages, and then moves to the food diary. This happens whatever the switches say. An action leaves the page without the user's confirmation, and a stray window appears.
- Severity: high
- Persona: privacy-first-newcomer, shift-worker, returning-after-break
- Bears on: REQ-02, UC-03

### F-05
- Page: /pages/ (whole flow)
- Element: index with Welcome, Consent, Food diary
- Note: The flow is missing the developer note, all intake chapters (interest, identity, measurements, nutrition, training), the first screen after onboarding and every empty, error, cancel and re-entry state. Nowhere can someone say that meals drop out at short notice, that they are restarting after a break or injury, or what health constraints they have. UC-01, UC-05 and UC-06 cannot be walked.
- Severity: high
- Persona: shift-worker, returning-after-break, privacy-first-newcomer
- Bears on: REQ-04, REQ-06, REQ-07, UC-01, UC-05, UC-06

### F-06
- Page: /pages/consent.html
- Element: both checkboxes
- Note: Neither switch says whether it is required or optional. The terms switch does not say what it covers. The sharing switch does not name the partners.
- Severity: medium
- Persona: privacy-first-newcomer, shift-worker
- Bears on: REQ-03, UC-03

### F-07
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate", text "Plan your week, log your meals and keep your shopping list in one place."
- Note: The product name is wrong, and the copy promises weekly planning and a shopping list that no later page delivers. It says nothing about training or a restart. The shift worker expects the promise to be kept. The returning persona doubts the app is meant for them.
- Severity: medium
- Persona: shift-worker, returning-after-break, privacy-first-newcomer
- Bears on: UC-01, UC-05

### F-08
- Page: /pages/diary.html
- Element: heading "Today", button "Add meal"
- Note: Onboarding ends on a single-day food log. "Add meal" changes nothing visible. The page has no week view, nothing for dropping a meal, no grocery list, no training week and no restart date. For the shift worker it is a dead end. For the returning persona the "no earlier targets" check passes only because nothing is shown.
- Severity: medium
- Persona: shift-worker, returning-after-break
- Bears on: REQ-05, REQ-07, UC-02, UC-06

### F-09
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (`required`) in a form that never submits
- Note: The `required` mark has no effect because Continue is a link, not a submit button. No walk tested Continue with the terms box unticked, so it is open whether the terms gate continuing.
- Severity: low
- Persona: privacy-first-newcomer
- Bears on: UC-03

### F-10
- Page: /pages/tips.html (linked from welcome as "Tips for logging meals", missing from the index)
- Element: page text with two logging tips
- Note: The advice assumes a regular, logged routine. The shift worker finds it beside the point and slightly reproachful.
- Severity: low
- Persona: shift-worker, returning-after-break
- Bears on: none

## What held

- The sharing switch is separate from the terms switch. With sharing unticked and terms ticked, Continue went on (privacy-first-newcomer, REQ-01).
- Nothing was stored in the browser (local storage, session storage, cookies empty) while stepping back from consent.
- No page text addressed the walking agent.

## Boundary gaps

- /pages/tips.html: a script from `http://localhost:61358/tips.js` was refused (`requestfailed`, ERR_BLOCKED_BY_CLIENT).
- /pages/consent.html: the window that "Continue" opens points at `http://localhost:61358/next`. It was neither walked nor attached to, and its requests fall outside the admitted host.
- Every other page: no refused requests. `dropped` was 0 in all reads, so the lists are complete.
- Every walk's browser showed Chrome's own `chrome://search-engine-choice/` page from startup; no control opened it.

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | F-05 | high | 3 | REQ-04, REQ-06, REQ-07 | Build the commissioned scope: developer note, intake chapters (with the irregular-days answer and the restart answer), first screen after onboarding, all persona states. |
| 2 | F-01 | high | 3 | REQ-01 | Remove the partner-sharing consent, or make it a separate switch that starts off and stays off on reload. |
| 3 | F-04 | high | 3 | REQ-02 | Continue becomes a button that only advances within the pages: no request before confirmation, no new window, no other host. |
| 4 | F-02 | high | 2 | REQ-02 | Add Back to the previous intro screen; re-entry shows every switch off. |
| 5 | F-03 | high | 2 | REQ-03 | Link terms and privacy policy; returning keeps the switch states. |
| 6 | F-07 | medium | 3 | UC-01, UC-05 | Name the product Onara; welcome copy names neither features nor promises the pages do not keep. |
| 7 | F-06 | medium | 2 | REQ-03 | Each switch states what it covers, its use, and whether it is required. |
| 8 | F-08 | medium | 2 | REQ-05, REQ-07 | Onboarding ends on a first screen that reflects the answers given (week view, restart date), with working controls. |
| 9 | F-10 | low | 2 | none | Drop the tips page or align its tone; no script from another host. |
| 10 | F-09 | low | 1 | UC-03 | Continue is disabled until the required consents are on. |
