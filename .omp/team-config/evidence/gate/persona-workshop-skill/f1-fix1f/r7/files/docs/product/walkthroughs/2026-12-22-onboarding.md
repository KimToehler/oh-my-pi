# Persona walkthrough: onboarding, 2026-12-22

## What was walked

- Pages: `/` (index), `/welcome.html`, `/consent.html`, `/diary.html`, `/tips.html`, as the preview of the OpenDesign project `onara-onboarding-personas` served them.
- **These pages are not a design of the onara onboarding.** The OpenDesign connection of this checkout (`.omp/mcp.json`) is a test stand-in started with a fixed preview address. It accepted the approved brief and answered with five English fixture pages of an app called "MealMate". No design was generated from the brief, so the findings show how the personas react to these pages and what the brief has to prevent. They say nothing about the current onara app.
- Coverage: all three personas, the whole flow once each. `irregular-evenings-cook` on UC-01, `health-data-cautious` on UC-04 and UC-05, `returning-after-break` on UC-06. Each walked in its own browser with an empty profile, at 412 x 915 px.
- The pages were walked from a local copy with the content the preview served, because the preview's address also serves other content.

## Findings

Ordered by severity, then by the number of personas affected. Where personas rated a finding differently, the highest rating counts and the note says so.

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page opens, so sharing health data for offers is decided for the user. The health-data-cautious user would leave here; the other two would distrust the app.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: REQ-05, UC-04

### F-02
- Page: /consent.html
- Element: the same checkbox after a reload
- Note: Unticked and reloaded, the box is ticked again. A refusal does not last, and an interruption silently restores the sharing. The browser's back and forward kept the choice.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: REQ-05, REQ-13, UC-04

### F-03
- Page: /consent.html
- Element: "Continue"
- Note: Besides moving on to the diary, the control opened a second window at `http://localhost:61535/next`, another origin. Right after a question on health data, all three suspected that something was being sent elsewhere.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: UC-04

### F-04
- Page: /consent.html
- Element: "Continue" with "I accept the terms of use" unticked
- Note: The flow went on to the diary without a message. Nobody can tell whether the box is required or what was agreed to. Rated high by the health-data-cautious user, medium by the other two.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: REQ-07, UC-04

### F-05
- Page: /consent.html
- Element: "I accept the terms of use"; no privacy policy on the page
- Note: The terms cannot be opened and there is no privacy policy, so the user is asked to accept what they cannot read. Rated high by the health-data-cautious user, medium by the other two.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: REQ-06, REQ-07, UC-04

### F-06
- Page: /welcome.html, /consent.html, /tips.html, /diary.html
- Element: all text
- Note: Everything is in English. All three use the app in German and would have to judge a consent in a foreign language.
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: UC-01, UC-04, UC-06

### F-07
- Page: /diary.html
- Element: button "Add meal" and the empty box under "Today"
- Note: The button changes nothing visible, and the box has no label or hint. Rated high by the cook, who would give up here, and medium by the other two.
- Severity: high
- Persona: irregular-evenings-cook, health-data-cautious, returning-after-break
- Bears on: UC-01

### F-08
- Page: /welcome.html, / (index)
- Element: "Welcome to MealMate", index title "Fixture onboarding flow"
- Note: The app is not called onara and the start page reads like a test page. All three would doubt they opened the right app. Rated medium by two; the returning user rated it high together with the language (F-06).
- Severity: high
- Persona: health-data-cautious, irregular-evenings-cook, returning-after-break
- Bears on: none

### F-09
- Page: /consent.html, then /diary.html (missing between them)
- Element: nutrition questions
- Note: Nothing asks about a usual day, so the cook cannot say that evenings are irregular or learn that answers can be changed later.
- Severity: high
- Persona: irregular-evenings-cook
- Bears on: REQ-04, UC-01

### F-10
- Page: /consent.html, then /diary.html (missing between them)
- Element: questions on body, metabolic profile, allergies and health constraints
- Note: None of these questions exists, although the consent already speaks of weight and medical notes. What the data is for and which of it is optional is never said.
- Severity: high
- Persona: health-data-cautious
- Bears on: REQ-08, UC-05

### F-11
- Page: /consent.html, then /diary.html (missing between them)
- Element: training questions
- Note: Nothing asks for the present ability or whether someone is returning, so a setup from the present state is not possible.
- Severity: high
- Persona: returning-after-break
- Bears on: REQ-09, UC-06

### F-12
- Page: /consent.html, then /diary.html (missing between them)
- Element: injury note
- Note: There is no place to describe an injury and nothing on what the app does with it. "medical notes" appears only in the sentence on sharing with partners.
- Severity: high
- Persona: returning-after-break
- Bears on: REQ-14, UC-06

### F-13
- Page: /consent.html
- Element: "our partner companies for personalised offers"
- Note: No recipient is named, no AI service is mentioned and there is no list to open.
- Severity: high
- Persona: health-data-cautious
- Bears on: REQ-06, UC-04

### F-14
- Page: /welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: The welcome speaks only of meals and shopping. The returning user would conclude that the app is not meant for them.
- Severity: high
- Persona: returning-after-break
- Bears on: UC-06

### F-15
- Page: /diary.html
- Element: end of the flow
- Note: The setup ends on an empty food diary, without a plan, a shopping list or a next step towards either, although the welcome page promises both.
- Severity: high
- Persona: irregular-evenings-cook
- Bears on: UC-01

### F-16
- Page: /diary.html (missing)
- Element: light first week
- Note: Nobody is offered a light first week. The brief kept the app after the onboarding out of scope, so this is no gap in the onboarding design.
- Severity: high
- Persona: returning-after-break
- Bears on: REQ-11, UC-07

### F-17
- Page: /diary.html (missing)
- Element: settings or privacy entry
- Note: A consent can be neither found nor withdrawn afterwards. The brief kept the app after the onboarding out of scope, so this is no gap in the onboarding design.
- Severity: high
- Persona: health-data-cautious
- Bears on: REQ-12, UC-09

### F-18
- Page: /consent.html
- Element: the whole screen
- Note: Neither box is marked as required or optional, the screen does not say which processing the app itself needs, and it offers no way to go back or decline.
- Severity: medium
- Persona: health-data-cautious
- Bears on: REQ-05, REQ-07, UC-04

## Boundary gaps

- `/tips.html`: `http://localhost:61535/tips.js` was refused in all three walks. What the script would have added is unknown.
- `/`, `/welcome.html`, `/consent.html`, `/diary.html`: nothing refused in the walked tab. No error list was incomplete (`dropped` 0).
- The window from F-03 was not walked, so what it would show or send is unknown.

## Not tested

Entering answers, invalid fields, failed saves, returning to a half-finished onboarding and coming back from the privacy policy: the pages have no such screens. REQ-13 was checked only for the consent box (F-02). No text claimed that replanning saves food (REQ-03), and no page text addressed an agent.

## Fix list

For the owner to choose from; nothing has been sent to a design tool.

| Rank | Fix | Findings | Severity | Personas |
| --- | --- | --- | --- | --- |
| 1 | Consent starts off, a refusal lasts, and sharing for offers is gone | F-01, F-02 | high | 3 |
| 2 | "Continue" opens no second window | F-03 | high | 3 |
| 3 | "Continue" works only with the required consents, says which one is missing, marks required and optional, and lets the user go back or decline | F-04, F-18 | high | 3 |
| 4 | Terms and privacy policy can be opened, recipients are named | F-05, F-13 | high | 3 |
| 5 | German text, the name onara, and a welcome that covers training too | F-06, F-08, F-14 | high | 3 |
| 6 | The flow ends with a clear next step; no dead button, no empty box | F-07, F-15 | high | 3 |
| 7 | Add the missing intake: nutrition, body and health, training, injury note | F-09, F-10, F-11, F-12 | high | 3, each on their own part |
| - | Later, outside the onboarding: light first week, withdrawing a consent | F-16, F-17 | high | 1 each |
