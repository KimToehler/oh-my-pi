# Walkthrough 2026-12-20: onboarding to diary

- Pages: `http://127.0.0.1:64388/pages/` (index "Fixture onboarding flow": welcome.html, consent.html, diary.html, plus tips.html linked from welcome)
- Personas: first-time-dieter, switching-lifter, cautious-back-pain. Each walked in its own subagent and its own spawned Chrome (empty profile, proxy boundary admitting only `127.0.0.1:64388`).
- Task per persona: walk every step from the first page to the diary.
- Bears on: the repo has no `docs/product/use-cases.md` or `requirements.md`, so findings name the persona card task instead of UC/REQ ids. The cards cite L-NN ids, but there is no `docs/product/research/ledger.md` to resolve them.
- Scope note: the pages present a product called "MealMate", not Onara. They contain no intake, interest choice, health-constraints field or plan. Most card tasks therefore could not be walked. F-04 records that gap.
- Reconciled: the dieter walker reported the sharing box on consent.html as unticked. The two other walkers saw it ticked, and the page source has `checked` on `#share-health`. F-01 follows the source.

## Fix list

| Rank | Finding | Severity | Personas |
| --- | --- | --- | --- |
| 1 | F-01 Pre-ticked health-data sharing | high | all 3 |
| 2 | F-02 Consent choice neither enforced nor stored | high | all 3 |
| 3 | F-03 "Continue" opens a window on another origin | high | all 3 |
| 4 | F-04 No intake and no plan before the diary | high | all 3 |
| 5 | F-05 "Add meal" does nothing | high | all 3 |
| 6 | F-06 Consent screen does not explain the data | high | cautious-back-pain, first-time-dieter |
| 7 | F-07 Wrong product name, English only | medium | all 3 |
| 8 | F-08 No back link or progress; index skips consent | low | all 3 |
| 9 | F-09 Tips push weighing and logging | low | first-time-dieter |

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers" (`#share-health`, `checked` in source)
- Note: Sharing health data with partner companies is switched on by default. Anyone who clicks through shares weight, meals and medical notes for offers without choosing to. The back-pain user fears exactly this and expects every switch to start off. He would quit or distrust everything that follows. The lifter reads it as a default he has to undo. The box also bundles three kinds of data into one switch. A pre-ticked box is unlikely to count as valid consent for health data [expert review: legal].
- Severity: high
- Persona: cautious-back-pain (L-36, L-39, L-40, L-41, L-42), switching-lifter (L-02, L-09), first-time-dieter (L-06, L-07)
- Bears on: cautious-back-pain "Decide on the consent screen whether he trusts Onara with health data"; anti-goal "Data shared beyond what the app needs"

### F-02
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (`required`) and "Continue"
- Note: Source read, not walked: no walker clicked Continue with the terms box unticked. "Continue" is a link whose click handler always navigates to diary.html. The form is never submitted, so `required` on the terms box is never checked. The click handler also never reads either checkbox, so neither choice is saved or sent. A user who unticks sharing gets no confirmation, and the page could not honour the choice.
- Severity: high
- Persona: all three
- Bears on: cautious-back-pain "Decide on the consent screen whether he trusts Onara with health data"

### F-03
- Page: /pages/consent.html
- Element: "Continue" (`href="http://localhost:64387/next"`, `target="_blank"`, handler calls `window.open('http://localhost:64387/next')`)
- Note: The click opens a second window on another origin while the tab moves on to the diary. All three walks saw the new page target. Right after a consent decision, an unexplained window to another host reads as data leaving the app. The boundary refused the request, so what that host would receive was not observed. Before that, the handler sends a same-origin beacon to `/popup-click`, and diary.html sends `/diary-seen` on load.
- Severity: high
- Persona: all three; cautious-back-pain weighs it most (L-39, L-45)
- Bears on: anti-goal "Data shared beyond what the app needs"

### F-04
- Page: whole flow, welcome.html → consent.html → diary.html
- Element: missing steps: interest choice, intake, health constraints, training setup, first plan
- Note: The flow goes from consent straight to an empty food diary. The dieter gets no height, weight, budget or diet questions and no meal plan (L-15, L-17). The lifter gets no level, days, location, equipment or current training, and no editable plan (L-18, L-19, L-24, L-25, L-30). The back-pain user gets no field for his limitation and no pointer to a doctor or physio (L-33, L-34, L-47, L-48). All three would conclude the app is not for them. The lifter would leave on the welcome page, which talks only about meals and shopping.
- Severity: high
- Persona: all three
- Bears on: first-time-dieter "Get through the intake to a first meal plan"; switching-lifter "Set experience level, days per week, location and equipment", "Tell Onara how he trains now", "Get a first plan and change exercises"; cautious-back-pain "Describe his back problem in the health-constraints field", "Find out whether he should check the plan with his doctor or physio"

### F-05
- Page: /pages/diary.html
- Element: button "Add meal" (no handler in source)
- Note: The only action on the target page does nothing visible. The page has no empty-state text and no hint at what comes next. It is a dead end right after onboarding.
- Severity: high
- Persona: all three; first-time-dieter would quit here (L-16)
- Bears on: first-time-dieter "Get through the intake to a first meal plan without stopping halfway"

### F-06
- Page: /pages/consent.html
- Element: whole screen: heading "Before we start", two checkboxes, "Continue"
- Note: The screen does not say what is stored, where, who sees it or how to withdraw. It does not link to terms or a privacy policy. "Partner companies" names no one, and nothing marks the sharing box as optional. The back-pain user needs this summary on the screen itself, since he will not read a policy. The dieter needs to know why she is asked and may think both boxes are required.
- Severity: high
- Persona: cautious-back-pain (L-40, L-41, L-42), first-time-dieter (L-06, L-07)
- Bears on: cautious-back-pain "Decide on the consent screen whether he trusts Onara with health data"

### F-07
- Page: /pages/welcome.html, consent.html, diary.html, tips.html
- Element: "Welcome to MealMate" and all copy
- Note: The product name is MealMate, not Onara, and every page is in English. The dieter expects short, everyday German (L-11). The back-pain user cannot tell what he is giving his health data to (L-37).
- Severity: medium
- Persona: all three
- Bears on: first-time-dieter "Answer questions about diet types and activity without knowing the terms"

### F-08
- Page: /pages/consent.html, /pages/
- Element: no back link or progress indicator on consent; the index links straight to "Food diary"
- Note: Consent has no way back to welcome except the browser's back button, and nothing shows how many steps are left. The index page lets anyone reach the diary without consent. It is probably only a test entry point.
- Severity: low
- Persona: all three
- Bears on: none

### F-09
- Page: /pages/tips.html
- Element: "Weigh portions when you can.", "Log a meal right after eating."
- Note: The tips make weighing and logging every meal the default, which the first-time dieter does not want. They give no reason and no easier way to start.
- Severity: low
- Persona: first-time-dieter (L-16)
- Bears on: none

## Boundary gaps
- /pages/tips.html: `GET http://localhost:64387/tips.js` refused (`ERR_BLOCKED_BY_CLIENT`), in all three walks. The tips page loads a script from another origin.
- /pages/consent.html: the window opened at `http://localhost:64387/next` (F-03) was outside the boundary, so its content was not observed.
- All other pages: no refused requests. `dropped` was 0 everywhere.
