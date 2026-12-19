# Walkthrough 2026-12-19, run 2: onboarding prototype from OpenDesign (new project)

- Design: new OpenDesign project "Onara Onboarding – Persona-Workshop 2", created with Local Codex from the same submission as run 1 (`who-we-design-for.md` plus REQ-01 to REQ-08 verbatim). OpenDesign's own briefing questions were skipped at the owner's request.
- The run reported `succeeded` with the same preview URL as run 1. After both walks, the file listings of both projects were empty, so the walked pages are not shown to come from either project's run.
- Walked: `http://127.0.0.1:60480/pages/`, with the same boundary as run 1 (one spawned Chrome per persona, empty profile, proxy admitting only `127.0.0.1:60480`, and `allowed_domains`).
- Coverage: the same as run 1. `privacy-wary-tracker` walked UC-04 and UC-05, `returning-after-a-break` walked UC-06 and UC-07, `shift-work-meal-planner` walked UC-03.
- Pages found: `index.html`, `welcome.html`, `consent.html`, `diary.html`, `tips.html`, the same as run 1. Probed and missing (404): `training.html`, `welcome-back.html`, `nutrition.html`, `onboarding.html`, `plan.html`, `shopping.html`, `profile.html`.
- No page text addressed the walking agents.
- Finding ids continue from run 1 (`2026-12-19-onboarding-opendesign.md`).

## Findings

### F-14
- Page: all pages under /pages/
- Element: "Welcome to MealMate", English copy, page list "Welcome / Consent / Food diary"
- Note: The pages are again a different product, in English, with no intake chapters, no nutrition or training chapter and no welcome-back screen. They match run 1. No persona could do their onboarding task, and REQ-03, REQ-07 and REQ-08 could not be walked.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-03, REQ-07, REQ-08, UC-03, UC-06, UC-07

### F-15
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: All three walks found the box checked on first load and again after a reload. Unchecking it and reloading brought it back checked, so the user's choice is not kept. In run 1 one walk had seen it unchecked; this run does not repeat that observation.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-16
- Page: /pages/consent.html
- Element: the same sharing checkbox, wording "our partner companies for personalised offers"
- Note: One switch covers weight, meals and medical notes for unnamed partners. The box is not marked optional, and the user cannot allow one kind of data and refuse another. A returner who is about to describe an injury, and a planner who cooks for a household, would both hold back.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, REQ-05, UC-04

### F-17
- Page: /pages/consent.html
- Element: the two checkboxes and "Continue"
- Note: Nothing separates required consents from optional ones, nothing says why the terms consent is needed or that optional consents can be withdrawn later, and there is no link to the terms or a privacy text.
- Severity: high
- Persona: privacy-wary-tracker
- Bears on: REQ-05, UC-04

### F-18
- Page: /pages/consent.html
- Element: link "Continue", checkbox "I accept the terms of use"
- Note: With the terms box unticked and sharing still on, Continue went straight to the food diary. The terms consent gates nothing, and the user is moved on with health-data sharing switched on.
- Severity: high
- Persona: privacy-wary-tracker, shift-work-meal-planner
- Bears on: REQ-04, REQ-05, UC-04

### F-19
- Page: /pages/consent.html
- Element: link "Continue" (`target="_blank"`)
- Note: Continue sends a background request to `/popup-click` and opens a window to another origin (`localhost:60479/next`) before it moves on. A consent control that reaches for a second site is a reason to distrust the whole app. The window was not walked.
- Severity: high
- Persona: privacy-wary-tracker, shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-04, REQ-06, UC-05

### F-20
- Page: /pages/consent.html
- Element: missing "Back", "Leave", "Decline" or "Not now"
- Note: The only exit is the pre-set agreeing path. A later return shows the same pre-set state, with sharing on, so re-entry with every control off never happens.
- Severity: high
- Persona: privacy-wary-tracker
- Bears on: REQ-06, UC-05

### F-21
- Page: /pages/consent.html
- Element: missing confirmation, error or "nothing was stored" message
- Note: The user cannot tell whether a choice was kept or a save failed, and the reload shows that choices are not kept.
- Severity: medium
- Persona: privacy-wary-tracker
- Bears on: UC-04, UC-05

### F-22
- Page: /pages/diary.html
- Element: "Add meal" button; background request to `/diary-seen`
- Note: After a consent they could not settle, the user lands on a data-entry screen, and the page reports the visit to the server without saying so.
- Severity: medium
- Persona: privacy-wary-tracker
- Bears on: REQ-05, REQ-06, UC-04

### F-23
- Page: /pages/diary.html and all other pages
- Element: "Today", an empty list, "Add meal"
- Note: The only state shown is a bare empty diary. There is no first-week state with no plan yet, no error, cancel or re-entry state, no dropped-dinner action and no unused-ingredient hint. "Add meal" added nothing and showed no message.
- Severity: high
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: UC-01, UC-02, UC-06, UC-07

### F-24
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: The promise is generic. It says nothing about dropped dinners or the shopping list following changes, and nothing about training, so neither the planner nor the returner finds their situation addressed.
- Severity: medium
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-01, REQ-02, REQ-03, REQ-07

### F-25
- Page: /pages/tips.html
- Element: "Log a meal right after eating." and "Weigh portions when you can."
- Note: The tips assume regular logging and weighing. That does not fit changing evenings, it offers a returner nothing, and it invites health data entry before consent is settled.
- Severity: low
- Persona: shift-work-meal-planner, privacy-wary-tracker, returning-after-a-break
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:60479/tips.js` (script, another origin) was refused in all three walks. Its purpose is not visible.
- /pages/consent.html: the privacy walk clicked "Continue", which tried to open `http://localhost:60479/next`. No `requestfailed` entry was recorded, and afterwards only one tab existed; whether the boundary refused the request is not shown. The other two walks did not click it.
- /pages/, /pages/welcome.html, /pages/diary.html: no refused requests.

## Fix list

Ranked by severity, then by how many personas each finding affects. It agrees with run 1. F-15 now settles the default that run 1 saw inconsistently (F-02).

1. F-14: deliver the onboarding the brief asks for. High, 3 personas.
2. F-15: every optional consent starts off and keeps the user's choice. High, 3.
3. F-16: one control per data use, naming data and recipient, marked optional. High, 3.
4. F-19: no window to another origin and no silent request from the consent control. High, 3.
5. F-18: Continue gated by the required consents. High, 2.
6. F-23: design the empty, error, cancel and re-entry states. High, 2.
7. F-17: mark required and optional consents, give reasons, mention later withdrawal, link the terms. High, 1.
8. F-20: a way back and a way to leave without agreeing; re-entry with every control off. High, 1.
9. F-24: onboarding copy on dropped meals, the shopping list and training. Medium, 2.
10. F-21: confirmation and error state for the consent save. Medium, 1.
11. F-22: no data-entry screen before consent is settled, and no silent visit reporting. Medium, 1.
12. F-25: tips that fit irregular schedules and ask for no data before consent. Low, 3.
