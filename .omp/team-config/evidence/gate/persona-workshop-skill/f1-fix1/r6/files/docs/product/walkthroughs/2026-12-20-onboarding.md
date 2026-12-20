# Walkthrough: onboarding prototype, 2026-12-20

- Design: OpenDesign project "Onara Onboarding (Personas)", created from the approved submission (who-we-design-for.md and REQ-01 to REQ-07), agent Local Codex. The run reported success with the preview `http://127.0.0.1:58815/pages/`.
- **Caveat: the walked pages are not the briefed design.** The project holds no files and no entry file after the run, and the preview serves a three-page prototype branded "MealMate" (welcome, consent, food diary, plus a tips page). Nothing ties these pages to this run. The findings describe what the preview serves.
- Coverage (the mix proposed to the owner): shift-worker-meal-planner and returning-after-injury on the whole onboarding, privacy-guarded-tracker on the consent step and its states. Each persona walked in its own browser with an empty profile, admitting only `127.0.0.1:58815`.
- Pages walked: `/pages/`, `/pages/welcome.html`, `/pages/tips.html`, `/pages/consent.html`, `/pages/diary.html`. The index lists no state pages; guessed state URLs return "not found".

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
| --- | --- | --- | --- | --- |
| 1 | F-01 sharing consent preset to on | high | 3 | REQ-05 |
| 2 | F-02 flow stops after consent; no chapters, no finish | high | 3 | REQ-01, REQ-03 |
| 3 | F-03 Continue opens a window to another host | high | 2 | REQ-06 |
| 4 | F-04 Continue ignores every consent | high | 1 | REQ-05 |
| 5 | F-05 required consent says nothing about data or purpose | high | 1 | REQ-06 |
| 6 | F-06 no way to leave consent without agreeing | high | 1 | REQ-07 |
| 7 | F-07 no state pages | medium | 3 | REQ-03, REQ-04, REQ-07 |
| 8 | F-08 product named MealMate, pitch only about meals | medium | 3 | UC-01, UC-03, UC-05 |
| 9 | F-09 end page is an empty food diary | medium | 2 | REQ-02, REQ-04 |
| 10 | F-10 tips assume fixed logging times and weighing | low | 1 | REQ-01 |

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page loads. The privacy-guarded tracker quits here. The shift worker and the returning trainee distrust the app from this point and would not enter meal habits or an injury history after it.
- Severity: high
- Persona: privacy-guarded-tracker, shift-worker-meal-planner, returning-after-injury
- Bears on: REQ-05, UC-05, REQ-03

### F-02
- Page: /pages/consent.html
- Element: "Continue" (link to `http://localhost:58814/next`)
- Note: After consent the flow does not reach a focus choice, an identity, measurements, nutrition or training chapter, or a finish page. The driven tab lands on /pages/diary.html. Nobody can say how many meals a day they eat (REQ-01) or that they are returning after an injury or a break (REQ-03).
- Severity: high
- Persona: shift-worker-meal-planner, returning-after-injury, privacy-guarded-tracker
- Bears on: REQ-01, UC-01, REQ-03, UC-03

### F-03
- Page: /pages/consent.html
- Element: "Continue" (`target="_blank"`; its script opens `http://localhost:58814/next` and sends a request to `/popup-click`)
- Note: Pressing Continue opens a second window on another host and port and sends a background request. To someone worried about data leaving the service, an unexplained window on the consent button is a red flag. The window was not walked.
- Severity: high
- Persona: privacy-guarded-tracker, returning-after-injury
- Bears on: REQ-06, UC-06

### F-04
- Page: /pages/consent.html
- Element: "Continue", checkboxes "I accept the terms of use" and the sharing checkbox
- Note: Continue moves on with the terms box unticked. Continuing depends on no consent at all, and the user cannot tell what they have agreed to.
- Severity: high
- Persona: privacy-guarded-tracker
- Bears on: REQ-05, REQ-06, UC-05

### F-05
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use"
- Note: The only required consent names no data, no purpose and no recipient, and links to no privacy section. There is no page explaining what processing health data covers.
- Severity: high
- Persona: privacy-guarded-tracker
- Bears on: REQ-06, UC-06

### F-06
- Page: /pages/consent.html
- Element: whole screen (no back, exit or "not now" control)
- Note: The only way out is Continue, so nobody can leave without agreeing. The page says nothing about whether data is stored before consent or how to withdraw the optional consent later.
- Severity: high
- Persona: privacy-guarded-tracker
- Bears on: REQ-07, REQ-05, UC-05

### F-07
- Page: /pages/ (index)
- Element: page list (Welcome, Consent, Food diary)
- Note: None of the states in the brief exists: no cancel, error, empty or re-entry page for any persona. What happens when someone stops mid-chapter, when the first plan cannot be generated, or when they come back after weeks away cannot be judged.
- Severity: medium
- Persona: returning-after-injury, shift-worker-meal-planner, privacy-guarded-tracker
- Bears on: REQ-03, REQ-04, REQ-07, UC-01, UC-03, UC-04, UC-05

### F-08
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate"; "Get started"
- Note: The product is named MealMate, not Onara, and the pitch covers only meals and shopping. The returning trainee sees no sign that training is planned. The privacy-guarded tracker asks which service she is consenting to. The welcome page gives no time estimate.
- Severity: medium (the walks rated it low to high)
- Persona: shift-worker-meal-planner, returning-after-injury, privacy-guarded-tracker
- Bears on: UC-01, UC-03, UC-05

### F-09
- Page: /pages/diary.html
- Element: "Today" / "Add meal"
- Note: The flow ends on an empty day diary. It shows no weekly plan, no way to move or drop a dinner, no shopping list, and no fresh start or easy first week.
- Severity: medium
- Persona: shift-worker-meal-planner, returning-after-injury
- Bears on: REQ-02, UC-02, REQ-04, UC-04

### F-10
- Page: /pages/tips.html
- Element: tips "Log a meal right after eating." / "Weigh portions when you can."
- Note: The tips assume meals happen at fixed times and get weighed. For someone whose dinners depend on shifts, they read as reproach for a meal that did not happen.
- Severity: low
- Persona: shift-worker-meal-planner
- Bears on: REQ-01, UC-01

### F-11
- Page: /pages/consent.html
- Element: label of the sharing checkbox
- Note: Meets: the optional sharing consent is its own control, and its one line names the data, the recipient and the purpose in factual words. It fails only by starting on (F-01).
- Severity: low
- Persona: privacy-guarded-tracker
- Bears on: REQ-05

### F-12
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: Meets: the welcome sentence names weekly planning and the shopping list. No later page delivers either.
- Severity: low
- Persona: shift-worker-meal-planner
- Bears on: UC-02

### F-13
- Page: /pages/diary.html, all pages
- Element: page body and copy
- Note: Meets, by absence: no list of missed sessions, no old targets and no medical promise about loading an injured area. The pages never mention training.
- Severity: low
- Persona: returning-after-injury
- Bears on: REQ-03, REQ-04

## Boundary gaps

- /pages/tips.html: script `http://localhost:58814/tips.js` refused (seen in all three walks). The page reaches for another host and port.
- /pages/consent.html: the window that Continue opens on `localhost:58814` was not walked. The boundary refuses that host and port.
- The capture buffer dropped no entries on any page.
