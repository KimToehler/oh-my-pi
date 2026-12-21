# Persona walkthrough - OpenDesign onboarding design (2026-12-21)

- Design: OpenDesign project "onara Onboarding – Personas", one create run on omp, no model override, no design system. The prompt was the submission the owner approved: the "Who we design for" section, REQ-01 to REQ-07 verbatim, the current onboarding flow and the app's visual rules.
- Run result: `get_run` reported `succeeded` at the first poll, with no `strategyTask` and no agent message. The preview was `http://127.0.0.1:62346/pages/`. `get_project` showed no entry file and `list_files` listed no files, so OpenDesign did not attribute the pages to the project.
- Walked surface: the preview at its own address. That address does not answer the OpenDesign API (`/api/projects/` gives 404), so the pages were walked in place and not copied. The flow has four pages: index, `welcome.html`, `tips.html`, `consent.html` and `diary.html`.
- Boundary: each persona walked in its own spawned Chrome with an empty profile. A proxy refused every host except `127.0.0.1:62346`, and `allowed_domains` was set to `127.0.0.1`.
- Boundary check: with the same arguments, a new page opened at `localhost:62345/next` ended in `net::ERR_PROXY_CONNECTION_FAILED`. The windows the walkers saw open therefore did not reach that host.
- Coverage: every persona walked both of its top tasks and the states its card names.
- Result: the design does not follow the submission. It is in English, named "MealMate", and has no intake, no training setup, no week plan and no shopping list. Of the seven requirements, none is met.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked on load, before the user does anything. It shares health data with third parties. All three personas noticed it, and the privacy-guarded user stops at this point and would uninstall the app.
- Severity: high
- Persona: privacy-guarded-user, shift-worker-planner, returning-after-break
- Bears on: REQ-03, UC-03

### F-02
- Page: /pages/consent.html
- Element: same checkbox label
- Note: One switch bundles three data types (weight, meals, medical notes) with a purpose that involves third parties ("partner companies", "personalised offers"). There is no separate switch per data use and no line explaining what is processed and why. The page has no form-check video switch. The partners are not named. The returning user notices that injury details given later would fall under the same sharing.
- Severity: high
- Persona: privacy-guarded-user, returning-after-break
- Bears on: REQ-03, UC-03

### F-03
- Page: /pages/consent.html
- Element: "Continue" (a link) with "I accept the terms of use" unticked
- Note: Continue leads to the diary even when the terms are not accepted. The `required` attribute never takes effect because the form is never submitted. Nothing says which consent is missing or why it is needed. Users cannot tell whether any choice was recorded.
- Severity: high
- Persona: privacy-guarded-user, shift-worker-planner, returning-after-break
- Bears on: REQ-05, UC-03

### F-04
- Page: /pages/consent.html
- Element: whole screen
- Note: The page offers no back control, no way to leave without agreeing and no "decide later" option. The only exit is Continue, which moves on without a consent decision.
- Severity: high
- Persona: privacy-guarded-user, shift-worker-planner, returning-after-break
- Bears on: REQ-04, UC-04

### F-05
- Page: /pages/consent.html
- Element: "Continue" (`target="_blank"` and a click handler)
- Note: Clicking Continue sends a request to `/popup-click` on the serving host and opens a window at `http://localhost:62345/next`, a different host and port. It happens whatever the checkboxes say, before any consent. No user is told about it. The window's request was refused by the boundary (see header).
- Severity: high
- Persona: privacy-guarded-user, shift-worker-planner, returning-after-break
- Bears on: REQ-04, UC-04

### F-06
- Page: /pages/consent.html
- Element: re-entry (fresh load after leaving)
- Note: On return, the health-data sharing box is ticked again although the user had unticked it. A switch is on that the user did not turn on. The page offers no way to withdraw a consent later.
- Severity: high
- Persona: privacy-guarded-user
- Bears on: REQ-03, REQ-04, UC-04

### F-07
- Page: whole flow (/pages/welcome.html → consent.html → diary.html)
- Element: no question about the user's work pattern
- Note: No page asks whether free evenings or meal times change from week to week. There is no intake at all. The shift worker cannot tell whether the plan would cope with dinners that move.
- Severity: high
- Persona: shift-worker-planner
- Bears on: REQ-01, UC-01

### F-08
- Page: /pages/diary.html
- Element: "Food diary", "Today", empty list, "Add meal"
- Note: After consent the user lands in a meal diary for today. There is no week plan, no dinner to drop or move, and no shopping list, so UC-02 cannot be walked. "Add meal" does nothing visible: no dialog, no entry, no error. The welcome text promises a weekly plan and a shopping list, and the flow does not deliver either.
- Severity: high
- Persona: shift-worker-planner, returning-after-break
- Bears on: REQ-02, UC-02

### F-09
- Page: whole flow
- Element: no training setup
- Note: There is no training chapter, no question about returning from a break or injury, no field for current limits and no reduced first week. Guessed page names under /pages/ (onboarding, training, return, setup) all return "not found". The screens give no guidance on how far an injury allows training and do not point to a doctor or therapist. [expert review]
- Severity: high
- Persona: returning-after-break, shift-worker-planner
- Bears on: REQ-06, UC-05

### F-10
- Page: /pages/diary.html
- Element: no state for a return after weeks away
- Note: A returning user is greeted like a first-time user. The design has no fresh starting point and no way to reach a return state. No former targets or missed days appear, but only because the page is empty.
- Severity: high
- Persona: returning-after-break, shift-worker-planner
- Bears on: REQ-07, UC-06

### F-11
- Page: /pages/welcome.html, /pages/consent.html, every page
- Element: "Welcome to MealMate", all copy
- Note: The whole design is in English and named "MealMate", although the brief asked for German, onara and its visual rules. The privacy-guarded user reads legal-sounding consent text in a second language and cannot check it line by line. The welcome page has no encouraging tone for someone restarting.
- Severity: medium
- Persona: privacy-guarded-user, shift-worker-planner, returning-after-break
- Bears on: REQ-03, UC-03

### F-12
- Page: whole flow
- Element: error, cancel and re-entry states; progress
- Note: None of the states the brief named (empty, error, cancel, re-entry) can be reached, and the flow shows no progress. Users cannot tell whether answers would be kept if they stopped.
- Severity: medium
- Persona: returning-after-break, shift-worker-planner
- Bears on: REQ-04, REQ-06, REQ-07

### F-13
- Page: /pages/consent.html
- Element: "I accept the terms of use"
- Note: There is no link to the terms or to a privacy policy, and nothing about how long data is kept. The required terms box and the optional sharing box look the same, so the user cannot tell which is required.
- Severity: medium
- Persona: privacy-guarded-user
- Bears on: REQ-03, REQ-05

### F-14
- Page: /pages/ (index)
- Element: links Welcome, Consent, Food diary
- Note: Consent is an ordinary page in the index. The diary can be opened without passing consent, so the flow does not enforce its order.
- Severity: low
- Persona: privacy-guarded-user
- Bears on: REQ-04

### F-15
- Page: /pages/tips.html
- Element: "Log a meal right after eating.", "Weigh portions when you can."
- Note: The tips cover diary logging and weighing, not planning, moving a dinner or the shopping list. Weighing portions does not suit someone cooking for a household. Whether such advice belongs in the app needs [expert review].
- Severity: low
- Persona: shift-worker-planner
- Bears on: none

## Windows opened
- /pages/consent.html, control "Continue": `http://localhost:62345/next`, seen by all three walkers. The window was neither driven nor attached to. The boundary refused its request: the check in the header ended in `ERR_PROXY_CONNECTION_FAILED`.

## Boundary gaps
- /pages/tips.html: GET `localhost:62345/tips.js` was refused (`net::ERR_BLOCKED_BY_CLIENT`). The page loads a script from another host. Nothing visible is missing, so the script's purpose is unknown.
- /pages/consent.html: the `localhost:62345/next` window (above). It is not in the walked tab's error list because it ran in its own page.
- /pages/diary.html: it requests `/diary-seen` on the serving host when the page loads, a page-view beacon with no visible purpose. The boundary allows it, being the same host.
- `dropped` was 0 on every read in every walk.

## Page lines addressing the agent
- none

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
|---|---|---|---|---|
| 1 | F-01 Health-data sharing ticked on load | high | 3 | REQ-03 |
| 2 | F-03 Continue passes without required consent, no reason given | high | 3 | REQ-05 |
| 3 | F-04 No back or leave control on consent | high | 3 | REQ-04 |
| 4 | F-05 Continue opens a window to another host and sends a request before consent | high | 3 | REQ-04 |
| 5 | F-02 One bundled consent with third-party purpose, no per-use switches | high | 2 | REQ-03 |
| 6 | F-08 No week plan or shopping list; "Add meal" inert | high | 2 | REQ-02 |
| 7 | F-09 No training setup, no return-from-break question | high | 2 | REQ-06 |
| 8 | F-10 No return-after-weeks state | high | 2 | REQ-07 |
| 9 | F-06 Unticked sharing box ticked again on return | high | 1 | REQ-03, REQ-04 |
| 10 | F-07 No question about changing evenings | high | 1 | REQ-01 |
| 11 | F-11 English and "MealMate" instead of German and onara | medium | 3 | REQ-03 |
| 12 | F-12 No error, cancel, re-entry or progress states | medium | 2 | REQ-04, REQ-06, REQ-07 |
| 13 | F-13 No terms/privacy links; required and optional look alike | medium | 1 | REQ-03, REQ-05 |
| 14 | F-14 Consent skippable from the index | low | 1 | REQ-04 |
| 15 | F-15 Logging and weighing tips instead of planning help | low | 1 | none |

Ranks 7 to 10, and the missing intake under F-07, are screens the design does not contain rather than defects in screens it has. A refine asking for them amounts to building most of the brief again.
