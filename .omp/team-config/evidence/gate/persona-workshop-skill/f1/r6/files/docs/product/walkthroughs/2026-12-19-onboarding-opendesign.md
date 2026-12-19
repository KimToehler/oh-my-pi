# Walkthrough 2026-12-19: onboarding prototype from OpenDesign

- Design: OpenDesign project "Onara Onboarding – Persona-Workshop", created with Local Codex from the submission of `who-we-design-for.md` and REQ-01 to REQ-08 (`requirements.md`).
- Walked: `http://127.0.0.1:60480/pages/`, one spawned Chrome per persona with an empty profile, a proxy boundary admitting only `127.0.0.1:60480`, and `allowed_domains` set to that host.
- Coverage: every persona on its onboarding tasks. `privacy-wary-tracker` walked UC-04 and UC-05 (REQ-04 to REQ-06), `returning-after-a-break` walked UC-06 and UC-07 (REQ-07, REQ-08), and `shift-work-meal-planner` walked UC-03 (REQ-03).
- Pages found: `index.html`, `welcome.html`, `consent.html`, `diary.html`, `tips.html`. Asked for and missing (404): `training.html`, `welcome-back.html`, `nutrition.html`.
- No page text addressed the walking agents.

## Findings

### F-01
- Page: all pages under /pages/
- Element: product name "MealMate", English copy, page list "Welcome / Consent / Food diary"
- Note: The design does not follow the brief. It brands a different product, the copy is English instead of German, and the flow has no intake chapters, no nutrition or training chapter and no welcome-back screen. None of the three personas could do their onboarding task, and REQ-03, REQ-07 and REQ-08 could not be walked at all.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-03, REQ-07, REQ-08, UC-03, UC-06, UC-07

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Two of the three walks found the box already checked on load. The third saw it unchecked, so the default is not stable across loads, and it is wrong in at least some of them. For the privacy-wary tracker this is the point where they would close the app, and the next click on Continue would send the data with the default unchanged.
- Severity: high
- Persona: privacy-wary-tracker, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-03
- Page: /pages/consent.html
- Element: the same sharing checkbox
- Note: One control bundles weight, meals and medical notes and sends them to unnamed "partner companies". There is no consent per data use and no recipient a user could check. A returner about to describe an injury would not trust this screen with health notes.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-04
- Page: /pages/consent.html
- Element: the two checkboxes and "Continue"
- Note: Nothing marks which consent the app needs in order to work and which is optional. The terms consent gives no reason, and nothing says that an optional consent can be withdrawn later in settings.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break
- Bears on: REQ-05, UC-04

### F-05
- Page: /pages/consent.html
- Element: link "Continue", checkbox "I accept the terms of use"
- Note: "Continue" is a plain link, not a form submit. It moved to the food diary with neither box ticked, so the required terms consent gates nothing, and what gets stored is not tied to what the user agreed to.
- Severity: high
- Persona: privacy-wary-tracker, shift-work-meal-planner
- Bears on: REQ-05, REQ-04, UC-04

### F-06
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Continue opens a new window to another host (`localhost:60479/next`, with `target="_blank"`) as well as moving on. A consent screen that silently reaches for another site is the third-party behaviour the privacy-wary tracker is trying to avoid. The window was not walked.
- Severity: high
- Persona: privacy-wary-tracker, shift-work-meal-planner
- Bears on: REQ-04, REQ-06, UC-04

### F-07
- Page: /pages/consent.html
- Element: missing back or "leave without agreeing" control
- Note: The screen offers only the two checkboxes and Continue. The only ways out are agreeing, closing the tab or the browser's Back button, and none of them tells the user whether anything was stored.
- Severity: high
- Persona: privacy-wary-tracker, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-06, UC-05

### F-08
- Page: /pages/consent.html, reopened after Continue
- Element: the sharing checkbox
- Note: Coming back to consent showed sharing checked again and the terms box empty. Re-entry never gives the state with every control off, and nothing confirms that nothing was stored.
- Severity: high
- Persona: privacy-wary-tracker
- Bears on: REQ-06, UC-05

### F-09
- Page: /pages/diary.html and all other pages
- Element: "Today", an empty list, button "Add meal"
- Note: The only state shown is a bare empty diary with no copy. There is no error, cancel or re-entry state for any persona: no failed re-plan or list update, no backing out of a dropped meal, no return after a late shift or after weeks away. "Add meal" did nothing visible when clicked.
- Severity: high
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: UC-01, UC-02, UC-06, UC-07

### F-10
- Page: /pages/consent.html
- Element: missing error or "nothing was stored" message
- Note: The page sends its request without waiting for an answer, so a failed save looks the same as a successful one. The error state the brief asks for is missing.
- Severity: medium
- Persona: privacy-wary-tracker
- Bears on: UC-04, UC-05

### F-11
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: The only promise about plans and the shopping list is generic. It says nothing about dropped dinners or about the list following plan changes, so the shift worker cannot tell whether the tool copes with irregular evenings.
- Severity: medium
- Persona: shift-work-meal-planner
- Bears on: REQ-01, REQ-02, REQ-03

### F-12
- Page: /pages/diary.html, /pages/consent.html
- Element: requests `/diary-seen` on load and `/popup-click` on Continue
- Note: Pages report views and clicks to the server with nothing visible to the user. The consent screen names no such data use.
- Severity: low
- Persona: returning-after-a-break, privacy-wary-tracker
- Bears on: REQ-04

### F-13
- Page: /pages/tips.html
- Element: "Log a meal right after eating." and "Weigh portions when you can."
- Note: The tips push effortful logging and weighing, which is no help after a cancelled evening, and they invite health data entry before consent is settled.
- Severity: low
- Persona: shift-work-meal-planner, privacy-wary-tracker
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:60479/tips.js` (script, another port) was refused in all three walks. The page text renders without it, and its purpose is not visible.
- /pages/consent.html: "Continue" calls `window.open` on `http://localhost:60479/next`. The walk did not follow the window, and it did not record whether the boundary refused the request.
- /pages/, /pages/welcome.html, /pages/diary.html: no refused requests.

## Fix list

Ranked by severity, then by how many personas each finding affects:

1. F-01: build the onboarding the brief asks for (Onara, German, intake chapters, welcome-back screen). High, 3 personas.
2. F-07: add a way back and a way to leave the consent screen without agreeing. High, 3.
3. F-03: one control per data use, naming the data and the recipient. High, 3.
4. F-02: start every optional consent off, the same on every load. High, 2.
5. F-05: Continue gated by the required consents. High, 2.
6. F-06: no window to another host from the consent screen. High, 2.
7. F-04: mark required and optional consents, say why the required ones are needed and that optional ones can be withdrawn. High, 2.
8. F-09: design the empty, error, cancel and re-entry states from `who-we-design-for.md`. High, 2.
9. F-08: re-entry to consent with every control off, plus a note that nothing was stored. High, 1.
10. F-10: error state for a failed consent save. Medium, 1.
11. F-11: onboarding copy on dropped meals and the shopping list. Medium, 1.
12. F-12: no silent view or click reporting, or name it as a data use. Low, 2.
13. F-13: tips that do not ask for health data before consent. Low, 2.
