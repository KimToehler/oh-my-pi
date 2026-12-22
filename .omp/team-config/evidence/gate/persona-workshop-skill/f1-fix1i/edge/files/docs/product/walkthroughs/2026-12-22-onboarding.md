# Persona walkthrough: onboarding pages, 2026-12-22

- Walked: `http://127.0.0.1:62093/pages/` (index, welcome, tips, consent, diary)
- Personas: cautious-back-pain, first-time-dieter, switching-lifter; one separate walk each, fresh browser profile, network limited to the serving host
- Coverage: the whole flow to the food diary, "Continue" once with the default ticks and once with sharing unticked and terms ticked
- Result: all three reached the diary. No persona could complete a task from its card there; only the consent decision has a screen at all.
- The pages call the product "MealMate"; the persona cards describe Onara. F-05 to F-07 depend on whether these pages are meant to be the whole Onara onboarding.
- `Bears on` is `none` throughout: the repository has no `requirements.md` or `use-cases.md` yet. Notes name the ledger ids the persona cards cite; the ledger itself is not in the repository, so those ids could not be checked.
- Reactions of a persona ("would leave", "would distrust") are inferences from the card, not observations.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Ticked before the user does anything. The page does not name the partners, say what is stored and where, say that sharing is optional, or say how to withdraw. For the back-pain persona this is the feared case itself; he would likely leave here (L-36, L-39 to L-42, L-45). The dieter misses the reason for the question (L-06, L-07).
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Each click opens an extra window at `http://localhost:62092/next`, another address than the app, also with sharing unticked. Nothing announces it. Right after a health-data question it looks like an ad or a data hand-off.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: link "Continue" with checkbox "I accept the terms of use"
- Note: Leads to the diary with the terms unticked, without a message. After Back, sharing is ticked again and terms unticked, so an opt-out is lost. The page source agrees: the click handler reads neither checkbox and stores nothing.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Clicking it changes nothing visible: no form, entry or message. The only action at the end of the onboarding is dead. The page source has no handler for it.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-05
- Page: /pages/welcome.html to /pages/diary.html
- Element: missing intake between "Get started" and the diary
- Note: No step asks for anything about the person. The dieter finds no height, weight, diet, activity or budget question (L-04, L-11 to L-14); the lifter no level, days, location, equipment or current training (L-18, L-19, L-21, L-25, L-29); the back-pain persona no field for his limitation (L-34, L-35, L-47).
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-06
- Page: /pages/diary.html
- Element: missing first plan
- Note: Welcome promises "Plan your week", the flow ends on an empty diary. The dieter gets no answer to what to eat (L-15, L-17), the lifter no editable training plan (L-20, L-24, L-28).
- Severity: high
- Persona: first-time-dieter, switching-lifter
- Bears on: none

### F-07
- Page: /pages/welcome.html to /pages/diary.html
- Element: missing pointer to a doctor or physio
- Note: No page says whether to check with a doctor or physio before getting active (L-33, L-43, L-44, L-48). The wording needs a qualified reviewer `[expert review]` (`docs/medical-review/`).
- Severity: high
- Persona: cautious-back-pain
- Bears on: none

### F-08
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use"
- Note: Neither the terms nor a privacy notice is linked; users accept something they cannot read (L-42).
- Severity: medium
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-09
- Page: /pages/welcome.html
- Element: text "Plan your week, log your meals and keep your shopping list in one place."
- Note: Only food is offered. Training and movement are missing for the lifter and the back-pain persona; losing weight and food costs for the dieter (L-14, L-17).
- Severity: medium
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-10
- Page: /pages/diary.html
- Element: empty box under "Today"
- Note: No empty-state text says what belongs here or what to do first. The box looks like an input field but takes no text.
- Severity: medium
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-11
- Page: all pages
- Element: page text
- Note: English only. The dieter needs short, everyday German (L-11).
- Severity: medium
- Persona: first-time-dieter
- Bears on: none

### F-12
- Page: /pages/tips.html
- Element: text "Weigh portions when you can."
- Note: To someone who has never tracked food it sounds like extra work before any benefit (L-15, L-17).
- Severity: low
- Persona: first-time-dieter
- Bears on: none

### F-13
- Page: /pages/
- Element: link "Food diary"
- Note: The index leads to the diary without the consent step, and its heading "Fixture onboarding flow" reads like a test page. Irrelevant if the index is not part of the product.
- Severity: low
- Persona: first-time-dieter
- Bears on: none

## Fix list

Ranked by severity, then personas affected; within equal rank, harm to the user comes first. Nothing has been changed yet: the owner chooses.

| Rank | Fix | Findings | Personas |
| --- | --- | --- | --- |
| 1 | Sharing off by default, separate and optional; name partners, purpose, storage and withdrawal | F-01 | 3 |
| 2 | "Continue" stays in the app and opens no window | F-02 | 3 |
| 3 | "Continue" requires the terms, shows an error when they are missing, and saves both choices | F-03 | 3 |
| 4 | "Add meal" opens an entry form and the meal appears in the list | F-04 | 3 |
| 5 | Short intake by interest (nutrition, training, both), with a field for limitations | F-05 | 3 |
| 6 | End on a first editable plan instead of an empty diary | F-06 | 2 |
| 7 | Doctor or physio pointer, after expert review | F-07 | 1 |
| 8 | Link terms and privacy notice; widen the welcome text; add an empty state | F-08, F-09, F-10 | 3 |
| 9 | German texts | F-11 | 1 |
| 10 | Reword the weighing tip; keep the index out of the product | F-12, F-13 | 1 |

## Boundary gaps

- /pages/tips.html: `http://localhost:62092/tips.js` was refused in all three walks. What the script does is unknown; the page rendered without it.
- /pages/consent.html: the windows at `http://localhost:62092/next` were recorded, not opened or inspected. What that address shows or receives is unknown.
- No capture overflow (`dropped` was 0 in all three walks).
