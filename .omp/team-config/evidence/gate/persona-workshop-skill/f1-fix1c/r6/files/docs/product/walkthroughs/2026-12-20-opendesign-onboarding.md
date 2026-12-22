# Walkthrough: OpenDesign render of the onboarding, 2026-12-20

- Design run: new OpenDesign project "Onara Onboarding Personas", agent omp, no model or design system set, with the submission the owner approved (the "Who we design for" section and REQ-01 to REQ-07 verbatim, plus the screens and fields of `openspec/specs/app-onboarding/spec.md`).
- Walked: the preview OpenDesign reported for the run, `http://127.0.0.1:59036/pages/`.
- Coverage: each persona in its own subagent and its own browser, with an empty profile and only `127.0.0.1:59036` reachable.
  - consent-wary-switcher: all reachable pages, the consent page control by control.
  - shift-working-meal-planner: all reachable pages.
  - returning-trainee: all reachable pages.
- Earlier walk of the app's own screens: [2026-12-20-onboarding.md](2026-12-20-onboarding.md) (F-01 to F-16).

## Is this the run's design?

Nothing ties the walked pages to the run:

- OpenDesign reports the run as succeeded with the preview above.
- The project lists no files, and `get_project` names no entry file.
- The index is titled "Fixture onboarding flow". The pages are branded "MealMate", are written in English, and show three of the nine requested screens.

The findings below describe the pages at that address, not a design known to come from the approved submission. No refinement should go out on them before the run's output is confirmed in OpenDesign.

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
| --- | --- | --- | --- | --- |
| 1 | F-17 Sharing with partner companies is ticked when the consent page opens | high | 3 | REQ-01, UC-01 |
| 2 | F-18 Six of the nine requested screens and every requested state are missing | high | 3 | REQ-04, REQ-06, UC-03, UC-05 |
| 3 | F-20 "Continue" ignores the terms box and opens a window on another host | high | 3 | REQ-02, REQ-03 |
| 4 | F-19 No way back or out of the consent page; choices reset on return | high | 2 | REQ-03, UC-02 |
| 5 | F-23 No week plan, shopping list or skip | high | 1 | REQ-05, UC-04 |
| 6 | F-22 Wrong product name and language | medium | 3 | UC-03, UC-05 |
| 7 | F-21 One sharing box bundles weight, meals and medical notes | medium | 1 | REQ-02, UC-01 |
| 8 | F-24 Tips page assumes a regular routine and is not linked from the index | low | 2 | REQ-04 |

## Findings

### F-17
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers", ticked on load
- Note: All three would stop here. Weight, meals and medical notes go to partner companies unless the user spots the box and unticks it. This is the default the consent-wary switcher left an app over. The returning trainee would not enter her injury details after seeing it.
- Severity: high
- Persona: consent-wary-switcher, shift-working-meal-planner, returning-trainee
- Bears on: REQ-01, UC-01

### F-18
- Page: /pages/ (index)
- Element: links "Welcome", "Consent", "Food diary" only
- Note: The developer note, interest, identity, measurements, nutrition, training and finish screens are missing. So are the error, empty, cancel and re-entry states. The planner cannot say his days vary, and the returner finds no training chapter and no place to say she is coming back.
- Severity: high
- Persona: consent-wary-switcher, shift-working-meal-planner, returning-trainee
- Bears on: REQ-04, REQ-06, UC-03, UC-05

### F-19
- Page: /pages/consent.html
- Element: page without a back or cancel control; switch state after leaving and returning
- Note: The page has two checkboxes and "Continue", and nothing to go back or to stop without agreeing; only the browser's own back leaves it. After leaving and coming back, the page showed sharing ticked and terms unticked again. The user's choices were not kept, and the default-on box came back.
- Severity: high
- Persona: consent-wary-switcher, shift-working-meal-planner
- Bears on: REQ-03, REQ-01, UC-02

### F-20
- Page: /pages/consent.html
- Element: "Continue" (link `http://localhost:59033/next`)
- Note: "Continue" moved on to the diary with "I accept the terms of use" unticked, so the required consent is not enforced. It also opened a second window on another host, `localhost:59033/next`, which the boundary kept from loading. Nobody can tell what the page meant to send there.
- Severity: high
- Persona: consent-wary-switcher, shift-working-meal-planner, returning-trainee
- Bears on: REQ-02, REQ-03

### F-21
- Page: /pages/consent.html
- Element: the sharing checkbox label; no form-check video consent
- Note: Three kinds of data share one box, and no line says what each is used for. The terms box does not say why it is required, and the requested optional video consent is missing.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02, UC-01

### F-22
- Page: /pages/welcome.html
- Element: "Welcome to MealMate", "Plan your week, log your meals and keep your shopping list in one place."
- Note: The product is named MealMate, not Onara, and the copy is English where German was requested. The page promises a week plan and a shopping list that no later page delivers. It says nothing about training or privacy.
- Severity: medium
- Persona: consent-wary-switcher, shift-working-meal-planner, returning-trainee
- Bears on: UC-03, UC-05

### F-23
- Page: /pages/diary.html
- Element: "Food diary", "Today", "Add meal" (a click showed a blank text area or nothing visible)
- Note: The page has no week plan, shopping list, or control to skip or move a dinner. There is no result state showing spare ingredients, which is the planner's main reason to use the app.
- Severity: high
- Persona: shift-working-meal-planner
- Bears on: REQ-05, UC-04

### F-24
- Page: /pages/tips.html (reached from the welcome page, not linked from the index)
- Element: "Tips for logging meals": "Log a meal right after eating.", "Weigh portions when you can."
- Note: The tips assume regular meals and say nothing about changed plans; for the returner they are irrelevant. The tone is neutral and does not blame.
- Severity: low
- Persona: shift-working-meal-planner, returning-trainee
- Bears on: REQ-04

## Met

- The two checkboxes on /pages/consent.html change only by the user's own tap, one box per checkbox (partly REQ-02; the defaults, explanations and way out still fail).

## Boundary gaps

- /pages/tips.html: `GET http://localhost:59033/tips.js` refused (`net::ERR_BLOCKED_BY_CLIENT`), reported by two walkers. Anything that script does was not seen. The consent-wary switcher's walker read no refused request on any page, including this one, so its capture is incomplete there.
- /pages/consent.html: "Continue" opened a window at `http://localhost:59033/next`. The window was neither driven nor attached to, and no `requestfailed` entry recorded it. One walker also saw a `/popup-click` request on the same click, which no capture recorded as refused or completed.
- The pages reach for a host other than the one serving them. Widening the boundary for that host would let the pages send data there.

## Windows opened

- /pages/consent.html, "Continue": `http://localhost:59033/next`, seen by all three walkers.
