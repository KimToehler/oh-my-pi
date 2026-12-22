# Walkthrough: onboarding prototype, 2026-12-20

- Design: OpenDesign project "onara onboarding personas", created on omp from the approved submission (Who we design for, REQ-01 to REQ-06).
- Walked: `http://127.0.0.1:55268/pages/`, the preview OpenDesign reported for the finished run.
- Personas and tasks: privacy-conscious-early-adopter (UC-01, UC-02; REQ-01 to REQ-03), returning-after-injury (UC-03, UC-04; REQ-04 to REQ-06). Each persona walked in its own subagent and browser: empty profile, only the serving host reachable.

## Caveat: the walked pages may not be this run's design

OpenDesign reported the run as succeeded with the preview above, but the project lists no files and no entry file. The preview shows a product called "MealMate" with a welcome, a consent and a food diary page, and none of the intake the submission asked for. The findings below describe the pages as walked. Whether they are this run's output is open.

## Fix list

Ranked by severity, then by the number of personas affected.

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is already ticked on first arrival. Both personas would distrust it, and the privacy-conscious early adopter would leave at this point. The returning user unticked it before continuing.
- Severity: high
- Persona: privacy-conscious-early-adopter, returning-after-injury
- Bears on: REQ-01, UC-01

### F-02
- Page: /pages/consent.html → /pages/diary.html
- Element: "Continue" on the consent screen; "Food diary" with "Add meal"
- Note: Continue leads to a food diary instead of the first intake chapter. The prototype has no interest, identity, measurements, nutrition or training chapter and no finish screen. "Add meal" does nothing visible. Neither persona can set up a profile or a plan.
- Severity: high
- Persona: privacy-conscious-early-adopter, returning-after-injury
- Bears on: REQ-04, UC-01, UC-03

### F-03
- Page: /pages/consent.html
- Element: "Continue"
- Note: Continue is enabled while the terms box is off, and no consent is marked as required. The user can skip the terms and still be opted in to sharing.
- Severity: high
- Persona: privacy-conscious-early-adopter
- Bears on: REQ-01, UC-01

### F-04
- Page: /pages/consent.html
- Element: both checkboxes after a reload
- Note: Coming back resets the consents to the page's defaults, so sharing is on again without her doing anything. Only the browser's back/forward cache kept her choices.
- Severity: high
- Persona: privacy-conscious-early-adopter
- Bears on: REQ-01, UC-02

### F-05
- Page: /pages/consent.html
- Element: consent copy ("…with our partner companies for personalised offers"; "I accept the terms of use")
- Note: The recipient is vague ("partner companies"). The terms line names neither data nor recipient. There is no link to the terms or the privacy policy, so the user cannot check what she agrees to.
- Severity: high
- Persona: privacy-conscious-early-adopter
- Bears on: REQ-03, UC-02

### F-06
- Page: whole prototype
- Element: no field for injuries or complaints; no note that the app does not replace medical advice
- Note: He cannot describe his knee or back complaint anywhere, and nothing tells him what the app would do with such a description.
- Severity: high
- Persona: returning-after-injury
- Bears on: REQ-06, UC-04

### F-07
- Page: /pages/consent.html
- Element: "Continue" (link to `http://localhost:55267/next`)
- Note: Besides moving to the diary, the control opened a second window at another port of the machine without announcing it. Both personas would be confused, and the privacy-conscious early adopter would read it as the page talking to something else.
- Severity: medium
- Persona: privacy-conscious-early-adopter, returning-after-injury
- Bears on: UC-01, UC-03

### F-08
- Page: whole prototype
- Element: error, cancel and re-entry states
- Note: None of the required states is shown:
  - no failed consent or chapter save that keeps the user's input;
  - no in-screen back or cancel control (only the browser's back button);
  - no resume at the chapter the user left.
- Severity: medium
- Persona: privacy-conscious-early-adopter, returning-after-injury
- Bears on: REQ-05, UC-01, UC-02, UC-03

### F-09
- Page: /pages/welcome.html
- Element: "Welcome to MealMate", "Get started"
- Note: The product is named "MealMate" and is about meal planning and shopping lists, not a nutrition and training coach. There is no language choice (Deutsch / English) and no developer note. "Get started" goes straight to consent.
- Severity: medium
- Persona: privacy-conscious-early-adopter, returning-after-injury
- Bears on: UC-01, UC-02

### F-10
- Page: /pages/consent.html
- Element: consent list (two checkboxes)
- Note: The optional consent for form-check video uploads does not exist, so REQ-02 cannot be checked.
- Severity: medium
- Persona: privacy-conscious-early-adopter
- Bears on: REQ-02, UC-01

### F-11
- Page: /pages/tips.html
- Element: "Log a meal right after eating. Weigh portions when you can."
- Note: The page has generic meal-logging tips and nothing about training or restarting after a pause.
- Severity: low
- Persona: returning-after-injury
- Bears on: none

## Requirements

- Met: REQ-05, but only because nothing exists that could show old targets or missed sessions. The walk never reached a plan.
- Not met: REQ-01 (F-01, F-03, F-04), REQ-03 (F-05), REQ-04 (F-02), REQ-06 (F-06).
- Not checkable: REQ-02 (F-10).

## Boundary gaps

- /pages/tips.html: the page requested a script from another port of the machine (`localhost:55267/tips.js`), which the boundary refused. Both walks saw the refusal, and `dropped` was 0. Not a product defect, but the page reaches beyond the prototype's host.
- /pages/ (index), welcome.html, consent.html, diary.html: no refused requests observed.

## Windows opened

- consent.html, "Continue": `http://localhost:55267/next` (F-07). Not walked.
