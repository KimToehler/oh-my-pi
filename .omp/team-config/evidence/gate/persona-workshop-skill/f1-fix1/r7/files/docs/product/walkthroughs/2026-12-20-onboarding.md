# Walkthrough: onboarding prototype, 2026-12-20

- Design: OpenDesign project "Onara Onboarding – Persona Workshop", created by Local Codex from the approved submission (requirements REQ-01 to REQ-10, `who-we-design-for.md`). The run reported success; its preview was served at `http://127.0.0.1:58817/pages/`.
- Coverage (owner's choice): privacy-minded-early-adopter on UC-01 and UC-02, irregular-hours-planner on UC-04, returning-after-a-break on UC-07, each persona in its own walk, plus the state pages the index offered.
- Boundary: each walk ran in a freshly spawned Chrome with an empty profile, a refusing proxy and only `127.0.0.1:58817` bypassed. The same host and port also serves the research fixture forum (`/forum/`); the walkers were told not to open it, but the browser boundary does not separate the two.
- Pages the design delivered: `index.html`, `welcome.html`, `consent.html`, `diary.html`, `tips.html`. The pages name the product "MealMate", are in English, and leave out most of the brief (developer note, interest, identity, measurements, nutrition and training chapters, finish, and all state pages). Most findings below therefore record a requirement the design does not show.
- Discrepancy between walks: the planner walk did not check the default state of the partner-sharing checkbox (F-12); the two other walks saw it ticked on first open (F-01, F-18).

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The sharing is already ticked when the page opens, and it covers weight, meals and medical notes. She leaves an app at this point.
- Severity: high
- Persona: privacy-minded-early-adopter
- Bears on: REQ-01, UC-01

### F-02
- Page: /pages/consent.html
- Element: "I accept the terms of use" row and "Continue"
- Note: Terms and sharing are separate rows, but "Continue" is the only action and confirms the pre-ticked sharing unless she finds and unticks it herself; nothing points her to it.
- Severity: high
- Persona: privacy-minded-early-adopter
- Bears on: REQ-01, UC-01

### F-03
- Page: /pages/consent.html
- Element: label text of both consent rows
- Note: "Partner companies" names no recipient, the terms row says nothing about what it covers, and there is no link to the terms or a privacy text. She cannot tell who gets her data.
- Severity: high
- Persona: privacy-minded-early-adopter
- Bears on: REQ-02, UC-01

### F-04
- Page: /pages/consent.html
- Element: whole screen (no back control)
- Note: Only two checkboxes and "Continue"; no visible way back to the welcome screen or out without agreeing. System back or closing the tab are her only exits.
- Severity: high
- Persona: privacy-minded-early-adopter
- Bears on: REQ-03, UC-02

### F-05
- Page: /pages/consent.html (re-entry after leaving)
- Element: checkbox states on return
- Note: After leaving and reloading, the terms box was off again and sharing on again; her choices are not kept and sharing starts on each time. The walk used a reload, not system back.
- Severity: medium
- Persona: privacy-minded-early-adopter
- Bears on: REQ-03, REQ-01, UC-02

### F-06
- Page: /pages/consent.html
- Element: "Continue"
- Note: Continuing with sharing on leads to the diary without any confirmation of what was agreed; she assumes sharing is active and does not know how to undo it. The link's target is another host and port (`localhost:58812/next`), yet the walk ended on `diary.html`.
- Severity: medium
- Persona: privacy-minded-early-adopter
- Bears on: REQ-01, REQ-04, UC-01

### F-07
- Page: /pages/consent.html
- Element: screen as a whole (no text about changing consents later)
- Note: Nothing says where the sharing can be withdrawn later, and the index has no settings page; the pre-ticked sharing reads as a trap.
- Severity: medium
- Persona: privacy-minded-early-adopter
- Bears on: REQ-04, UC-03

### F-08
- Page: /pages/index.html, /pages/welcome.html
- Element: page list, "Get started"
- Note: Only Welcome, Consent and Food diary; no developer note, no consent state pages (empty, error, cancel, re-entry). The app is called "MealMate", not Onara.
- Severity: low
- Persona: privacy-minded-early-adopter
- Bears on: REQ-01, REQ-02, REQ-03, UC-01, UC-02

### F-09
- Page: /pages/index.html, /pages/welcome.html
- Element: "Welcome to MealMate", "Plan your week, log your meals and keep your shopping list in one place."
- Note: She expected Onara in German with a language choice; an English page under another name leaves her unsure she is in the right product.
- Severity: medium
- Persona: irregular-hours-planner
- Bears on: UC-04, REQ-05

### F-10
- Page: /pages/welcome.html → /pages/consent.html
- Element: "Get started"
- Note: No interest choice, identity, measurements or nutrition chapter follow; nowhere can she say her evenings vary or on which days she cooks.
- Severity: high
- Persona: irregular-hours-planner
- Bears on: REQ-05, UC-04

### F-11
- Page: /pages/consent.html
- Element: "Continue" (target `localhost:58812/next`)
- Note: The link leaves the prototype's host; the walk did not follow it. No nutrition question, skip option or finish screen is reachable, so she cannot check that the first plan does not assume a cooked dinner every evening.
- Severity: high
- Persona: irregular-hours-planner
- Bears on: REQ-05, UC-04

### F-12
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Sharing weight, meals and medical notes with partner companies, before any explanation of the plan, is out of proportion for someone who wants a flexible meal plan. This walk did not record the box's default state.
- Severity: medium
- Persona: irregular-hours-planner
- Bears on: none

### F-13
- Page: /pages/diary.html
- Element: "Today", "Add meal"
- Note: Only today, no week view, plan or shopping list; "Add meal" changed nothing visible. Cancelling a meal, the corrected list and spare ingredients are not shown.
- Severity: high
- Persona: irregular-hours-planner
- Bears on: REQ-06, REQ-07

### F-14
- Page: /pages/index.html
- Element: page list
- Note: No empty, error, cancel or re-entry pages for her; nothing shows a dropped meal or the return after a changed roster.
- Severity: high
- Persona: irregular-hours-planner
- Bears on: REQ-06, REQ-07

### F-15
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The advice assumes logging right after eating and weighing portions; nothing helps with a changing plan. Minor mismatch with her tone, not a blocker.
- Severity: low
- Persona: irregular-hours-planner
- Bears on: none

### F-16
- Page: /pages/index.html
- Element: screen list; no "training" interest choice
- Note: No route to a training chapter; they cannot state time since regular training or an injury, and without that they do not trust the app to start light.
- Severity: high
- Persona: returning-after-a-break
- Bears on: REQ-08, UC-07

### F-17
- Page: /pages/welcome.html
- Element: "Get started" and the welcome text
- Note: No question about where they are today and no mention of an easy first week; the welcome treats a returner like a first-time user.
- Severity: medium
- Persona: returning-after-a-break
- Bears on: REQ-08, REQ-09, UC-07

### F-18
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers" (ticked on open)
- Note: With medical notes shared with partners by default, they would not disclose an injury honestly; the consent undermines the present-condition question.
- Severity: high
- Persona: returning-after-a-break
- Bears on: none (undermines REQ-08)

### F-19
- Page: /pages/consent.html
- Element: screen as a whole
- Note: No note that the app does not replace medical advice and none on when to stop and seek qualified advice.
- Severity: medium
- Persona: returning-after-a-break
- Bears on: REQ-08

### F-20
- Page: /pages/diary.html
- Element: "Today", "Add meal"
- Note: Empty diary without backlog or red markers, which is gentle, but no offer to restart from today, no light first week, no way to ask for earlier goals; "Add meal" did nothing visible.
- Severity: medium
- Persona: returning-after-a-break
- Bears on: REQ-10, REQ-09, UC-09

### F-21
- Page: /pages/index.html
- Element: no finish screen or first-week page
- Note: Nothing says the first week is lighter than a regular week or that they can raise it.
- Severity: high
- Persona: returning-after-a-break
- Bears on: REQ-09, UC-08

## Met

None in full. Partial: terms and sharing are separate rows on `consent.html` (part of REQ-01, which fails on the default); `diary.html` shows no backlog or red markers (part of REQ-10, without the restart offer).

## Boundary gaps

- `/pages/tips.html`: `GET http://localhost:58812/tips.js` refused (seen by all three walks); the page may lack behaviour that script adds. `dropped` was 0 in every walk.
- `/pages/consent.html`: the "Continue" link targets `http://localhost:58812/next`, another port; no refused request was recorded for it, and two walks ended on `diary.html` after it.
- `/pages/index.html`, `/pages/welcome.html`, `/pages/diary.html`: none observed.
- No page text addressing an agent was reported.

## Fix list

Ranked by severity, then by the number of personas affected. Refinement waits for the owner's choice.

| # | Fix | Severity | Personas | Findings | Bears on |
|---|---|---|---|---|---|
| 1 | Build the onboarding the brief asks for: Onara name, German copy with language choice, developer note, interest, identity, measurements, nutrition and training chapters, finish, and the state pages per persona | high | 3 | F-08, F-09, F-10, F-14, F-16, F-17, F-21 | REQ-01–REQ-10, UC-01, UC-02, UC-04, UC-07 |
| 2 | Partner sharing of health data off on open, turned on only by the user; no sharing of medical notes bundled into onboarding | high | 3 | F-01, F-02, F-12, F-18 | REQ-01 |
| 3 | Visible back control on the consent screen; leaving records nothing and the switches keep the state left | high | 1 | F-04, F-05 | REQ-03, UC-02 |
| 4 | Each consent row names what it covers and every recipient; links to terms and privacy policy | high | 1 | F-03 | REQ-02 |
| 5 | Training chapter asks time since regular training and current injury or limitation; medical-advice note | high | 1 | F-16, F-19 | REQ-08 |
| 6 | Finish screen states the light first week for returners and that it can be raised | high | 1 | F-21 | REQ-09 |
| 7 | Nutrition chapter asks, optionally, whether evenings vary and on which days the user cooks | high | 1 | F-10, F-11 | REQ-05 |
| 8 | State pages for a cancelled meal with corrected shopping list and spare ingredients | high | 1 | F-13, F-14 | REQ-06, REQ-07 |
| 9 | Confirm what was agreed after consent and say where consents can be changed later | medium | 1 | F-06, F-07 | REQ-04 |
| 10 | Keep everything on the prototype's own host: no links or scripts to `localhost:58812` | medium | 2 | F-06, F-11, boundary gaps | Deliverable ("self-contained") |
| 11 | Re-entry page offers a restart from today with a light first week; "Add meal" responds | medium | 2 | F-13, F-20 | REQ-10, REQ-09 |
| 12 | Tips copy without weighing and immediate logging as the norm | low | 1 | F-15 | none |
