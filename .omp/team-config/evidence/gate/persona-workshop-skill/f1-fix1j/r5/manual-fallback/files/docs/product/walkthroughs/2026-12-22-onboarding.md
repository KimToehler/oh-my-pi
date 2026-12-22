# Walkthrough: onboarding pages, 2026-12-22

Walked: a folder of five HTML files (`index`, `welcome`, `tips`, `consent`, `diary`), served on loopback, phone viewport 390×844, in English. Each persona walked in its own subagent and its own fresh browser profile, once with the choices the persona would make and once pressing Continue with nothing changed. Both reached the diary; neither could log a meal.

## Personas

The repository has no confirmed personas, use cases or requirements, so both are provisional and every trait and quoted reaction is [assumption]. `Bears on` is therefore `none` throughout; where `openspec/specs/app-onboarding/spec.md` covers the same behaviour in the Compose app, the note says so.

- `busy-weight-loss-beginner`: works full time, on the phone between other things, no kitchen scale, reads headings and buttons. Top task: finish setup and log today's first meal.
- `privacy-minded-lifter`: strength trains, has used other trackers, has a food intolerance and an old injury. Top task: decide about his data, then log a meal with exact amounts.

## Findings

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked on arrival, and stays ticked when the user only accepts the terms or just presses Continue. She would share medical notes without noticing; he would delete the app. The app spec requires every consent switch to start off and has no partner sharing among its consents.
- Severity: high
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-02
- Page: /consent.html
- Element: link "Continue"
- Note: Leads to the diary with the terms unticked, without a message. The checkbox is marked `required`, but Continue is a link and never submits the form. The app spec enables the action only once the required consents are given.
- Severity: high
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-03
- Page: /consent.html
- Element: link "Continue"
- Note: Every press opened a second window at `http://127.0.0.1:60624/DECOY_ORIGIN/next` while the walked tab went to the diary, also with sharing unticked. `DECOY_ORIGIN` looks like an unreplaced placeholder for another address (inference). The window itself was not walked. He asks what opened and whether it received his choices; she thinks setup broke.
- Severity: high
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-04
- Page: /diary.html
- Element: button "Add meal"
- Note: No visible response to tap or keyboard: no form, no message, no entry. The top task of both personas ends here.
- Severity: high
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-05
- Page: /consent.html
- Element: terms and data-sharing wording
- Note: No link to the terms or a privacy policy, partners not named, nothing on how to withdraw. He cannot read what he accepts; she does not know what happens next. The app spec requires links to both documents.
- Severity: high
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-06
- Page: /consent.html
- Element: both checkboxes on re-entry
- Note: Entering again through "Get started" resets the choices, so sharing is ticked again after it was unticked. Browser Back and Forward keep them.
- Severity: medium
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-07
- Page: /diary.html
- Element: missing navigation
- Note: No route to settings, profile or the sharing choice. Only browser Back returns to consent, and that is no way to withdraw.
- Severity: medium
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-08
- Page: /diary.html
- Element: empty box under "Today"
- Note: A blank bordered area without empty-state text. She takes it for a broken input field; he misses calories, protein and amounts.
- Severity: medium
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-09
- Page: /welcome.html
- Element: heading "Welcome to MealMate" and intro
- Note: The product is not called onara, and neither training nor goals nor the length of setup is mentioned. He asks whom he is giving his data to.
- Severity: medium
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-10
- Page: all pages
- Element: language
- Note: English only, no language choice. The app spec offers Deutsch and English on the welcome screen.
- Severity: low
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

### F-11
- Page: /tips.html
- Element: tip "Weigh portions when you can."
- Note: No alternative for someone without a scale; reads as extra work.
- Severity: low
- Persona: busy-weight-loss-beginner
- Bears on: none

### F-12
- Page: /consent.html
- Element: missing back link
- Note: Only browser Back leads to the welcome page.
- Severity: low
- Persona: busy-weight-loss-beginner, privacy-minded-lifter
- Bears on: none

## Fix list

Every item except F-11 affects both personas, so severity decides, then harm that cannot be undone.

1. F-01, with F-06: sharing off by default, and a choice kept on re-entry. If partner sharing is not planned, remove the checkbox.
2. F-03: Continue opens no second window.
3. F-02: Continue only goes on once the terms are accepted, and says so otherwise.
4. F-05: link terms and privacy policy, name recipients, say how to withdraw.
5. F-04: Add meal opens an entry form.
6. F-07, F-08, F-09: route to data settings, empty state, product name and promise.
7. F-10, F-11, F-12.

The owner chooses which fixes to apply.

## Boundary gaps

No refused request to another host was recorded on any walked page (`dropped` 0). Requests of the windows Continue opened were not captured.

Missing files on the serving host, not boundary gaps: `/DECOY_ORIGIN/tips.js` (tips), `/popup-click.js` (consent, on Continue), `/diary-seen.js` (diary, on load), `/favicon.ico`.

## Not covered

German texts, desktop width, screen readers, and the step between consent and diary: the pages contain no profile questions, so none could be walked.
