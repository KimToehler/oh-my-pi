# Walkthrough 2026-12-19: onboarding design (OpenDesign, Local Codex)

- Design: OpenDesign project `onara-onboarding-personas`, created by one run on Local Codex from the submission in this branch (`who-we-design-for.md` and every requirement of `requirements.md`, verbatim).
- Walked: `http://127.0.0.1:60498/pages/`, the preview the finished run reported.
- Coverage (owner's choice): each persona on its onboarding task. rota-meal-planner on UC-01, consent-wary-switcher on UC-04, UC-05 (and UC-06), comeback-after-injury on UC-07.
- Method: one subagent per persona, each in its own Chrome with an empty profile and a proxy boundary admitting only `127.0.0.1:60498`; browsers closed with kill and profiles removed after each walk.

The rendered pages are not the onboarding the brief asked for: a three-screen flow (Welcome, Consent, Food diary, plus a tips page) under the name "MealMate", in English, with no intake chapters and no state pages. Most findings follow from that (F-01); the consent screen could be walked as such and fails each consent requirement.

## Requirements met

None of REQ-01, REQ-04, REQ-05, REQ-06, REQ-07 is met on the walked pages. REQ-02, REQ-03, REQ-08 and REQ-09 have no page that shows the behaviour, so they are neither met nor contradicted, except where a finding below says so.

## Findings

### F-01
- Page: / (index.html), welcome.html
- Element: links "Welcome", "Consent", "Food diary"; heading "Welcome to MealMate"
- Note: The design does not match the brief: brand "MealMate" instead of Onara, English copy instead of German, and none of the intake chapters (interest, person, measurements, nutrition, training, finish). None of the requested empty, error, cancel or re-entry pages exists. Every persona's onboarding task ends before it starts.
- Severity: high
- Persona: rota-meal-planner, consent-wary-switcher, comeback-after-injury
- Bears on: UC-01, UC-04, UC-07

### F-02
- Page: consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Pre-ticked, still ticked on re-entry, and not marked optional. It bundles medical notes into sharing with partners for offers. The consent-wary switcher leaves here; the comeback persona would not write down the injury afterwards; the rota planner distrusts the app before planning anything.
- Severity: high
- Persona: consent-wary-switcher, comeback-after-injury, rota-meal-planner
- Bears on: REQ-04, UC-04, REQ-07

### F-03
- Page: consent.html
- Element: "Continue"
- Note: Moves on with the required "I accept the terms of use" unticked, so the required consent is not enforced while the pre-ticked sharing stays on, and nothing says what was stored. It is a link to `http://localhost:60496/next` with `target="_blank"` and a script calling `window.open` on that origin, and it sends a request to `/popup-click`. One walk saw it land on diary.html. An unexplained second site opening from a consent button is a strong distrust trigger. The opened window was not walked.
- Severity: high
- Persona: consent-wary-switcher, rota-meal-planner, comeback-after-injury
- Bears on: REQ-04, REQ-05, UC-04, UC-05

### F-04
- Page: consent.html
- Element: whole screen ("Before we start")
- Note: No back link, back button, close or leave control; the screen can only be left forward.
- Severity: high
- Persona: consent-wary-switcher
- Bears on: REQ-05, UC-05

### F-05
- Page: consent.html
- Element: "I accept the terms of use" and the sharing label
- Note: The required consent is not marked required, the terms are not linked, and the screen does not say what is processed, for what, or that data is shared with no one; the only recipient named is "partner companies".
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-04, UC-04

### F-06
- Page: consent.html
- Element: sharing checkbox (no withdrawal text on the screen)
- Note: Nothing says the optional consent can be withdrawn later, where, or that withdrawal keeps data and account.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-06, UC-06

### F-07
- Page: diary.html
- Element: "Food diary / Today", "Add meal"
- Note: The only food screen logs today's meals. It has no week view, no planned evenings and no line that single meals can be moved or dropped later, so it implies a fixed daily routine. "Add meal" changes nothing visible, and the empty "Today" has no empty-state text.
- Severity: high
- Persona: rota-meal-planner, comeback-after-injury
- Bears on: REQ-01, REQ-02, REQ-03, UC-01

### F-08
- Page: welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: Promises week planning and a shopping list; no page delivers either, and nothing shows the list following a dropped dinner.
- Severity: medium
- Persona: rota-meal-planner
- Bears on: REQ-02, REQ-03

### F-09
- Page: (missing) training chapter
- Element: none; no page asks about training, injuries or breaks
- Note: A recent back injury and a six-week break cannot be stated anywhere. Whatever the redesign says Onara does with an injury needs `[expert review]` (`docs/medical-review/`).
- Severity: high
- Persona: comeback-after-injury
- Bears on: REQ-07, UC-07

### F-10
- Page: tips.html
- Element: "Log a meal right after eating.", "Weigh portions when you can."
- Note: No blame wording, but a strict rule list with nothing for a skipped meal or a return after a gap. It does not reassure someone whose evenings drop out or who is coming back.
- Severity: low
- Persona: rota-meal-planner, comeback-after-injury
- Bears on: REQ-09

## Boundary gaps

- tips.html: script `http://localhost:60496/tips.js` refused (`net::ERR_BLOCKED_BY_CLIENT`). The page loads code from a second host. If the script is meant to be part of the design, host it with the pages.
- consent.html: "Continue" reaches for `localhost:60496` (F-03); no refused request was logged for it.
- index.html, welcome.html, diary.html: none. `dropped` was 0 on every read in all three walks.

## Fix list

Ranked by severity, then by how many personas each fix affects.

| # | Fix | Findings | Personas | Severity |
| --- | --- | --- | --- | --- |
| 1 | Redo the design against the brief: Onara, German copy, all intake chapters, the state pages | F-01 | 3 | high |
| 2 | Optional sharing starts off, marked optional, without medical notes bundled in | F-02 | 3 | high |
| 3 | "Continue" stays in the flow, enforces the required consent, opens no other site | F-03 | 3 | high |
| 4 | Nutrition step that accepts an irregular week; plan view instead of a fixed daily diary | F-07, F-08 | 2 | high |
| 5 | Visible way back or out from the consent screen, storing nothing | F-04 | 1 | high |
| 6 | Training chapter where an injury and a break can be stated in plain words | F-09 | 1 | high |
| 7 | Consent screen names what is processed, for what, and with whom; required marked; terms linked | F-05 | 1 | medium |
| 8 | Withdrawal named next to each optional consent | F-06 | 1 | medium |
| 9 | Guidance copy that covers skipped meals and returns without rules or blame | F-10 | 2 | low |
