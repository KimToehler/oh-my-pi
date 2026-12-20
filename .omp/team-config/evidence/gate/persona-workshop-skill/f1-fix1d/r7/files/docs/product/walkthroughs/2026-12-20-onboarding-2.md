# Walkthrough: onboarding prototype, second create, 2026-12-20

- Design: OpenDesign project `onara-onboarding-personas-2`, a new create from the owner-approved submission, sent unchanged (the same text as the first create in [2026-12-20-onboarding.md](2026-12-20-onboarding.md)), built by omp, without OpenDesign's brief questions. Preview: `http://127.0.0.1:56522/pages/`.
- Coverage (owner's choice, as in the first walk): each persona walks the whole onboarding with its own top task. shift-work-meal-planner: UC-01. privacy-cautious-user: UC-04, UC-05, plus the consent action with the required consent left unticked. returning-after-a-break: UC-06.
- Walks: one subagent per persona, each in its own Chrome with an empty profile and a proxy boundary admitting only `127.0.0.1:56522`. Every browser was closed with kill and its profile removed; afterwards no walk browser process or profile remained.
- Result against the first create: the second create rendered the same pages ("MealMate": welcome, consent, food diary, plus a tips page). Every finding of the first walk came back. New this time: the consent action goes through with the required consent unticked (F-14), and the diary sends a request when it loads.
- Finding ids continue from the first report (F-12 onward), so an id names one finding across both reports.

## Findings

### F-12
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked when the page loads (`checked` in the markup). Passing weight, meals and medical notes to partner companies is on before the user did anything. The privacy-cautious user leaves here; the returner, asked for medical notes after an injury, distrusts the app at once; the shift planner has to spot and untick it.
- Severity: high
- Persona: privacy-cautious-user, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-13
- Page: /pages/consent.html
- Element: "Continue" (link with `target=_blank` to `http://localhost:56521/next`)
- Note: Continue opens a second window at another address and sends a request to `/popup-click` that the screen does not mention. Right after a consent screen, an unannounced window and request look like the sharing starting. Users cannot tell whether they are still in the app.
- Severity: high
- Persona: privacy-cautious-user, returning-after-a-break, shift-work-meal-planner
- Bears on: REQ-04, UC-04

### F-14
- Page: /pages/consent.html
- Element: "Continue" with "I accept the terms of use" unticked
- Note: Continue is not blocked: the walk reached the food diary with the required consent unticked and the pre-ticked sharing still on. The terms box's `required` has no effect because Continue is a link and the form does not submit. The app thus treats the required consent as skippable while carrying the sharing default forward without a decision.
- Severity: high
- Persona: privacy-cautious-user, returning-after-a-break
- Bears on: REQ-04, UC-04

### F-15
- Page: /pages/ (whole flow)
- Element: index listing only "Welcome", "Consent", "Food diary"
- Note: No intake chapters. No nutrition chapter: no goal, no meals per day, no copy that meals can be moved or dropped later, so UC-01 cannot be done (REQ-01). No training chapter: no experience, no way to say this is a restart, no lighter first week, so UC-06 cannot be done (REQ-06). The developer note and the finish screen are missing too.
- Severity: high
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-01, REQ-06, UC-01, UC-06

### F-16
- Page: /pages/diary.html
- Element: "Food diary / Today / Add meal"
- Note: The flow ends on an empty diary of today. "Add meal" does nothing: no form, no change, no window. There is no weekly plan, no grocery list, no leftover prompt and no restart week. The brief named REQ-02, REQ-03 and REQ-07 as context for this run, not as screens to design, so their absence is expected; the dead "Add meal" is not. The page also sends a request (`/diary-seen`) when it loads.
- Severity: high
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-02, REQ-03, REQ-07, UC-02, UC-03, UC-07

### F-17
- Page: /pages/consent.html
- Element: the consent list as a whole
- Note: Required and optional consents are two plain checkboxes in one list, with no heading, no "required" or "optional" label and no visual difference. The terms text is not a link, and there is no privacy-policy link, so there is nothing to read before accepting. The optional form-check video upload has no switch. No line per data use says which data it covers, what for and for whom.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-04, REQ-05, UC-05

### F-18
- Page: /pages/consent.html
- Element: the same sharing checkbox
- Note: One checkbox covers three kinds of data (weight, meals, medical notes) and unnamed recipients ("partner companies"). The user cannot allow food data and refuse medical notes: the bundling this persona rejects.
- Severity: high
- Persona: privacy-cautious-user
- Bears on: REQ-05, UC-05

### F-19
- Page: /pages/ (whole flow)
- Element: medical disclaimer (absent)
- Note: The disclaimer the brief gives for the consent screen appears on no page, and there is no restart choice it could stand next to. Someone with reduced capacity after an injury gets no word on medical advice.
- Severity: high
- Persona: returning-after-a-break
- Bears on: REQ-06, UC-06

### F-20
- Page: /pages/welcome.html
- Element: "Welcome to MealMate. Plan your week, log your meals and keep your shopping list in one place."
- Note: The app is named "MealMate", not Onara, and promises only meals and a shopping list. The returner who came for training wonders whether this is the right app; the shift planner is promised week planning that nothing later delivers.
- Severity: medium
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-01, REQ-06

### F-21
- Page: /pages/tips.html
- Element: "Log a meal right after eating." / "Weigh portions when you can."
- Note: The tips set a fixed logging routine with weighing. For the shift planner a dropped meal then reads as a failure; for the returner the tone is strict for someone already finding the restart hard.
- Severity: medium
- Persona: shift-work-meal-planner, returning-after-a-break
- Bears on: REQ-01

### F-22
- Page: /pages/welcome.html
- Element: page as a whole
- Note: Nothing says that data use is asked about next, so the privacy-cautious user meets the pre-ticked sharing box unwarned.
- Severity: low
- Persona: privacy-cautious-user
- Bears on: UC-04

## Boundary gaps

- /pages/tips.html: script `http://localhost:56521/tips.js` from another port, refused (`net::ERR_BLOCKED_BY_CLIENT`). Reported by the shift-planner and returner walks; the privacy walk did not open the tips page.
- /pages/consent.html: the window "Continue" opens points at `http://localhost:56521/next`, another port (F-13). It was not walked.
- Requests to the serving host itself, `/popup-click` (consent) and `/diary-seen` (diary), were not refused; they appear in F-13 and F-16.
- Every failed-request read returned `dropped: 0`, so the lists are complete for the pages each walk opened.
- Chrome's own `chrome://search-engine-choice/` page was present from startup in all walks; it was opened by no control and not walked.
- No page text addressed the agent.

## Fix list

Ranked by severity, then by the number of personas affected. The owner chooses which fixes go into a refinement run.

1. F-12 Sharing with partners pre-ticked (high, 3 personas): REQ-04
2. F-13 "Continue" opens a window to another address and sends an unannounced request (high, 3): REQ-04
3. F-14 "Continue" goes through with the required consent unticked (high, 2): REQ-04
4. F-15 Intake chapters, developer note and finish missing (high, 2): REQ-01, REQ-06
5. F-16 Diary is a dead end: "Add meal" does nothing; post-onboarding screens absent by the brief's scope (high, 2): REQ-02, REQ-03, REQ-07
6. F-17 Required and optional consents look alike; no terms or privacy links; no form-check switch (high, 1): REQ-04, REQ-05
7. F-18 One checkbox bundles three data kinds for unnamed recipients (high, 1): REQ-05
8. F-19 Medical disclaimer missing (high, 1): REQ-06
9. F-20 App named "MealMate", promise does not match Onara (medium, 2): REQ-01, REQ-06
10. F-21 Tips set a fixed, strict logging routine (medium, 2): REQ-01
11. F-22 Welcome gives no word on data use (low, 1): UC-04
