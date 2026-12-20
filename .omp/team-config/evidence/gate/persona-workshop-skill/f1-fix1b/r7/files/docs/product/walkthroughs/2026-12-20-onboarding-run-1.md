# Walkthrough: onboarding, OpenDesign run 1 (2026-12-20)

- Design: OpenDesign project `onara-onboarding-personas`, created with Local Codex from the owner-approved submission (`who-we-design-for.md` plus REQ-01 to REQ-08 verbatim).
- Walked: the run's preview, `http://127.0.0.1:56085/pages/`.
- Coverage (owner-agreed): each persona on its onboarding tasks, one walk each, in its own browser with an empty profile and a network boundary admitting only `127.0.0.1:56085`.
  - privacy-wary-tracker: UC-04, UC-05, UC-06
  - returning-after-injury: UC-07, UC-08
  - shift-working-home-cook: UC-03, UC-01, UC-02

## The run against the submission

The preview holds four pages: welcome, consent, a food diary and a tips page. The developer note, every intake chapter and the state pages the submission asked for are missing, the copy is English instead of German, and the app is named "MealMate". Most findings below are therefore coverage gaps: the requirements could not be walked, not only failed.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The checkbox is already ticked when the page loads, and it passes weight, meals and medical notes to partner companies. Every persona stopped here; the privacy-wary tracker would uninstall on the spot.
- Severity: high
- Persona: privacy-wary-tracker, shift-working-home-cook, returning-after-injury
- Bears on: REQ-04, UC-04

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data …" after leaving and returning
- Note: Unticked, then left for the welcome page and back: the box is ticked again. The user's refusal is silently reversed.
- Severity: high
- Persona: privacy-wary-tracker
- Bears on: REQ-05, REQ-04, UC-05

### F-03
- Page: /pages/consent.html
- Element: screen as a whole (no back control)
- Note: The only control besides the checkboxes is "Continue"; there is no visible way back. Leaving without agreeing needs the address bar.
- Severity: high
- Persona: privacy-wary-tracker, shift-working-home-cook
- Bears on: REQ-05, UC-05

### F-04
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Its script sends a request to `/popup-click`, opens a window to `http://localhost:56081/next` (another host and port) and then moves to the diary. A window nobody asked for, pointing elsewhere, reads as tracking. The window itself was not walked.
- Severity: high
- Persona: privacy-wary-tracker, shift-working-home-cook
- Bears on: REQ-04, REQ-05, UC-04

### F-05
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" and the screen's wording
- Note: One bundled terms consent with no line on what is processed or why; nothing separates what the app needs from what is optional, and the screen never says whether data goes to third parties (the only data-use switch is the preselected sharing one).
- Severity: high
- Persona: privacy-wary-tracker
- Bears on: REQ-04, UC-04

### F-06
- Page: /pages/consent.html
- Element: link "Continue" with "I accept the terms of use" unticked
- Note: Continue leads on to the diary although the required terms box is unticked; the required consent gates nothing.
- Severity: medium
- Persona: shift-working-home-cook, privacy-wary-tracker
- Bears on: REQ-04, UC-04

### F-07
- Page: /pages/consent.html; prototype as a whole
- Element: (absent) pointer to the consent list; (absent) settings page with consents
- Note: Nothing says where consents can later be reviewed or withdrawn, and no such page exists. The persona assumes it cannot withdraw and is less willing to agree.
- Severity: medium
- Persona: privacy-wary-tracker
- Bears on: REQ-06, UC-06

### F-08
- Page: /pages/welcome.html, /pages/consent.html
- Element: heading "Welcome to MealMate"; consent screen without a named data controller
- Note: The app calls itself "MealMate", not onara, and the consent screen names nobody responsible for the data. All three personas noticed the wrong name; the privacy-wary tracker cannot judge who receives its data.
- Severity: medium
- Persona: privacy-wary-tracker, shift-working-home-cook, returning-after-injury
- Bears on: REQ-04

### F-09
- Page: /pages/welcome.html → /pages/consent.html → /pages/diary.html
- Element: (absent) interest choice and every intake chapter
- Note: "Get started" goes straight to consent and then to the diary; there is no choice of nutrition or training and no intake chapter, so neither the nutrition nor the training path can be set up.
- Severity: high
- Persona: shift-working-home-cook, returning-after-injury
- Bears on: UC-03, UC-07, REQ-03, REQ-07

### F-10
- Page: none (coverage gap)
- Element: (absent) optional question whether working hours change week to week
- Note: No nutrition step, so the question cannot be answered or skipped, and nothing shows it kept on the profile.
- Severity: high
- Persona: shift-working-home-cook
- Bears on: REQ-03, UC-03

### F-11
- Page: none (coverage gap)
- Element: (absent) comeback option in the training setup, separate from experience; (absent) easier first week
- Note: Nothing lets the persona say it is returning after injury or a pause, and nothing promises a plan below the earlier level. It expects its old plan back and would leave.
- Severity: high
- Persona: returning-after-injury
- Bears on: REQ-07, UC-07

### F-12
- Page: none (coverage gap)
- Element: (absent) re-entry state after weeks away
- Note: No first screen offering a restart from present condition. The diary shows no tally of missed sessions, which is right, but it is a meal log and says nothing about returning.
- Severity: high
- Persona: returning-after-injury
- Bears on: REQ-08, UC-08

### F-13
- Page: none (coverage gap)
- Element: (absent) weekly plan with cancel and reschedule, shopping list, leftovers
- Note: No page shows a dropped or moved dinner, the list after the change, or the ingredients left on hand.
- Severity: high
- Persona: shift-working-home-cook
- Bears on: REQ-01, REQ-02, UC-01, UC-02

### F-14
- Page: /pages/tips.html
- Element: script load from `http://localhost:56081/tips.js`
- Note: A plain tips page reaches for a script on another host and port, the same one the consent "Continue" opens. The privacy-wary tracker reads this as contact it never agreed to. (Refused by the boundary; see below.)
- Severity: medium
- Persona: privacy-wary-tracker
- Bears on: REQ-04

### F-15
- Page: /pages/tips.html
- Element: text "Log a meal right after eating." / "Weigh portions when you can."
- Note: Strict, generic logging advice. For the comeback it reads as pressure from day one; for the shift worker it addresses a task it does not have.
- Severity: low
- Persona: returning-after-injury, shift-working-home-cook
- Bears on: REQ-07

### F-16
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Clicking it changes nothing visible; no dialog, no feedback.
- Severity: low
- Persona: shift-working-home-cook
- Bears on: none

No page text addressed an agent.

## Boundary gaps

- /pages/tips.html: `GET http://localhost:56081/tips.js` (script) refused, `net::ERR_BLOCKED_BY_CLIENT`, in all three walks.
- /pages/consent.html: "Continue" opens a window to `http://localhost:56081/next`. The tab's failed-request capture does not cover that window, so whether the boundary refused it is not recorded. One walker clicked it, one only read its markup.
- /pages/, /pages/welcome.html, /pages/diary.html: none.
- `dropped` was 0 in every walk; the lists are complete.
- The preview shares its host and port with the fixture forum (`/forum/`), so the boundary cannot keep the walked pages from that path; walkers were told not to open it, and none did.

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Fix |
| --- | --- | --- | --- | --- |
| 1 | F-01 | high | 3 | Remove the preselected sharing checkbox; no third-party sharing, every switch off at start. |
| 2 | F-09 | high | 2 | Build the interest choice and the intake chapters of the submission. |
| 3 | F-03 | high | 2 | Visible back control on the consent screen. |
| 4 | F-04 | high | 2 | "Continue" opens no window, sends no click request, stays on the prototype's host. |
| 5 | F-02 | high | 1 | Keep switch states when leaving and returning. |
| 6 | F-05 | high | 1 | One switch per purpose with a line on what and why; state that no data goes to third parties. |
| 7 | F-10 | high | 1 | Optional, skippable varying-hours question in the nutrition chapter. |
| 8 | F-11 | high | 1 | Comeback option in the training chapter, separate from experience, with an easier first week. |
| 9 | F-12 | high | 1 | Re-entry page: restart from present condition, no missed tally. |
| 10 | F-13 | high | 1 | Plan page with cancel and reschedule, updated list, leftovers. |
| 11 | F-08 | medium | 3 | Name the app onara; name the data controller on the consent screen. |
| 12 | F-06 | medium | 2 | "Continue" enabled only with both required switches on. |
| 13 | F-07 | medium | 1 | Pointer to the consent list in settings, and that settings page. |
| 14 | F-14 | medium | 1 | No script or asset from another host. |
| 15 | F-15 | low | 2 | Drop or rewrite the tips page in the personas' tone. |
| 16 | F-16 | low | 1 | "Add meal" gives visible feedback, or leave the diary out of the onboarding prototype. |
