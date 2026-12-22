# Persona walkthrough: Onara onboarding from OpenDesign, 2026-12-22

- Design: OpenDesign project "Onara Onboarding", first create run, walked at http://127.0.0.1:59033/pages/
- Coverage: both personas on their onboarding tasks (UC-01, UC-02, UC-04, UC-05). UC-03 and UC-06 lie outside the onboarding and were not walked.
- Method: one subagent per persona, each in its own browser with an empty profile that reaches only the host serving the pages.

## Result

None of the four tasks could be completed. The pages do not match the submission: five short English pages for a product called "MealMate" instead of the German Onara screens. The findings describe these pages. They say nothing about the onboarding in the Onara app today.

The personas rest on sources that call themselves synthetic, so their reactions are working assumptions.

## Findings

Merged across both personas, ranked by severity and by the number of personas affected.

### F-01
- Page: whole flow, seen at /pages/diary.html
- Element: missing profile setup (focus, about you, measurements, food, training, finish)
- Note: Continue on the consent screen leads straight to an empty food diary. The planner cannot set up a nutrition profile or say that evenings are unpredictable; the returner finds no question about a pause, an injury or the present condition.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-02, UC-04, UC-05, REQ-05, REQ-06, REQ-07

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: The box is ticked when the page opens, so continuing untouched leaves sharing on. The planner unticked it, went back to the welcome page and entered again: it was ticked again. Both expect sharing to stay off until they switch it on.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-01

### F-03
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Every use (three by the planner, two by the returner) opened a new window at http://localhost:59032/next, another host and port, while the tab went to the diary. It also happened with sharing switched off, and nothing announces it. The windows were not inspected.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-01

### F-04
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" and link "Continue"
- Note: Continue goes on with the terms unticked and shows no message. Neither persona can tell what they agreed to.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-02

### F-05
- Page: /pages/consent.html, /pages/diary.html
- Element: missing text on declining and withdrawing
- Note: Nothing says what declining means, where a consent can be withdrawn later, or whether entered data is kept.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-02

### F-06
- Page: /pages/consent.html
- Element: heading "Before we start" and its two checkboxes
- Note: Recipients are only "our partner companies". Processing for the user's own plan is not asked separately, and there is no link to the terms or to privacy information. The planner rated this medium, the returner high because it comes before mentioning an injury.
- Severity: high
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-01

### F-07
- Page: all five pages
- Element: headings "Fixture onboarding flow" and "Welcome to MealMate"
- Note: All text is English and names another product. None of the commissioned German screens is there.
- Severity: medium
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-02, UC-04, UC-05

### F-08
- Page: /pages/consent.html, /pages/diary.html
- Element: missing back control
- Note: Neither page has a visible way back; only the browser's Back works.
- Severity: medium
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: UC-01, UC-05, REQ-02

### F-09
- Page: /pages/diary.html
- Element: button "Add meal" and the empty box above it
- Note: The button has no visible effect, and the box carries no explanation. The flow ends here without a next step. The planner rated this medium, the returner low.
- Severity: medium
- Persona: disrupted-week-planner, returner-after-a-pause
- Bears on: none

### F-10
- Page: /pages/ (entry list)
- Element: link "Food diary"
- Note: Opens the diary without passing consent. The list may be only a preview index.
- Severity: low
- Persona: disrupted-week-planner
- Bears on: UC-01

## Boundary gaps

- /pages/tips.html: the script http://localhost:59032/tips.js was refused in both walks.
- /pages/, /pages/welcome.html, /pages/consent.html, /pages/diary.html: none on the walked tab. Traffic of the windows opened by "Continue" was not inspected (F-03).
- No failed-request list was cut off (`dropped` was 0).
