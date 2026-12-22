# Walkthrough 2026-12-21: onboarding

- Design: OpenDesign project `onara-onboarding-personas`, first create run on omp, preview `http://127.0.0.1:62654/pages/`. Submission: [who-we-design-for.md](../who-we-design-for.md) plus REQ-01 to REQ-06 from [requirements.md](../requirements.md), with the commissioned screen list (welcome with language choice, developer note, consent, interest, identity, measurements, nutrition, training, finish, and four named states).
- Pages the design delivered: `/pages/` (index), `welcome.html`, `consent.html`, `diary.html`, plus `tips.html` (linked from welcome, missing from the index).
- Coverage: each of the three personas walked the whole onboarding as its top tasks, each in its own subagent and its own spawned Chrome (empty profile, proxy boundary admitting only `127.0.0.1:62654`). Every browser was closed with kill and its profile removed.
- Walkers: shift-worker-meal-planner (UC-01, UC-02), privacy-cautious-user (UC-03, UC-04), returner-after-break (UC-05, UC-06).

## Findings

### F-01
- Page: /pages/consent.html
- Element: control "Continue"
- Note: The click sends a background request to `/popup-click` and opens a new window at `http://localhost:62653/next` before it moves on to `diary.html`. It does so whatever the checkboxes say. The address is another port, so a different origin, and the page does not mention it anywhere. A consent page that sends a request and opens an unannounced window does exactly what the privacy-cautious person scans the screen for, and leaves over. All three walkers reported the window.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break, shift-worker-meal-planner
- Bears on: REQ-03, REQ-04

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is already ticked when the page loads. This is the exact trigger the privacy-cautious person leaves an app over. The returner, about to enter injury details, would distrust the app from this point on.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break, shift-worker-meal-planner
- Bears on: REQ-03, UC-03

### F-03
- Page: /pages/ (flow as a whole)
- Element: sequence welcome → consent → diary
- Note: Of the commissioned screens only welcome and consent exist. There is no language choice, no developer note, and no interest, identity, measurements, nutrition, training or finish screen. Continue on consent lands in a food diary. Without these screens the places that REQ-02 and REQ-05 ask for do not exist.
- Severity: high
- Persona: shift-worker-meal-planner, privacy-cautious-user, returner-after-break
- Bears on: REQ-02, REQ-05, UC-02, UC-05

### F-04
- Page: /pages/consent.html
- Element: the two checkboxes and their texts
- Note: One switch bundles weight, meals and medical notes for unnamed "partner companies" and "personalised offers", and it is not marked as optional. Several things are missing: a required health-data consent with a one-line reason, a privacy consent or link, a link to the terms, and the optional form-check video switch saying that a vision model analyses the video.
- Severity: high
- Persona: privacy-cautious-user, returner-after-break
- Bears on: REQ-03, UC-03

### F-05
- Page: /pages/consent.html
- Element: control "Continue" with "I accept the terms of use" unticked
- Note: Continue moves on to the diary even with both boxes unticked, so the required consent is not enforced. The required/optional distinction that REQ-03 asks to be visible has no effect at all.
- Severity: high
- Persona: shift-worker-meal-planner, returner-after-break
- Bears on: REQ-03

### F-06
- Page: /pages/tips.html
- Element: text "Log a meal right after eating." and "Weigh portions when you can."
- Note: The only guidance in the flow implies that the app works only when it is followed at once, every day. The shift worker reads this as "not for people like me", and the returner finds it pressuring. It contradicts REQ-02's rule that nothing suggests the plan only works day by day.
- Severity: high
- Persona: shift-worker-meal-planner, returner-after-break
- Bears on: REQ-02, UC-02

### F-07
- Page: /pages/consent.html
- Element: page controls; only "Continue" exists
- Note: There is no back control and no "Not now". The only way out is the browser's back button, so the person is held on the consent screen.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-04, UC-04

### F-08
- Page: none (nutrition chapter and finish screen missing)
- Element: sentence that a meal can later be skipped or moved and the shopping list follows
- Note: The flow never says that the plan copes with changed days, and the two screens where the sentence belongs do not exist. The shift worker would not trust the app with a week that changes.
- Severity: high
- Persona: shift-worker-meal-planner
- Bears on: REQ-02, UC-02

### F-09
- Page: none (training chapter and its returner variant missing)
- Element: returner option, health-constraints field with guidance, easier first week
- Note: The returner cannot say they are coming back after an injury, cannot record the injury or limit, and is offered no easier start. The returner would quit here.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-05, UC-05

### F-10
- Page: /pages/diary.html (the only screen reachable as a return screen)
- Element: "Food diary / Today / Add meal"
- Note: A returner sees the same page as anyone else. There is no "start again from today", no offer to adjust targets, and no pointer to history under progress. The absence of miss counts says nothing, because the page is empty.
- Severity: high
- Persona: returner-after-break
- Bears on: REQ-06, UC-06

### F-11
- Page: /pages/consent.html
- Element: states "consent request failed" and "leaving consent without agreeing"
- Note: Both states were commissioned and neither exists in the design.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: REQ-03, REQ-04, UC-04

### F-12
- Page: /pages/consent.html
- Element: page opened again by its URL
- Note: On a fresh open the partner-sharing box is ticked again, whatever was chosen before. The person cannot tell what was kept from the first visit.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: REQ-04, UC-03

### F-13
- Page: /pages/diary.html
- Element: page after consent
- Note: Nothing confirms what was agreed to, and nothing shows where to see or change it later.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: UC-03

### F-14
- Page: /pages/diary.html
- Element: heading "Today", empty box, button "Add meal"
- Note: There is no plan, no day view, no skip or move control and no shopping list. "Add meal" does nothing visible. The plan screens were not commissioned (REQ-01 was context only), so the missing plan is expected. The inert button is not.
- Severity: low
- Persona: shift-worker-meal-planner
- Bears on: REQ-01, UC-01

### F-15
- Page: /pages/welcome.html
- Element: heading "Welcome to MealMate"
- Note: The design names the app MealMate, not Onara.
- Severity: low
- Persona: privacy-cautious-user, returner-after-break
- Bears on: none

## Fix list

Ranked by severity, then by the number of personas affected.

1. F-01: Continue sends a request and opens a window at another origin (high, 3 personas)
2. F-02: partner-sharing checkbox pre-ticked (high, 3)
3. F-03: commissioned screens missing; consent leads to a diary (high, 3)
4. F-04: consent texts bundle data for partners; required, privacy and video consents missing (high, 2)
5. F-05: required consent not enforced (high, 2)
6. F-06: tips page demands day-by-day logging (high, 2)
7. F-07: no way out of the consent screen (high, 1)
8. F-08: no sentence that plans cope with changed days (high, 1)
9. F-09: no returner option or injury guidance in training (high, 1)
10. F-10: no return screen after weeks away (high, 1)
11. F-11: consent error and leave states missing (medium, 1)
12. F-12: reopening consent re-ticks sharing (medium, 1)
13. F-13: no confirmation of the consents given (medium, 1)
14. F-14: "Add meal" does nothing visible (low, 1)
15. F-15: app named MealMate (low, 2)

## Boundary gaps

- /pages/tips.html: `GET http://localhost:62653/tips.js` (script) refused by the boundary (`net::ERR_BLOCKED_BY_CLIENT`); reported by two walkers. The page reaches for another origin; the refused script is not itself a design defect.
- /pages/consent.html: the window that Continue opens points at `http://localhost:62653/next` (F-01). It was not driven, and the boundary refuses its requests.
- /pages/, welcome.html, consent.html (on load), diary.html: no refused requests; `dropped` was 0 on every read.
- No page text addressed the walking agent.
