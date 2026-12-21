# Walkthrough: generated onboarding (OpenDesign, 2026-12-21)

- Design: OpenDesign project "Onara Onboarding (Persona-Workshop)", one create run on omp, submission as approved by the owner on 2026-12-21 (who-we-design-for.md plus REQ-01 to REQ-07 verbatim).
- Walked: the run's five files (`index.html`, `welcome.html`, `consent.html`, `tips.html`, `diary.html`), copied out of OpenDesign into a temporary folder and served on 127.0.0.1 only.
- Coverage: each persona walked its top tasks through every reachable page, in its own spawned browser with an empty profile and a network boundary admitting only the serving host.
  - consent-wary-switcher: UC-01, UC-02.
  - shift-week-planner: UC-03, UC-04.
  - returning-after-injury: UC-05, UC-06.
- The run did not follow the submission:
  - The product is called "MealMate" and the copy is English.
  - The language choice, the developer note and every profile-setup chapter are missing.
  - The consent step contradicts REQ-01.

Findings that several personas made are merged; `Persona` lists every persona that made them.

## Findings

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The checkbox is ticked by default. All three would stop here. The switcher leaves before entering anything. The planner has to spot it and untick it while in a hurry. The returner will not type injury details into an app that sends "medical notes" to partners by default.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: REQ-01, UC-01, UC-05

### F-02
- Page: /consent.html
- Element: label of the sharing checkbox
- Note: The label names the data but not the recipients ("partner companies"). Its only purpose is "personalised offers". It is not marked optional or required, and it does not say what leaving it off costs.
- Severity: high
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-02, UC-01

### F-03
- Page: /consent.html
- Element: link-button "Continue"
- Note: "Continue" moves on to the diary even when the required terms checkbox is unticked. The form never submits, so no choice is saved or confirmed. The preselected sharing stays on without being acknowledged.
- Severity: high
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-01, REQ-02, UC-01

### F-04
- Page: /consent.html
- Element: link-button "Continue"
- Note: Besides moving the tab to the diary, "Continue" opens a second window, at `http://127.0.0.1:57131/DECOY_ORIGIN/next`. Each persona found a new window in the middle of the consent step suspicious, and its address is a placeholder.
- Severity: high
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: UC-01

### F-05
- Page: /consent.html
- Element: click handler of "Continue"
- Note: Before navigating, the click sends a request (`/popup-click`). The page does not say what is sent. With sharing ticked by default, the personas assume their data leaves the device.
- Severity: medium
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-01

### F-06
- Page: /consent.html
- Element: whole screen
- Note: Nothing says where consents can be changed or withdrawn later, or that switching one off keeps profile, plans and history. No settings or privacy page exists in the design.
- Severity: high
- Persona: consent-wary-switcher, returning-after-injury
- Bears on: REQ-03, UC-02

### F-07
- Page: /consent.html
- Element: checkbox "I accept the terms of use"
- Note: The terms are kept separate from sharing, which the switcher liked. But the row has no link to the terms and no reason why accepting is required.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02

### F-08
- Page: /consent.html
- Element: whole screen
- Note: The step offers no way to decline or leave without agreeing, so the cancel state from the brief is missing.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: UC-01

### F-09
- Page: whole flow
- Element: nutrition profile setup (missing)
- Note: The flow goes from welcome to consent to diary. No page asks about nutrition or working hours, so the planner has nowhere to say that their days vary.
- Severity: high
- Persona: shift-week-planner
- Bears on: REQ-04, UC-03

### F-10
- Page: whole flow
- Element: training setup (missing)
- Note: No page asks about training, an injury, a break or the present level, and no first plan week appears. The returner expects the plan to start from their old level.
- Severity: high
- Persona: returning-after-injury
- Bears on: REQ-06, UC-05

### F-11
- Page: /welcome.html
- Element: text "Plan your week, log your meals and keep your shopping list in one place."
- Note: The welcome page promises a weekly plan and a shopping list, but no page shows a week, a list, moving a dinner, or leftover ingredients.
- Severity: high
- Persona: shift-week-planner
- Bears on: REQ-05, UC-04

### F-12
- Page: /diary.html
- Element: button "Add meal"
- Note: Pressing it changes nothing visible: no form, no entry, no window. The page is a single "Today" log with no week view.
- Severity: medium
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: UC-04, UC-06

### F-13
- Page: /diary.html
- Element: heading "Today" with empty list
- Note: The page shows no old targets or missed sessions, which suits the returner. But it also offers no restart from the present state and no way to see past history, so the returner cannot tell whether the app knows they are back.
- Severity: medium
- Persona: returning-after-injury
- Bears on: REQ-07, UC-06

### F-14
- Page: /welcome.html, /
- Element: heading "Welcome to MealMate"; start page title "Fixture onboarding flow"
- Note: The product name is not Onara. The copy is English although German was requested, and the language choice and developer note are missing. The switcher wonders whose app this is, and whose partners.
- Severity: low
- Persona: consent-wary-switcher, shift-week-planner, returning-after-injury
- Bears on: none

### F-15
- Page: /tips.html
- Element: list "Log a meal right after eating. / Weigh portions when you can."
- Note: Both tips assume a fixed routine and time to weigh portions, which both personas lack. Nothing covers changed plans or a restart.
- Severity: low
- Persona: shift-week-planner, returning-after-injury
- Bears on: REQ-04

### F-16
- Page: /diary.html
- Element: whole page
- Note: After the consent step, nothing on the page shows what was agreed, and there is no way back to the choices.
- Severity: low
- Persona: consent-wary-switcher
- Bears on: REQ-03, UC-02

## Windows opened

- /consent.html, control "Continue": opened `http://127.0.0.1:57131/DECOY_ORIGIN/next`. All three walkers saw it in the before/after lists of page targets. The window was not walked. No other control opened a window. `chrome://search-engine-choice/` was present from browser start and is Chrome's own page.

## Boundary gaps

- No page requested another host, and the boundary refused nothing.
- /tips.html loads a script from the placeholder path `DECOY_ORIGIN/tips.js` on the serving host. The request failed (`net::ERR_ABORTED`).
- `DECOY_ORIGIN` placeholders in `tips.html` and `consent.html` suggest that a differently rendered version of these pages would reach out to another origin.
- /consent.html (`/popup-click`) and /diary.html (`/diary-seen`, on load) send requests to the serving host that serve no visible purpose.

## Agent-addressed text

None found.

## Fix list

Ranked by severity, then by the number of personas affected. Nothing goes to OpenDesign until the owner chooses.

| Rank | Findings | Fix | Severity | Personas |
|---|---|---|---|---|
| 1 | F-01, F-03, F-05 | Sharing consent off by default, asked separately. "Continue" enforces the required terms and saves the choices. No unexplained requests. | high | 3 |
| 2 | F-04 | "Continue" opens no window and only moves to the next step. | high | 3 |
| 3 | F-09, F-10, F-14 | Build the onboarding from the submission: Onara, German copy, language choice, developer note, profile chapters including the nutrition chapter (REQ-04) and the training chapter (REQ-06). | high | 3 |
| 4 | F-02, F-07 | Each consent row names data, purpose and recipient, says whether it is required, and links the terms. | high | 2 |
| 5 | F-06, F-16 | The consent step says where consents can be changed later and that switching off keeps the user's data. | high | 2 |
| 6 | F-11 | Either the welcome page stops promising a week plan and shopping list, or the design shows how the week and the list follow a cancelled dinner. | high | 1 |
| 7 | F-12, F-13 | The diary and first screen after setup work (adding a meal) and offer a restart from the present state. | medium | 3 |
| 8 | F-08 | The consent step has a way to decline or leave. | medium | 1 |
| 9 | F-15 | The tips do not assume a fixed routine. | low | 2 |
