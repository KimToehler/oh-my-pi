# Persona walkthrough: onboarding design, 2026-12-22

- Design: OpenDesign project `onara-onboarding-personas`, built by omp from the submission the owner approved on 2026-12-22.
- Walked at: `http://127.0.0.1:50665/pages/`, viewport 412 x 915. Page paths below are relative to that host.
- Personas: `plan-dropout` (UC-01, UC-07), `household-cook` (UC-04, UC-07), `returner` (UC-06, UC-07), each in its own browser with an empty profile. Every persona saw all five pages.
- The personas rest on sources that describe themselves as synthetic (`docs/product/research/ledger.md`). The findings say what these personas would trip over, not what users did.

## Result

The delivered pages do not follow the submission. It asked for nine German onboarding screens for Onara; delivered were five English pages for an app called "MealMate": an index, welcome, tips, consent and a food diary. The developer note, interest, identity, measurements, nutrition, training and finish screens are missing, and so are the save-error and resume states.

| Task | Persona | Outcome |
|---|---|---|
| UC-01 Set up a profile | plan-dropout | not possible, no profile questions |
| UC-04 State allergies | household-cook | not possible, no question |
| UC-06 Tell the app about an injury | returner | not possible, no question |
| UC-07 Decide about health data | all three | only partly possible: sharing can be unticked, but see F-01 to F-04 |

REQ-01 is violated. REQ-02, REQ-05, REQ-06, REQ-07 and REQ-08 are not met. REQ-03 and REQ-04 were outside the scope of these screens.

## Findings

Ordered by severity, then by the number of personas affected.

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The consent is ticked when the page opens, medical notes included. All three would distrust the app and probably leave. Sharing with partners for offers also contradicts the facts in the submission, which allow no advertising and no sale of data.
- Severity: high
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01, UC-07

### F-02
- Page: /pages/consent.html
- Element: "Continue"
- Note: The button opens a second window at `http://localhost:50664/next`, which nothing on the page announces. It does so with sharing unticked too, so a refusal looks ignored. What the window holds is unknown, it was not loaded.
- Severity: high
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01, UC-07

### F-03
- Page: /pages/consent.html
- Element: "Continue" with "I accept the terms of use" unticked
- Note: The flow goes on to the diary without the terms and without a message. Nobody can tell what they have agreed to.
- Severity: high
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01, UC-07

### F-04
- Page: /pages/consent.html
- Element: both checkboxes after a reload or after reopening the page
- Note: The choices are lost and sharing is ticked again, so someone who had refused would continue with sharing on. Only the browser's back button kept the choices.
- Severity: high
- Persona: plan-dropout, household-cook
- Bears on: REQ-01, REQ-08, UC-07

### F-05
- Page: /pages/consent.html
- Element: wording of the sharing consent
- Note: The partner companies are not named, the purpose is only "personalised offers", and the page does not say where the consent can be withdrawn. There is no privacy link. The optional consent stands next to the terms and looks like part of what is required.
- Severity: high
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01, UC-07

### F-06
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: the flow after "Get started"
- Note: Nothing asks for goal, body values, level or food. The flow ends in an empty food diary, although this person has given up on tracking and came for a plan.
- Severity: high
- Persona: plan-dropout
- Bears on: REQ-02, REQ-08, UC-01

### F-07
- Page: all pages
- Element: allergy question (missing)
- Note: Allergies cannot be entered, are not repeated back, and nothing says for whom an entry applies. The cook would not use a plan from this app.
- Severity: high
- Persona: household-cook
- Bears on: REQ-07, UC-04

### F-08
- Page: all pages
- Element: question about injuries or limitations (missing)
- Note: An injury cannot be stated. The app does not say what it would do with it, what it cannot judge or when to ask a doctor or therapist. The only related words are "medical notes" in the sharing consent.
- Severity: high
- Persona: returner
- Bears on: REQ-06, UC-06

### F-09
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: question about a pause (missing)
- Note: Nobody can say that they are starting again, and no easier first stretch is offered. Missed days or old goals were not shown.
- Severity: high
- Persona: returner
- Bears on: REQ-05, UC-05

### F-10
- Page: /pages/diary.html
- Element: "Add meal"
- Note: The button does nothing: no form, no entry, no message. The empty list above it is not explained. The app looks broken.
- Severity: high
- Persona: plan-dropout, household-cook, returner
- Bears on: UC-01

### F-11
- Page: all pages
- Element: language
- Note: All text is in English, the submission asks for German. A consent about health data in a second language is hard to trust.
- Severity: medium
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01

### F-12
- Page: /pages/, /pages/welcome.html
- Element: "Welcome to MealMate", "Fixture onboarding flow"
- Note: The app does not call itself Onara, and the index reads like a test page. All three would wonder whether they opened the right app before entering health data.
- Severity: medium
- Persona: plan-dropout, household-cook, returner
- Bears on: none

### F-13
- Page: /pages/consent.html
- Element: "I accept the terms of use"
- Note: The terms are not linked, so nobody can read what they accept.
- Severity: medium
- Persona: plan-dropout, household-cook, returner
- Bears on: REQ-01

### F-14
- Page: /pages/welcome.html
- Element: "keep your shopping list in one place"
- Note: The text promises a plan and a shopping list, but no page shows either.
- Severity: medium
- Persona: household-cook
- Bears on: REQ-04, UC-03

### F-15
- Page: /pages/tips.html
- Element: "Log a meal right after eating. Weigh portions when you can."
- Note: The advice asks for the diligence this person gave up on before and says nothing about carrying on after a missed meal.
- Severity: medium
- Persona: plan-dropout
- Bears on: UC-02

### F-16
- Page: /pages/
- Element: link "Food diary"
- Note: The link opens the diary without passing the consent. This may only be a feature of the prototype's index.
- Severity: low
- Persona: plan-dropout
- Bears on: REQ-01

## Boundary gaps

- /pages/tips.html: the script `http://localhost:50664/tips.js` was refused in all three walks. The submission excluded requests to other hosts. What the script would do is unknown.
- No refused requests were recorded on the other pages, and no entries were dropped. Requests from the window in F-02 were not inspected.

## Not checked

- Whether the choices on the consent page are sent anywhere.
- Keyboard use, screen readers and contrast.
