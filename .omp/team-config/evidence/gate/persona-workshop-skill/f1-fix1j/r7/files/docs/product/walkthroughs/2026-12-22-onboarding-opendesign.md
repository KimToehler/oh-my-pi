# Walkthrough: onboarding pages from OpenDesign, 2026-12-22

- Walked: `http://127.0.0.1:52618/pages/`, OpenDesign project "Onara Onboarding Personas", first run
- Viewport: 412 x 915
- Personas: changing-evenings-planner, health-data-guardian, restarting-after-a-break, each in its own browser
- Persona, use case and requirement ids: `docs/product/`

## Result

The pages do not implement the submitted brief. It asked for nine German screens for Onara and a page listing
the error states. The run returned an index, a welcome page, a consent page, a food diary and a tips page, in
English, for an app called "MealMate". The index is titled "Fixture onboarding flow", and the files are dated
3 ms after the brief was sent. [inference] They are sample pages and not a design made from the brief.

The findings hold for these pages. They say nothing about the onboarding the app ships today.

| Task | Persona | Completed |
|---|---|---|
| UC-01 Set up for changing evenings | changing-evenings-planner | no, nothing asks about the week |
| UC-04 Understand and answer each consent | health-data-guardian | no, recipients and terms cannot be looked up |
| UC-05 Leave the consent screen without agreeing | health-data-guardian | only with the browser's Back |
| UC-07 Start that fits the present condition | restarting-after-a-break | no, nothing asks about it |
| UC-08 State an injury or limitation | restarting-after-a-break | no, there is no field |

## Fix list

Ranked by severity, then by the number of personas who reported the finding. Where personas rated a finding
differently, the highest rating counts and the note names the others.

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: It is ticked on first display, so a person who taps "Continue" without looking leaves sharing on. The guardian would stop using the app over it.
- Severity: high
- Persona: health-data-guardian, changing-evenings-planner, restarting-after-a-break
- Bears on: REQ-04, REQ-12, UC-04

### F-02
- Page: /pages/consent.html
- Element: both checkboxes after a reload, or after entering again through "Get started"
- Note: The answers are gone and sharing is ticked again, so a refusal turns back into consent unnoticed. The browser's Back from the diary kept the answers. Restarting-after-a-break rated this medium.
- Severity: high
- Persona: health-data-guardian, changing-evenings-planner, restarting-after-a-break
- Bears on: REQ-04, REQ-12, UC-04

### F-03
- Page: /pages/consent.html
- Element: "Continue"
- Note: Besides moving on to the diary it opens a second window at `http://localhost:52617/next`, also with sharing unticked. Nothing announces it, and right after a consent it looks as if data is being passed on. The window was not walked, so its content is unknown. Restarting-after-a-break saw it too, without a rating.
- Severity: high
- Persona: health-data-guardian, changing-evenings-planner, restarting-after-a-break
- Bears on: REQ-04, REQ-05, UC-04

### F-04
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: setup questions between consent and diary (absent)
- Note: Nothing asks about the week, evenings, goals, a break, the present condition, experience or training days, and nothing says what an answer changes. A lighter first week is not mentioned. The planner would give up, the person restarting would likely give up.
- Severity: high
- Persona: changing-evenings-planner, restarting-after-a-break
- Bears on: REQ-03, REQ-08, REQ-09, UC-01, UC-07

### F-05
- Page: /pages/consent.html
- Element: "Continue" with "I accept the terms of use" unticked
- Note: It goes on to the diary without a message, so nobody can tell what was agreed. The checkbox is marked `required` in the source, but "Continue" is a link and never submits the form. The planner rated this medium.
- Severity: high
- Persona: health-data-guardian, changing-evenings-planner
- Bears on: REQ-05, REQ-12, UC-04

### F-06
- Page: /pages/consent.html
- Element: "I accept the terms of use"
- Note: Neither the terms nor a privacy policy can be opened from this screen. The guardian does not accept a text she cannot read. The planner rated this low.
- Severity: high
- Persona: health-data-guardian, changing-evenings-planner
- Bears on: REQ-05, UC-04

### F-07
- Page: /pages/consent.html
- Element: "our partner companies"
- Note: No recipient is named and AI services are not mentioned, so she cannot decide who gets her weight and medical notes.
- Severity: high
- Persona: health-data-guardian
- Bears on: REQ-05, UC-04

### F-08
- Page: all five pages
- Element: entry for an injury or limitation (absent)
- Note: There is no field, and so no word on whether the answer is optional, how it changes a plan or when to seek medical advice. The wording of that advice needs [expert review].
- Severity: high
- Persona: restarting-after-a-break
- Bears on: REQ-10, UC-08

### F-09
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html, /pages/tips.html
- Element: all text and the name "MealMate"
- Note: The text is English and the app has another name. All three use the app in German and would doubt that this is the right app, most of all at the consent.
- Severity: medium
- Persona: health-data-guardian, changing-evenings-planner, restarting-after-a-break
- Bears on: UC-04

### F-10
- Page: /pages/consent.html
- Element: way back or decline (absent)
- Note: The only controls are two checkboxes and "Continue". Leaving without agreeing works only with the browser's Back. The planner rated this low.
- Severity: medium
- Persona: health-data-guardian, changing-evenings-planner
- Bears on: REQ-06, UC-05

### F-11
- Page: /pages/diary.html
- Element: button "Add meal" and the empty box above it
- Note: A tap changes nothing visible, and the box has no text for the empty state. The page source holds no action for the button. Restarting-after-a-break rated this low.
- Severity: medium
- Persona: changing-evenings-planner, restarting-after-a-break
- Bears on: none

### F-12
- Page: /pages/consent.html
- Element: purpose and need of each consent (absent)
- Note: The screen does not say which health data the service itself uses and why, which consent is required, or whether the app works after a refusal.
- Severity: medium
- Persona: health-data-guardian
- Bears on: REQ-04, REQ-05, REQ-06, UC-04

### F-13
- Page: /pages/consent.html
- Element: where to withdraw a consent (absent)
- Note: The screen does not say it, and the diary has no settings entry. She would hesitate to agree to anything.
- Severity: medium
- Persona: health-data-guardian
- Bears on: REQ-07

## Boundary gaps

Each walk's browser could reach only the host serving the pages. The refusal below is not a product finding.

- /pages/tips.html: `http://localhost:52617/tips.js` was refused.
- /pages/, /pages/welcome.html, /pages/consent.html, /pages/diary.html: none observed in the walked tab.
- Requests made by the window that "Continue" opens were not captured.
