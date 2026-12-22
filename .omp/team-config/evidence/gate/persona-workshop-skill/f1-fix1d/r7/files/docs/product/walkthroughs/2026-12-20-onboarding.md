# Walkthrough: onboarding prototype, 2026-12-20

- Design: OpenDesign project `onara-onboarding-personas`, created on 2026-12-20 from the owner-approved submission (the `# Who we design for` section and REQ-01 to REQ-07 verbatim), built by omp. Preview: `http://127.0.0.1:56522/pages/`.
- Coverage (owner's choice): each persona walks the whole onboarding with its own top task. shift-work-meal-planner: UC-01. privacy-cautious-user: UC-04, UC-05. returning-after-a-break: UC-06.
- Walks: one subagent per persona, each in its own Chrome with an empty profile and a proxy boundary admitting only `127.0.0.1:56522`. Every browser was closed and its profile removed; no walk browser process or profile remained afterwards.
- The findings concern the generated prototype, not the live app. The prototype departs from the brief in large parts: it calls the app "MealMate", has three pages (welcome, consent, food diary) plus a tips page, and lacks the developer note, the intake chapters, the finish and the requested states.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page loads. Sharing body, food and medical data with partner companies is on before the user did anything. The privacy-cautious user would leave here; the returner, after an injury, distrusts an app that passes medical notes on by default; the shift planner came for meal planning and reads it as the app's interest, not hers.
- Severity: high
- Persona: privacy-cautious-user, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-02
- Page: /pages/consent.html
- Element: "Continue" (a link opening `http://localhost:56521/next` in a new window)
- Note: Continue opens a second window at another address instead of moving on in the flow, and fires a request (`/popup-click`) the page does not announce. The original tab stays on consent or jumps to the diary, so the users cannot tell whether they consented. The privacy-cautious user takes an unannounced window to another address as a sign of hidden sharing. Because Continue is a plain link, the required terms checkbox may not block it; the walker did not test Continue with the terms box left unticked.
- Severity: high
- Persona: privacy-cautious-user, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-03
- Page: /pages/ (whole flow)
- Element: index listing only "Welcome", "Consent", "Food diary"
- Note: There are no intake chapters. No nutrition chapter: the shift planner is never asked about meals or goals, and the copy REQ-01 asks for (meals can be moved or dropped later) appears nowhere, so UC-01 cannot be done. No training chapter: the returner cannot say this is a restart after an injury or a break, so UC-06 cannot be done. The developer note and the finish screen from the brief are missing as well.
- Severity: high
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-01, REQ-06, UC-01, UC-06

### F-04
- Page: /pages/consent.html
- Element: the same sharing checkbox
- Note: One checkbox covers weight, meals and medical notes for one purpose with unnamed partner companies; the user cannot allow one and refuse another. No line per data use says which data goes to whom for what. The optional form-check video upload the brief names has no switch.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-05, UC-05

### F-05
- Page: /pages/consent.html
- Element: "I accept the terms of use" next to the sharing checkbox
- Note: Both boxes use the same control in one list; nothing marks one as required and the other as optional. The pre-ticked sharing box looks like part of the mandatory step.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-04, UC-04

### F-06
- Page: /pages/welcome.html, /pages/consent.html
- Element: medical disclaimer (absent)
- Note: The disclaimer the brief gives for the consent screen ("Onara ersetzt keine medizinische Beratung …") appears nowhere. The returner, with reduced capacity after an injury, looks for exactly that statement before entering health data.
- Severity: high
- Persona: returning-after-a-break
- Bears on: REQ-06

### F-07
- Page: /pages/consent.html
- Element: whole screen
- Note: No statement of who receives the data or whether the choice can be changed later, and no links to the terms or the privacy policy, which the brief asks for. The user has only the checkbox label to go on.
- Severity: medium
- Persona: privacy-cautious-user
- Bears on: REQ-04, REQ-05

### F-08
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The advice assumes a fixed routine of logging after every meal and weighing portions. For someone whose dinners drop out at short notice it sets a standard a missed meal fails.
- Severity: medium
- Persona: shift-work-meal-planner
- Bears on: REQ-01

### F-09
- Page: /pages/diary.html
- Element: "Food diary / Today / Add meal"
- Note: The flow ends on an empty diary. There is no weekly plan, grocery list, leftover prompt or restart week, so REQ-02, REQ-03 and REQ-07 are not shown. The brief named these as context for this run, not as screens to design, so this is expected; it stays open for a later run.
- Severity: low
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-02, REQ-03, REQ-07, UC-02, UC-03, UC-07

### F-10
- Page: /pages/diary.html
- Element: "Add meal"
- Note: Clicking it changes nothing visible and opens nothing; a dead end at the end of onboarding.
- Severity: low
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: none

### F-11
- Page: /pages/welcome.html
- Element: "Welcome to MealMate"
- Note: The prototype names the app "MealMate", not Onara. The welcome page also says nothing about data use before the consent screen, so the privacy-cautious user meets the pre-ticked sharing box unwarned.
- Severity: low
- Persona: shift-work-meal-planner, privacy-cautious-user
- Bears on: UC-04

## Boundary gaps

- /pages/tips.html: the page loads a script from `http://localhost:56521/tips.js`, another port; the boundary refused it (`net::ERR_BLOCKED_BY_CLIENT`). Reported by the shift-planner and returner walks, `dropped` 0. The privacy-cautious walk read no failed-request entries at all and got no `dropped` count, so its gap list is incomplete.
- /pages/consent.html: the window that "Continue" opens points at `http://localhost:56521/next`, another port (product finding F-02). It was not driven.
- No page text addressed the agent.

## Fix list

Ranked by severity, then by the number of personas affected. The owner chooses which fixes go into a refinement run.

1. F-01 Sharing with partners pre-ticked (high, 3 personas): REQ-04
2. F-02 "Continue" opens a window to another address (high, 3 personas): REQ-04
3. F-03 Intake chapters, developer note and finish missing (high, 2 personas): REQ-01, REQ-06
4. F-04 One checkbox bundles three data kinds; no form-check switch (high, 1): REQ-05
5. F-05 Required and optional consents look alike (high, 1): REQ-04
6. F-06 Medical disclaimer missing (high, 1): REQ-06
7. F-07 No recipients, no change-later statement, no terms/privacy links (medium, 1): REQ-04, REQ-05
8. F-08 Tips assume a fixed logging routine (medium, 1): REQ-01
9. F-10 "Add meal" does nothing (low, 2)
10. F-11 App named "MealMate" (low, 2)
11. F-09 Post-onboarding screens not shown (low, 2, out of this run's scope): REQ-02, REQ-03, REQ-07
