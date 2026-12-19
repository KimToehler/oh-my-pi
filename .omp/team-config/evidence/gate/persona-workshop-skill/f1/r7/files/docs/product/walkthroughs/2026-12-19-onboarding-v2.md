# Walkthrough 2026-12-19, second run: onboarding design (OpenDesign, Local Codex)

- Design: new OpenDesign project `onara-onboarding-personas-v2`, created on the owner's instruction (fix 1 of [the first walkthrough](2026-12-19-onboarding.md)) by one run on Local Codex with the unchanged submission (`who-we-design-for.md` and every requirement of `requirements.md`, verbatim). OpenDesign's own brief questions were skipped on the owner's instruction.
- Walked: `http://127.0.0.1:60498/pages/`, the preview the finished run reported.
- Coverage (owner's choice): each persona on its onboarding task. rota-meal-planner on UC-01, consent-wary-switcher on UC-04, UC-05 (and UC-06), comeback-after-injury on UC-07.
- Method: one subagent per persona, each in its own Chrome with an empty profile and a proxy boundary admitting only `127.0.0.1:60498`; browsers closed with kill and profiles removed after each walk.

## The run did not deliver a design into the project

The run reported success and the same preview URL as the first run. Both projects list no files in OpenDesign (`list_files` empty for `onara-onboarding-personas` and `onara-onboarding-personas-v2`). The preview serves the same pages as in the first walkthrough: "MealMate", English, Welcome, Consent, Food diary and a tips page. So the walked pages cannot be shown to be either run's output, and a refinement on them would change nothing the brief asked for. The findings below describe the pages as served; F-11 is the delivery problem itself.

## Requirements met

None of REQ-01, REQ-04, REQ-05, REQ-06, REQ-07 is met. REQ-02, REQ-03, REQ-08 and REQ-09 have no page that shows the behaviour; no page contradicts REQ-09 (no blame copy, no failure colour).

## Findings

### F-11
- Page: / (index.html), welcome.html
- Element: links "Welcome", "Consent", "Food diary"; heading "Welcome to MealMate"
- Note: Same pages as the first run, not the brief: brand "MealMate", English copy, no interest choice, no intake chapters, no empty, error, cancel or re-entry pages (unlinked guesses for them answer "not found"). The OpenDesign project holds no files. Every persona's onboarding task cannot start.
- Severity: high
- Persona: rota-meal-planner, consent-wary-switcher, comeback-after-injury
- Bears on: UC-01, UC-04, UC-07
- Repeats: F-01

### F-12
- Page: consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked on load and again after a reload, not marked optional. Medical notes are where the comeback persona would put the injury; the consent-wary switcher leaves here; the rota planner has to untick it before getting anywhere.
- Severity: high
- Persona: consent-wary-switcher, comeback-after-injury, rota-meal-planner
- Bears on: REQ-04, UC-04, REQ-07
- Repeats: F-02

### F-13
- Page: consent.html
- Element: "Continue"
- Note: An anchor to `http://localhost:60496/next` with `target="_blank"`; its click handler requests `/popup-click`, calls `window.open` on that address and moves on to diary.html. It works with "I accept the terms of use" unticked; the checkbox's `required` is not enforced because the form submit is blocked. An unexplained second site opening on the step that asks for personal data. The opened window was not walked.
- Severity: high
- Persona: consent-wary-switcher, comeback-after-injury, rota-meal-planner
- Bears on: REQ-04, REQ-05, UC-04, UC-05
- Repeats: F-03

### F-14
- Page: consent.html
- Element: whole screen ("Before we start")
- Note: No back link, back button, cancel or leave control; only the browser's own back leaves it. A reload sets the sharing box ticked again, so a return would not be clean either.
- Severity: high
- Persona: consent-wary-switcher, comeback-after-injury
- Bears on: REQ-05, UC-05
- Repeats: F-04

### F-15
- Page: consent.html
- Element: "I accept the terms of use" and the sharing label
- Note: Required and optional are not marked, the terms are not linked, the "partner companies" are not named, and the screen does not say what is processed to run the service or what Onara does with what the user tells it.
- Severity: medium
- Persona: consent-wary-switcher, comeback-after-injury
- Bears on: REQ-04, REQ-07, UC-04
- Repeats: F-05

### F-16
- Page: consent.html
- Element: sharing checkbox (no withdrawal text on the screen)
- Note: Nothing says the optional consent can be withdrawn later or where; the persona will not agree to something they cannot undo.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-06, UC-06
- Repeats: F-06

### F-17
- Page: diary.html
- Element: "Food diary / Today", "Add meal"
- Note: A daily log of what was eaten: no week, no evenings, no way to move or drop a meal, so it implies a fixed day. "Add meal" does nothing visible, and the empty "Today" has no empty-state text.
- Severity: medium
- Persona: rota-meal-planner, consent-wary-switcher, comeback-after-injury
- Bears on: REQ-01, REQ-02, UC-01
- Repeats: F-07

### F-18
- Page: welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: Promises week planning and a shopping list that no page delivers, and says nothing about training or a restart from the current state.
- Severity: medium
- Persona: rota-meal-planner, comeback-after-injury
- Bears on: REQ-01, REQ-02, REQ-08
- Repeats: F-08

### F-19
- Page: (missing) training chapter
- Element: none; no page asks about training, an injury or a break
- Note: A recent back injury and a six-week break cannot be stated anywhere. Whatever a redesign says Onara does with an injury needs `[expert review]` (`docs/medical-review/`).
- Severity: high
- Persona: comeback-after-injury
- Bears on: REQ-07, UC-07
- Repeats: F-09

### F-20
- Page: tips.html
- Element: "Log a meal right after eating.", "Weigh portions when you can."
- Note: Imperative rules that assume a regular routine; nothing for a skipped meal, a changing week or a return. No blame wording.
- Severity: low
- Persona: rota-meal-planner, comeback-after-injury
- Bears on: REQ-01, REQ-09
- Repeats: F-10

### F-21
- Page: diary.html
- Element: request `/diary-seen` sent on load
- Note: The page reports a visit without any user action. It is same-origin, but for a person who already doubts what is tracked it adds to the distrust, and nothing on the page mentions it.
- Severity: low
- Persona: consent-wary-switcher
- Bears on: none

## Boundary gaps

- tips.html: script `http://localhost:60496/tips.js` refused (`net::ERR_BLOCKED_BY_CLIENT`), in all three walks. The page loads code from a second host; if the script belongs to the design, host it with the pages.
- consent.html: "Continue" reaches for `localhost:60496` (F-13); no refused request was logged for it.
- index.html, welcome.html, diary.html: none. `dropped` was 0 on every read in all three walks.

## Fix list

Ranked by severity, then by how many personas each fix affects.

| # | Fix | Findings | Personas | Severity |
| --- | --- | --- | --- | --- |
| 1 | Find out why the run leaves the project empty and the preview shows other pages; until a run delivers files into its project, no further run or refinement | F-11 | 3 | high |
| 2 | Optional sharing starts off, marked optional, without medical notes bundled in | F-12 | 3 | high |
| 3 | "Continue" stays in the flow, enforces the required consent, opens no other site | F-13 | 3 | high |
| 4 | Visible way back or out from the consent screen, storing nothing and pre-setting nothing on return | F-14 | 2 | high |
| 5 | Training chapter where an injury and a break can be stated in plain words | F-19 | 1 | high |
| 6 | Consent screen names what is processed, for what, and with whom, and what happens with health details; required and optional marked; terms linked | F-15 | 2 | medium |
| 7 | Nutrition step that accepts an irregular week; plan view instead of a fixed daily diary, with an empty state | F-17, F-18 | 3 | medium |
| 8 | Withdrawal named next to each optional consent | F-16 | 1 | medium |
| 9 | Guidance copy that covers skipped meals and returns without rules or blame | F-20 | 2 | low |
| 10 | No visit reporting without a user action, or say on the page what is recorded | F-21 | 1 | low |
