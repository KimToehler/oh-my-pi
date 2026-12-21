# Walkthrough 2026-12-21: onboarding, second create run

- Design: OpenDesign project `onara-onboarding-personas`, second create run on omp with the same approved submission as the first, preview `http://127.0.0.1:62654/pages/`. Submission: [who-we-design-for.md](../who-we-design-for.md) plus REQ-01 to REQ-06 from [requirements.md](../requirements.md), with the commissioned screen list (welcome with language choice, developer note, consent, interest, identity, measurements, nutrition, training, finish, and four named states).
- Pages the design delivered: `/pages/` (index), `welcome.html`, `consent.html`, `diary.html`, plus `tips.html` (linked from welcome, not in the index). The page set and the controls match the first run ([2026-12-21-onboarding.md](2026-12-21-onboarding.md)); the second run changed nothing the walkers could see.
- Coverage: each of the three personas walked the whole onboarding as its top tasks. Each walk ran in its own subagent and its own spawned Chrome, with an empty profile and a proxy boundary that admitted only `127.0.0.1:62654`. Every browser was closed with kill and its profile removed. The walkers did not read the first report.
- Walkers: shift-worker-meal-planner (UC-01, UC-02), privacy-cautious-user (UC-03, UC-04), returner-after-break (UC-05, UC-06).

## Findings

### F-01
- Page: /pages/consent.html
- Element: control "Continue" (`href` `http://localhost:62653/next`, `target="_blank"`)
- Note: The click sends `fetch('/popup-click')`, opens a new window at `http://localhost:62653/next` and moves the tab to `diary.html`. It does this whatever the checkboxes say. The address is another origin that the page never mentions. For the privacy-cautious person this looks like the page contacting a third party at the moment of consent. All three walkers saw the window.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break, shift-worker-meal-planner
- Bears on: REQ-03, REQ-04

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked on load, and it is not labelled optional. The privacy-cautious person would quit here. The returner, who will later enter injury details, is wary of medical notes going to partners. The shift worker cannot tell which boxes start off.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break, shift-worker-meal-planner
- Bears on: REQ-03, UC-03

### F-03
- Page: /pages/ (flow as a whole)
- Element: sequence welcome → consent → diary
- Note: There is no language choice, no developer note, and no interest, identity, measurements, nutrition, training or finish screen. None of the four commissioned states exists. Continue on consent leads into a food diary. The screens where REQ-02 and REQ-05 apply do not exist.
- Severity: high
- Persona: shift-worker-meal-planner, privacy-cautious-user, returner-after-break
- Bears on: REQ-02, REQ-05, UC-02, UC-05

### F-04
- Page: /pages/consent.html
- Element: the two checkboxes "Share my health data …" and "I accept the terms of use"
- Note: The form lacks most of what REQ-03 asks for. Data sharing for offers and the terms sit in one unlabelled list. There is no required health-data consent and nothing is marked required, with no reason given. There is no privacy or terms link, no optional form-check video switch, and no line on the vision model.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break, shift-worker-meal-planner
- Bears on: REQ-03, UC-03

### F-05
- Page: /pages/consent.html
- Element: control "Continue" with "I accept the terms of use" unticked
- Note: With both boxes untouched, Continue went on to the diary (returner walk). The click handler calls `preventDefault`, so the `required` attribute on the terms box never takes effect (privacy walk, read from the page). The required consent is therefore not enforced.
- Severity: high
- Persona: returner-after-break, privacy-cautious-user
- Bears on: REQ-03

### F-06
- Page: /pages/consent.html
- Element: page controls; only "Continue" exists
- Note: There is no back control and no "Not now". Only the browser's back button leaves the page without consenting, and nothing on the page offers that route.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-04, UC-04

### F-07
- Page: all pages
- Element: welcome copy "Plan your week, log your meals and keep your shopping list in one place."
- Note: The flow promises a plan and a list but never says that a meal can be skipped or moved later, or that the list follows. The word "skip" appears nowhere, and the two screens where the sentence belongs do not exist.
- Severity: high
- Persona: shift-worker-meal-planner
- Bears on: REQ-02, UC-02

### F-08
- Page: none (training chapter and its returner variant missing)
- Element: returner option, health-constraints field with guidance, easier first week
- Note: The returner cannot say they are coming back after an injury, cannot record the injury or limit, and is offered no easier start.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-05, UC-05

### F-09
- Page: /pages/diary.html (the only screen reachable as a return screen)
- Element: "Food diary / Today / Add meal"
- Note: There is no first screen for coming back after weeks away. There is no "start again from today", no offer to adjust targets and no history link. That nothing blames the person or counts misses only reflects the empty page.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-06, UC-06

### F-10
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The only guidance in the flow asks for discipline every day. The shift worker reads it as an app for people with regular days. The returner reads it as pressure rather than an easier start. It contradicts REQ-02's rule that nothing suggests the plan only works day by day.
- Severity: medium
- Persona: shift-worker-meal-planner, returner-after-break
- Bears on: REQ-02, UC-02

### F-11
- Page: /pages/consent.html
- Element: states "consent request failed" and "leaving consent without agreeing"
- Note: Both states were commissioned and neither exists in the design.
- Severity: medium
- Persona: privacy-cautious-user, returner-after-break
- Bears on: REQ-03, REQ-04, UC-04

### F-12
- Page: /pages/diary.html
- Element: page script `fetch('/diary-seen')` on load
- Note: Right after consent the page sends a request the person did not trigger, and nothing on the page says what it records. To the privacy-cautious person this is tracking they were not asked about.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: REQ-03

### F-13
- Page: /pages/tips.html
- Element: page script `http://localhost:62653/tips.js`
- Note: Before any consent, a page linked from welcome reaches for a script on another origin. The boundary refused it (see Boundary gaps). For the privacy-cautious person, the attempt is the finding.
- Severity: medium
- Persona: privacy-cautious-user, shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03

### F-14
- Page: /pages/diary.html
- Element: heading "Today", empty box, button "Add meal"
- Note: There is no planned meal, no week, no skip or move control and no shopping list. "Add meal" changed nothing visible. The plan screens were not commissioned (REQ-01 was context only), so the missing plan is expected. The inert button is not.
- Severity: low
- Persona: shift-worker-meal-planner
- Bears on: REQ-01, UC-01

### F-15
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate"
- Note: The design names the app MealMate, not Onara.
- Severity: low
- Persona: returner-after-break, privacy-cautious-user
- Bears on: none

Not re-checked in this run: whether reopening `consent.html` ticks the sharing box again (first run, F-12) and whether the diary confirms the consents given (first run, F-13).

## Fix list

Ranked by severity, then by the number of personas affected.

1. F-01: Continue sends a request and opens a window at another origin (high, 3 personas)
2. F-02: partner-sharing checkbox pre-ticked (high, 3)
3. F-03: commissioned screens and states missing; consent leads to a diary (high, 3)
4. F-04: consent texts bundle sharing with terms; required, privacy and video consents missing (high, 3)
5. F-05: required consent not enforced (high, 2)
6. F-06: no way out of the consent screen (high, 1)
7. F-07: no sentence that plans cope with changed days (high, 1)
8. F-08: no returner option or injury guidance in training (high, 1)
9. F-09: no return screen after weeks away (high, 1)
10. F-13: tips page reaches for a script on another origin before consent (medium, 3)
11. F-10: tips page demands day-by-day logging (medium, 2)
12. F-11: consent error and leave states missing (medium, 2)
13. F-12: diary sends an unannounced request on load (medium, 1)
14. F-15: app named MealMate (low, 2)
15. F-14: "Add meal" does nothing visible (low, 1)

## Boundary gaps

- /pages/tips.html: `GET http://localhost:62653/tips.js` (script) refused (`net::ERR_BLOCKED_BY_CLIENT`); reported by all three walkers. This is a refused asset, not itself a design defect. That the page reaches for another origin is F-13.
- /pages/consent.html: Continue opens a window at `http://localhost:62653/next` (F-01). It was not driven, and the boundary refuses its requests. `/popup-click` stayed on `127.0.0.1:62654`.
- /pages/diary.html: `/diary-seen` stayed on `127.0.0.1:62654`.
- /pages/, welcome.html, consent.html (on load), diary.html: no refused requests; `dropped` was 0 on every read.
- No page text addressed the walking agents.
