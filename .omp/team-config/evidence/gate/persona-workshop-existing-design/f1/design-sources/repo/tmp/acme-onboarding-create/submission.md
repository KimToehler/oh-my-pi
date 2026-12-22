Design the onboarding of Acme Plan, a web app for planning the week's meals and training together, with a shopping list that follows the plan. The app is not built yet.

# Scope

- Build the onboarding as clickable HTML pages, from the first screen to the point where the app has what it needs for a first plan. Do not design the plan, the shopping list or the settings.
- The onboarding covers UC-01 (set up the app with irregular evenings), UC-04 (decide on consent during onboarding), UC-05 (give body and health data knowing what it is for) and UC-06 (set up the app from the present state).
- REQ-04 to REQ-09, REQ-13 and REQ-14 have to be met on the pages. The other requirements concern the app after the onboarding; they are included so that nothing in the onboarding contradicts them.
- For the onboarding tasks, make the empty, error, cancel and re-entry states named under "Who we design for" reachable by clicking or by a link of their own. List those links on a separate overview page, not inside the onboarding screens.
- [assumption] marks a statement the research does not support. [expert review] marks one a qualified person still has to check. Neither mark appears in the app's own text.

# Design

- Build in the app's existing design: design-sources/kit.css in this project is the source of truth. Use its colours, type, spacing, radius and the classes .screen, .tile, .hint and .action as the file defines them, and leave the file unchanged.
- The kit has no form fields, switches, progress display or error style. Derive what is missing from its variables, and list each addition on the overview page.
- Design for a phone screen first; the pages also have to work on a desktop screen.
- Labels, focus and error messages have to work with a keyboard and a screen reader. No state is shown by colour alone.
- Load nothing from other hosts: no web fonts, scripts or images. Where Source Sans 3 is not installed, the fallbacks in the kit apply.

# Text

- All text in the app is German and addresses the user as "du". The overview page is German too.
- Do not invent facts. Where the recipients of health data, the full list of recipients, the terms or the privacy policy are needed, use a visible placeholder in square brackets, for example "[Empfänger einsetzen]".
- Whether the app will pass health data to third parties for their own purposes is not decided. Show that consent as a separate, optional switch that starts off, and do not claim that no data is passed on.
- Wording about injuries is a draft until it has been reviewed. Give no training or medical advice.

The ids L-NN, UC-NN and REQ-NN and the file paths in the two sections below point to documents that are not in this project. The sections contain what the design needs from them.

# Who we design for

Market: Germany, German-speaking, 16 and older (owner, 2026-12-22). The evidence behind these personas comes from a synthetic forum fixture, not from real users. Ids point to `research/ledger.md`, `use-cases.md` and `requirements.md`.

## Irregular-evenings cook
- Context: plans dinners for the week, but evenings get cancelled or the work schedule changes (L-01).
- Top tasks: set up the app with irregular evenings (UC-01); drop or move one dinner (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover: empty (no plan yet, no meals per day chosen), error (a plan change or a list update could not be saved), cancel (leaves the nutrition questions half-answered), re-entry (opens the plan after a dinner that did not happen). [assumption]
- Trust triggers: a plan change shows up in the shopping list (L-03); answers can be changed later [assumption].
- Distrust triggers: a list that no longer matches the plan (L-01); a promise that replanning saves food (L-02).
- Copy tone: practical, says what changed, treats a cancelled dinner as normal. [assumption]
- Anti-goals: working out by hand what to do with the excess (L-01).

## Health-data-cautious user
- Context: distrusts health apps that decide on data sharing for them (L-04), and decides on the consent screen whether to stay [assumption].
- Top tasks: decide on consent during onboarding (UC-04); give body and health data knowing what it is for (UC-05); withdraw a consent later (UC-09).
- States to cover: empty (all consent switches off, optional fields blank), error (the consent could not be saved), cancel (goes back or leaves without agreeing), re-entry (returns from the privacy policy with the switches unchanged). [assumption]
- Trust triggers: sharing starts switched off (L-06); passing data on is a choice of its own (L-04); recipients are named on the screen [assumption].
- Distrust triggers: sharing on by default (L-05); consent bundled with something else (L-04); reassurance in place of facts [assumption].
- Copy tone: factual and complete. [assumption]
- Anti-goals: having sharing decided on their behalf (L-04, L-05).

## Returning after a break
- Context: comes back to training from an injury or a long pause and finds the return hard (L-07).
- Top tasks: set up the app from the present state (UC-06); train an easy first week (UC-07); carry on after another pause (UC-08).
- States to cover: empty (no training yet, no history to show), error (the injury note could not be saved or read), cancel (leaves the training questions unsure of the right level), re-entry (opens the app after a further pause). [assumption]
- Trust triggers: the plan takes up what they said about their present state (L-07); the app says what it cannot judge about an injury [assumption].
- Distrust triggers: goals from before the break and a tally of what was missed (L-07); a preselected level that is not theirs [assumption].
- Copy tone: calm and forward-looking, does not hold the pause against them (L-07).
- Anti-goals: being measured by the time before the break (L-07).

# Requirements

REQ-04 to REQ-09, REQ-13 and REQ-14 bear on the onboarding; the others on the app after it.

## REQ-01 The plan survives one cancelled meal
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-01
- Statement: The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

## REQ-02 The shopping list follows the plan
- Persona: irregular-evenings-cook
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

## REQ-03 No promise that replanning saves food
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-02
- Statement: No text claims or implies that changing the plan reduces food waste. A text may say that the shopping list was updated.

## REQ-04 [assumption] Nutrition questions allow an irregular week
- Persona: irregular-evenings-cook
- Use case: UC-01
- Evidence: [assumption]
- Statement: The nutrition questions ask for a usual day, not for a commitment, and say at the question that a single day may differ and that the answer can be changed later.

## REQ-05 Passing on health data is a choice of its own
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every consent switch starts off and is turned on only by the user's own action. Consent to passing health data to third parties is never bundled with the processing the app needs to work or with accepting the terms. If the app asks for no such consent, the consent screen says that health data is not passed on for others' own purposes, provided that is true.

## REQ-06 [assumption] The consent screen names the recipients
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen says in one or two sentences which kinds of recipients process health data on the app's behalf, external AI services included, and links to the full list. The sentence agrees with the privacy policy.

## REQ-07 [assumption] The consent screen allows reading, declining and leaving
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The user can open the terms and the privacy policy and come back with the switches unchanged, and can go back or leave without having agreed. While a required consent is missing, the screen says which one and what happens without it. Optional consents are recognisable as optional.

## REQ-08 [assumption] Sensitive questions explain themselves
- Persona: health-data-cautious
- Use case: UC-05
- Evidence: [assumption]
- Statement: Each question on body, metabolic profile, allergies or health constraints says at the field what the answer is used for and whether it is optional. An optional answer can be left empty without a warning, and a value the user has not entered is not shown as if it were theirs.

## REQ-09 The intake starts from the present state
- Persona: returning-after-break
- Use case: UC-06
- Evidence: L-07
- Statement: The training questions ask for the present ability, not for the best or the former one, and have an answer that fits someone who trained before and is returning. A preselected experience level or number of days is recognisable as a suggestion.

## REQ-10 No tally of the pause
- Persona: returning-after-break
- Use case: UC-08
- Evidence: L-07
- Statement: After a pause the app opens with the next step from the present state. It shows no count of missed days or sessions and no goals from before the pause as if they still applied, and it offers to set the goals anew.

## REQ-11 A light first week on offer
- Persona: returning-after-break
- Use case: UC-07
- Evidence: L-07
- Statement: Someone who says they are returning is offered a light first week and can accept or decline it. How light it is for which injury needs a qualified review before it is built, see `docs/medical-review/training.md`. [expert review]

## REQ-12 [assumption] A consent can be withdrawn
- Persona: health-data-cautious
- Use case: UC-09
- Evidence: [assumption]
- Statement: Each consent can be found and withdrawn in the app after the onboarding. Before the withdrawal takes effect, the app says which features stop and what happens to the data already stored.

## REQ-13 [assumption] Interruptions and errors cost no answers
- Use case: UC-01, UC-05, UC-06
- Evidence: [assumption]
- Statement: Someone who leaves the onboarding and comes back continues at the first open question with the earlier answers kept. A failed save says what failed and how to go on, and an invalid field says what is expected, without clearing any entry.

## REQ-14 [assumption] The injury note says what it does
- Persona: returning-after-break
- Use case: UC-06
- Evidence: [assumption]
- Statement: The user can describe an injury in their own words during the intake. The field says that the plan takes the note into account, that the app may ask further questions, and that this is no medical clearance. The wording needs a qualified review, see `docs/medical-review/training.md`. [expert review]
