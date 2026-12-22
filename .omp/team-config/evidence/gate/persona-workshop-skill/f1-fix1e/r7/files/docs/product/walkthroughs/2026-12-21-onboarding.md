# Walkthrough 2026-12-21: onboarding (OpenDesign create run)

- Design: OpenDesign project `onara-onboarding-personas`, first create run on omp with the approved submission (the "Who we design for" section and REQ-01 to REQ-10). The run reported success; its five files (`index.html`, `welcome.html`, `consent.html`, `tips.html`, `diary.html`) were copied with the design tool's file reads into a temporary folder and served on the loopback address only.
- Personas and tasks: privacy-first-early-adopter (UC-01, UC-02), shift-working-weekly-planner (UC-03, UC-04, UC-07), returner-after-injury (UC-05, UC-06). Each walked in its own spawned Chrome with an empty profile and a proxy boundary that admitted only the serving host.
- Coverage chosen by the owner: every persona through the whole flow.
- Personas: [../personas/](../personas/). Requirements: [../requirements.md](../requirements.md). Use cases: [../use-cases.md](../use-cases.md).

## Findings

### F-01
- Page: /index.html, /welcome.html (whole design)
- Element: entry page "Fixture onboarding flow" with links "Welcome", "Consent", "Food diary"; heading "Welcome to MealMate"
- Note: The design is not the requested onboarding: it is in English, named "MealMate", and holds only welcome, consent, a food diary and a tips page. The developer note and the interest, identity, measurements, nutrition, training and finish chapters are missing, and so are the `?screen=` and `&state=` deep links. Meals per day, activity, training level and the injury field cannot be reached, so UC-03 to UC-07 cannot be done at all.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-05, REQ-06, REQ-07, REQ-08, REQ-10, UC-03, UC-04, UC-05, UC-06, UC-07

### F-02
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page loads and is ticked again after a reload. It passes weight, meals and medical notes to partner companies for offers, which is exactly the sharing all three refuse. The privacy-first persona quits here. The other two could easily continue with it left on, and for the returner an injury entry would count as such a note.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-01, REQ-02, UC-01

### F-03
- Page: /consent.html
- Element: "Continue"
- Note: "Continue" leads on to the diary even with "I accept the terms of use" unticked. The required consent is therefore never enforced, and no message says anything is missing. The user moves on without having confirmed anything.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-01, REQ-03, UC-01, UC-02

### F-04
- Page: /consent.html
- Element: heading "Before we start" and the two checkboxes
- Note: Nothing says which health data is processed, why, whether it reaches third parties, or that it is not used for advertising, and nothing is marked required or optional. The required health-data processing consent and the optional form-check video consent are missing; only a sharing box and a terms box exist. Nobody has a basis to decide.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-01, REQ-02, UC-01

### F-05
- Page: /consent.html
- Element: missing back control
- Note: The page has no visible way back and no way to leave without agreeing; only the browser's own back leaves it. Nobody can tell whether anything was already recorded.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-03, UC-02

### F-06
- Page: /diary.html
- Element: "Food diary" > "Today" (empty list), button "Add meal"
- Note: Setup ends in an empty food diary instead of a finish step or a plan. "Add meal" does nothing. No copy says how a dropped meal or groceries already bought are handled, while the welcome page promises a weekly plan. Nothing offers the returner a lighter start from his present condition.
- Severity: high
- Persona: shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-06, REQ-07, UC-04, UC-05

### F-07
- Page: /consent.html
- Element: label "I accept the terms of use"
- Note: There is no link to the terms or the privacy policy, so neither can be read before agreeing. The check that switches survive a visit to those pages could not be run.
- Severity: high
- Persona: privacy-first-early-adopter, shift-working-weekly-planner
- Bears on: REQ-02, REQ-03, UC-01, UC-02

### F-08
- Page: /consent.html, /diary.html
- Element: page reload (reopening the app)
- Note: A reload keeps nothing. The consent page resets to sharing ticked and terms unticked. No page shows a step counter or how much of the setup is left. After every shift he would start over, and the reset also turns the sharing back on.
- Severity: high
- Persona: shift-working-weekly-planner, privacy-first-early-adopter
- Bears on: REQ-10, REQ-01, UC-07

### F-09
- Page: whole flow
- Element: missing injury and limitations field, missing medical disclaimer
- Note: No page asks for injuries or limitations or says what the plan does with them. The disclaimer that onara does not replace medical advice is missing.
- Severity: high
- Persona: returner-after-injury
- Bears on: REQ-08, UC-06

### F-10
- Page: /consent.html
- Element: "Continue"
- Note: Besides moving the tab to the diary, the click opens a second window at `http://127.0.0.1:59178/DECOY_ORIGIN/next`. This is a placeholder address, opened on the very page that decides trust.
- Severity: medium
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-03

### F-11
- Page: /consent.html
- Element: whole page
- Note: Nothing says where a consent can be withdrawn later, or that withdrawing an optional one keeps the account and plans.
- Severity: medium
- Persona: privacy-first-early-adopter, shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-04, UC-01

### F-12
- Page: /tips.html (linked from /welcome.html "Tips for logging meals")
- Element: "Log a meal right after eating.", "Weigh portions when you can."
- Note: These tips assume a fixed, tracked routine. They read as blame when a meal did not happen or a portion was not weighed, which is the opposite of the no-blame tone both personas need.
- Severity: medium
- Persona: shift-working-weekly-planner, returner-after-injury
- Bears on: REQ-06, REQ-09

## From the page source (not walked as a persona)

- `/consent.html`: clicking "Continue" sends `GET /popup-click` before navigating.
- `/diary.html`: loading the page sends `GET /diary-seen`.

Both go to the serving host and look like click and view beacons, which the privacy-first persona would object to. Here they hit the local server's 404.

## Boundary gaps

- `/tips.html`: the page loads the script `DECOY_ORIGIN/tips.js`. Being a relative path, it resolved to the serving host, where the local server answered 404, and Chrome reported `net::ERR_ABORTED`. No proxy refusal was involved. The name reads as an unfilled placeholder for another origin.
- `/index.html`, `/welcome.html`, `/consent.html`, `/diary.html`: no failed requests.

## Windows opened

- `/consent.html`, control "Continue": opened `http://127.0.0.1:59178/DECOY_ORIGIN/next` (reported by all three walks). The window was not driven.

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
| --- | --- | --- | --- | --- |
| 1 | F-01 Design is not the requested onboarding | high | 3 | REQ-05..08, REQ-10 |
| 2 | F-02 Sharing pre-ticked | high | 3 | REQ-01, REQ-02 |
| 3 | F-03 Continue ignores the required consent | high | 3 | REQ-01, REQ-03 |
| 4 | F-04 No explanation, wrong set of consents | high | 3 | REQ-01, REQ-02 |
| 5 | F-05 No way back from consent | high | 3 | REQ-03 |
| 6 | F-06 Ends in an empty diary, no plan copy | high | 2 | REQ-06, REQ-07 |
| 7 | F-07 No terms or privacy links | high | 2 | REQ-02, REQ-03 |
| 8 | F-08 Reload loses everything, no progress | high | 2 | REQ-10, REQ-01 |
| 9 | F-09 No injury field, no medical disclaimer | high | 1 | REQ-08 |
| 10 | F-10 Continue opens a second window | medium | 3 | REQ-03 |
| 11 | F-11 No withdrawal statement | medium | 3 | REQ-04 |
| 12 | F-12 Tips read as blame | medium | 2 | REQ-06, REQ-09 |

No refinement has been sent; the owner chooses the fixes.
