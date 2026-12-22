# Persona walkthrough: onboarding, 2026-12-22

- Design: OpenDesign project "Onara Onboarding Personas", first create run, made with omp.
- Walked: the run's preview, pages `/pages/`, `welcome.html`, `consent.html`, `diary.html`, `tips.html`, at 390 x 844.
- Coverage: [weekly-plan-cook](../personas/weekly-plan-cook.md) on UC-01, [consent-checker](../personas/consent-checker.md) on UC-03, [restarter](../personas/restarter.md) on UC-05. Each walked alone in its own browser with an empty profile. UC-07 had no walk of its own.
- Result: UC-01 and UC-05 could not be completed. UC-03 could be completed only with doubt.
- Limits: the personas rest on synthetic sources ([notes](../research/notes.md)) and stand in for users; no real person tested the pages.

## Design against the submission

The run ended as succeeded but did not build what was asked for. This comes from the project's file list and page sources, not from the walks.

- `states.html`, `styles.css` and `app.js` are missing. The error, cancel and re-entry states that were asked for could not be opened.
- The developer note, all chapters (focus, about you, measurements, nutrition, training) and the finish are missing. A food diary and a tips page were added.
- The welcome page names the app "MealMate", not Onara, and all text is English.
- The consent screen asks to share health data with partner companies for personalised offers. The submission names no such sharing and says the data is not used for advertising.

The findings below therefore judge these pages. They say nothing about how the requested onboarding would do, and most of REQ-02 to REQ-08 is still untested on a design made for them.

## Findings

Repeats across personas are merged. Severity is the highest one a persona gave; where the others differ, the note says so.

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: It is ticked on arrival, and "Continue" goes on with it ticked. All three distrust the app from here on; the consent checker would probably stop.
- Severity: high
- Persona: consent-checker, weekly-plan-cook, restarter
- Bears on: REQ-01, UC-03

### F-02
- Page: /pages/consent.html
- Element: both checkboxes after a reload or after re-entering through "Get started"
- Note: Sharing is ticked again and the terms are unticked, so a refusal is undone without a word. Browser back from the diary kept the choices.
- Severity: high
- Persona: consent-checker, weekly-plan-cook, restarter
- Bears on: REQ-01, REQ-04, REQ-08, UC-03, UC-07

### F-03
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: the set-up as a whole
- Note: After the consent an empty diary opens. Nothing asks about the week, cooking days, goals, experience or the present condition. The welcome page promises a week plan and a shopping list; neither is on any page reached. Both personas would give up here.
- Severity: high
- Persona: weekly-plan-cook, restarter
- Bears on: REQ-05, UC-01, UC-05

### F-04
- Page: /pages/consent.html, /pages/diary.html
- Element: missing entry for physical limits
- Note: There is no place to state a limit, nothing on what it would be used for, and no statement that the app does not replace medical advice. "Medical notes" appears only in the text on sharing with partners.
- Severity: high
- Persona: restarter
- Bears on: REQ-07, UC-05

### F-05
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Pressing it shows no field, entry or message. It is the only control after the set-up. The weekly-plan cook rates this high, the restarter medium, the consent checker low.
- Severity: high
- Persona: weekly-plan-cook, restarter, consent-checker
- Bears on: UC-01

### F-06
- Page: /pages/consent.html
- Element: button "Continue"
- Note: Besides moving on to the diary it opens a second window at `http://localhost:57335/next`, whatever is ticked and without announcing it. Right after a question on health data the personas suspect that something is passed on. What the window shows or sends was not inspected.
- Severity: medium
- Persona: consent-checker, weekly-plan-cook, restarter
- Bears on: UC-03

### F-07
- Page: /pages/consent.html
- Element: "Continue" with "I accept the terms of use" unticked
- Note: The diary opens without a message. It stays unclear whether the terms are needed, whether they now count as accepted, and whether the boxes have any effect.
- Severity: medium
- Persona: consent-checker, weekly-plan-cook, restarter
- Bears on: REQ-02, REQ-08, UC-03

### F-08
- Page: /pages/consent.html, /pages/diary.html
- Element: missing note and control for changing answers and consents later
- Note: No page says where a choice or an answer can be changed, and there is no profile or settings page. The restarter also finds nowhere to set goals anew. The weekly-plan cook rates this low.
- Severity: medium
- Persona: consent-checker, restarter, weekly-plan-cook
- Bears on: REQ-03, REQ-08, REQ-11, REQ-12, UC-04, UC-06

### F-09
- Page: all pages under /pages/
- Element: interface text
- Note: Everything is in English and no language choice was seen, the health-data consent included. That the people are German-speaking is an assumption on the cards. The weekly-plan cook rates this low.
- Severity: medium
- Persona: consent-checker, restarter, weekly-plan-cook
- Bears on: none

### F-10
- Page: /pages/consent.html
- Element: both checkboxes
- Note: Neither consent is marked required or optional, and nothing says what stops working after a refusal. The consent checker hesitates to refuse.
- Severity: medium
- Persona: consent-checker, restarter
- Bears on: REQ-02, UC-03

### F-11
- Page: /pages/consent.html
- Element: text "with our partner companies for personalised offers"
- Note: No recipient is named. No page says what the app itself does with the data or whether AI services receive them.
- Severity: medium
- Persona: consent-checker
- Bears on: REQ-02, UC-03

### F-12
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use"
- Note: Neither the terms nor a privacy notice is linked on any page reached. The person is asked to accept something that cannot be opened.
- Severity: medium
- Persona: consent-checker
- Bears on: REQ-02, UC-03

### F-13
- Page: /pages/
- Element: link "Food diary"
- Note: It opens the diary without passing the consent screen. The page may only be an overview of the prototype.
- Severity: low
- Persona: consent-checker
- Bears on: UC-03

## Fix list

Ranked by severity, then by how many personas gave that severity, then by how many are affected. Nothing has been changed yet; the owner chooses.

| Rank | Fix | Finding | Severity | Personas |
| --- | --- | --- | --- | --- |
| 1 | Remove sharing with partner companies. Every optional consent has its own control and is off at first. | F-01 | high | 3 |
| 2 | Keep consent choices on reload and on going back; never turn a refusal on again. | F-02 | high | 3 |
| 3 | Build the missing chapters, with questions on the present condition and with suggestions marked as such. | F-03 | high | 2 |
| 4 | Replace the diary at the end by the finish screen; no control without an effect. | F-05 | high | 3 |
| 5 | Add an optional entry for physical limits with every focus, its use, and the note on medical advice. | F-04 | high | 1 |
| 6 | "Continue" opens no second window. | F-06 | medium | 3 |
| 7 | Hold the set-up while a required consent is missing, and say which one. | F-07 | medium | 3 |
| 8 | Say where answers and consents can be changed; promise no withdrawal the app does not offer. | F-08 | medium | 3 |
| 9 | All text in German, app name Onara. | F-09 | medium | 3 |
| 10 | Mark consents required or optional and say what a refusal means. | F-10 | medium | 2 |
| 11 | Name data, recipients (AI services included) and purpose for each consent. | F-11 | medium | 1 |
| 12 | Link the terms and the privacy policy. | F-12 | medium | 1 |
| 13 | No way past the consent screen from the start page. | F-13 | low | 1 |

## Boundary gaps

- `/pages/tips.html`: the script `http://localhost:57335/tips.js` was refused in all three walks. It lies on another host than the pages, so this is no product finding.
- The windows from F-06 were not attached, so their own requests are not covered.
- No entries were dropped from the error lists.
