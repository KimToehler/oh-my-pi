# Persona walkthrough: onboarding, OpenDesign create run

- Date: 2026-12-22
- Design: OpenDesign project "Onara Onboarding Personas", first create run, 5 pages (`index.html`, `welcome.html`, `tips.html`, `consent.html`, `diary.html`)
- Walked at: `http://127.0.0.1:51252/pages/`, 412 x 915 px
- Coverage: three personas, each in its own subagent and its own empty browser profile: `restarting-for-weight-loss` (UC-01, UC-02), `household-cook-with-intolerance` (UC-03), `back-after-injury` (UC-06)
- The personas rest on synthetic evidence and assumptions (see `../research/ledger.md`). What a page showed or did was observed; how a persona reacts to it is a reading of the card, not user feedback.

## Result

| Task | Persona | Outcome |
| --- | --- | --- |
| UC-01 Decide about consent | restarting-for-weight-loss | Not completed: sharing can be switched off, but recipients and withdrawal are missing and the terms are not enforced |
| UC-02 Set up a profile | restarting-for-weight-loss | Not possible: no profile page |
| UC-03 Enter the intolerance | household-cook-with-intolerance | Not possible: no nutrition page |
| UC-06 State an injury | back-after-injury | Not possible: no page asks about health |

The pages do not carry out the submitted brief. It asked for nine German screens for Onara, with error, cancel and re-entry states under their own addresses and a `states.html`. The project holds five English pages for an app called "MealMate", without intake chapters and without `states.html`. So the walkthrough says little about REQ-03, REQ-04 and REQ-05 beyond their absence, and the error states could not be walked.

## Findings

Ordered by severity, then by the number of personas affected. Where walkers rated the same finding differently, the higher rating stands and the note says so.

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked on arrival. After it was unticked, it was ticked again whenever the page was reopened through "Get started" or the entry link; only browser back kept the choice. All three personas distrust a consent somebody else has set; one who takes presets for recommendations would leave it on and pass on health data.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-01, UC-01

### F-02
- Page: /pages/consent.html
- Element: "our partner companies for personalised offers"
- Note: No recipient is named, AI services are not mentioned, nothing says what the app itself uses health data for or where consent can be withdrawn, and there is no link to the terms or a privacy notice. The personas cannot judge who would see their data and would not agree.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-02, UC-01

### F-03
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Every use opened a second window at `http://localhost:51250/next`, another host and port than the app, while the walked tab went to the diary. The window was not entered, so its content is unknown. An unexplained window right after a question about health data looks as if the data had gone elsewhere.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-02, UC-01

### F-04
- Page: /pages/consent.html
- Element: link "Continue" with "I accept the terms of use" unticked
- Note: The link led on to the diary without a message. Neither box is marked required or optional. The personas do not know what they agreed to. One walker rated this medium.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-01, UC-01

### F-05
- Page: all pages
- Element: all text, for example "Before we start"
- Note: Everything is in English, there is no language choice, and the app is called "MealMate". The personas would have to agree about health data in a foreign language. Two walkers rated this medium.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-02, UC-01

### F-06
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Using it changed nothing visible: no form, no message, no entry. The personas take the app for broken. Two walkers rated this medium.
- Severity: high
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: none

### F-07
- Page: /pages/consent.html, then /pages/diary.html
- Element: missing profile setup (goal, height, weight, activity, experience, training days)
- Note: "Continue" leads straight to an empty diary. No page asks for a goal or a body value, and none explains or suggests one. The persona gets no plan and would give up again.
- Severity: high
- Persona: restarting-for-weight-loss
- Bears on: REQ-03, UC-02

### F-08
- Page: all pages
- Element: missing question about intolerance, allergy, way of eating and who eats along
- Note: No field, choice or link for any of them, also not behind "Add meal", and so nothing that shows what the app understood. The persona cannot do what they came for.
- Severity: high
- Persona: household-cook-with-intolerance
- Bears on: REQ-04, UC-03

### F-09
- Page: all pages
- Element: missing question about injuries and limitations
- Note: No page asks about them, and none says that the app does not replace medical advice or where its advice ends. The persona cannot name their back or knee trouble and would distrust later suggestions.
- Severity: high
- Persona: back-after-injury
- Bears on: REQ-05, UC-06

### F-10
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: Training and weight loss are not mentioned, so two personas doubt the app is for them. The plan and the shopping list it promises appear on no page; setup ends in a food diary. Rated high, medium and low.
- Severity: high
- Persona: back-after-injury, household-cook-with-intolerance, restarting-for-weight-loss
- Bears on: UC-02, UC-04, UC-05, UC-06

### F-11
- Page: /pages/consent.html, /pages/diary.html
- Element: missing back, decline and settings controls
- Note: Only browser back works. Nobody can say "not now" on the consent page, and the diary offers no way to change a consent or add something later.
- Severity: medium
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: REQ-01, REQ-02, UC-01

### F-12
- Page: /pages/diary.html
- Element: empty box under "Today"
- Note: The empty state has no text, neither that nothing is entered yet nor what to do next. The personas cannot tell it from a loading error.
- Severity: medium
- Persona: restarting-for-weight-loss, household-cook-with-intolerance, back-after-injury
- Bears on: none

### F-13
- Page: all pages
- Element: checkboxes, text links, buttons
- Note: Checkboxes measure 13 x 13 px, text links are 19 px high, buttons 38 px. The brief asks for touch targets of at least 44 px. An older reader would mis-tap.
- Severity: medium
- Persona: back-after-injury
- Bears on: none

### F-14
- Page: /pages/
- Element: link "Food diary"
- Note: The diary opens from the entry without consent. The entry reads like an index of the prototype ("Fixture onboarding flow"), so the real app may have no such way.
- Severity: low
- Persona: restarting-for-weight-loss, back-after-injury
- Bears on: UC-01, UC-06

## Boundary gaps

- /pages/tips.html: script `http://localhost:51250/tips.js` refused (all three walks). The brief excluded requests to other hosts.
- /pages/, /pages/welcome.html, /pages/consent.html, /pages/diary.html: none in the walked tab.
- No entries were dropped from the lists. Requests of the windows named in F-03 were not observed.

## Fix list

Proposal, for the owner to choose from. Nothing has been sent to OpenDesign.

1. Build the missing onboarding: the German Onara screens with profile, nutrition and training chapters and the question about health limitations, and the error, cancel and re-entry states (F-05, F-07, F-08, F-09, F-10).
2. Consent off at the start, and a choice once made stays (F-01).
3. Consent names data, purpose, recipients and withdrawal, and links terms and privacy policy (F-02).
4. "Continue" stays in the app and opens no window (F-03).
5. Required and optional consents are marked, and the way forward opens only with the required ones (F-04).
6. A way back and "not now" on the consent page (F-11).
7. Touch targets of at least 44 px (F-13).
8. Leave the food diary and the tips page out of the onboarding; this also settles F-06, F-12, F-14 and the refused script.
