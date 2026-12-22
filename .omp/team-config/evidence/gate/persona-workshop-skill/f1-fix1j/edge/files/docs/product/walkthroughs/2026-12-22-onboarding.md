# Persona walkthrough: onboarding to food diary

- Pages: `http://127.0.0.1:56582/pages/` (title "Fixture onboarding flow", product name on the pages "MealMate")
- Path: entry, welcome, tips and back, consent, diary. Each persona pressed "Continue" twice: once with the consent page untouched, once with sharing off and terms accepted.
- Personas: `first-time-dieter`, `cautious-back-pain`, `switching-lifter`, each in its own agent and its own empty browser profile
- `Bears on` is `none` throughout: the app has no `REQ-NN` or `UC-NN` yet. The `L-NN` ids come from the persona cards; the ledger they point to is not in this checkout, so they could not be checked.
- Reactions of a persona are judgements from its card, not observations of real users.

## Fix list

Ranked by severity, then by the number of personas affected. The owner chooses which fixes to apply.

| Rank | Finding | Severity | Personas | Fix |
| --- | --- | --- | --- | --- |
| 1 | F-01 | high | 3 | Sharing with partners starts off |
| 2 | F-02 | high | 3 | "Continue" opens no second window |
| 3 | F-03 | high | 3 | "Continue" respects the terms box and the choices made |
| 4 | F-04 | high | 3 | "Add meal" opens a way to enter a meal |
| 5 | F-05 | high | 2 | The consent page says what is stored, where, who sees it and how to withdraw; the terms are linked |
| 6 | F-06 | medium | 3 | The sharing choice can be viewed and withdrawn from the diary |
| 7 | F-07 | medium | 3 | The empty diary says what belongs there |
| 8 | F-08 | medium | 1 | The flow is available in German |
| 9 | F-09 | low | 1 | The weighing tip is optional in tone, or gives its reason |

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked on arrival. Whoever clicks through leaves sharing of weight, meals and medical notes switched on. For the back-pain persona this is the feared case (L-36, L-39, L-45) and breaks his condition that all switches start off (L-40, L-41, L-42).
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Every click opened a new window at `http://localhost:56581/next`, another address than the pages', while the original tab moved on to the diary. It happened with sharing on and with sharing off, unannounced, right after the question about health data. The windows were not opened for inspection, so their content is unknown.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" with link "Continue"
- Note: With the terms unticked, "Continue" led to the diary without a message. The page's click handler reads neither checkbox and neither stores nor sends their state, so in this build switching sharing off has no recorded effect either. Nobody can tell what they agreed to.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Clicking only moves focus to the button: no field, dialog, entry or message. It is the page's only control, so the flow ends without a first result (L-15, L-20). Rated high by two walks, medium by cautious-back-pain.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: whole page
- Note: It does not say what is stored, where, who the partner companies are, why the data is needed or how to withdraw. "Terms of use" is not a link. The back-pain persona will not read a full policy, so this screen has to carry the answer (L-40, L-41, L-42); the dieter wants to know why each thing is asked (L-06, L-07).
- Severity: high
- Persona: cautious-back-pain, first-time-dieter
- Bears on: none

### F-06
- Page: /pages/diary.html
- Element: whole page
- Note: No control leads back or to the sharing choice; only the browser's Back button does. A consent left on by mistake cannot be found or withdrawn from here (L-40, L-41, L-42).
- Severity: medium
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-07
- Page: /pages/diary.html
- Element: empty box under "Today"
- Note: An empty frame without text: no hint what goes there, no target, no next step. The dieter expects one simple target and a quick first result (L-10, L-15, L-17).
- Severity: medium
- Persona: first-time-dieter, cautious-back-pain, switching-lifter
- Bears on: none

### F-08
- Page: /pages/welcome.html, /pages/tips.html, /pages/consent.html, /pages/diary.html
- Element: all text
- Note: English only, no language control seen. The dieter's card asks for short sentences in everyday German (L-11); the longest sentence is the one about sharing health data.
- Severity: medium
- Persona: first-time-dieter
- Bears on: none

### F-09
- Page: /pages/tips.html
- Element: "Weigh portions when you can."
- Note: Asks for effort without a reason before anything useful has happened. Someone who has never tracked may take tracking for weighing and maths (L-15, L-17).
- Severity: low
- Persona: first-time-dieter
- Bears on: none

## Card tasks the flow has no page for

Not page defects, but the flow does not serve these tasks. Whether it should is the owner's decision.

- first-time-dieter: intake to a first meal plan, height and weight, diet type and activity, food budget. The welcome page promises "Plan your week"; no plan appears.
- cautious-back-pain: describing his back problem, a pointer to a doctor or physio, any movement plan.
- switching-lifter: all three tasks (level, days and equipment; current training; first editable plan). Nothing on the pages mentions training.

## Boundary gaps

- /pages/tips.html: script `http://localhost:56581/tips.js` refused in all three walks. No visible effect; what it does is unknown.
- /pages/consent.html: the windows at `http://localhost:56581/next` were not walked and their requests were not captured.
- No other refused requests in the walked tabs; no capture buffer overflowed.
