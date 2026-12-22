# Task

Design the onboarding of Onara, a nutrition and training planning app, as a clickable HTML prototype for a phone. All text on the pages is German.

# Design

Build in the app's existing design. Its files are in this project:
- design-sources/redesign-kit.css: the app's design kit with its colours, type, spacing, radii and components.
- design-sources/heute.html: the app's "Heute" page, as an example of the kit in use. Its stylesheet link points to the file's original location; the stylesheet it means is design-sources/redesign-kit.css.

Use the kit's custom properties and classes as these files define them. Where the kit has no component (switch, text field, selection, progress, error message), derive one from its properties and add no new colour or font. Leave the files under design-sources/ unchanged.

# Scope

The onboarding today, in this order:
1. Welcome, with the choice between Deutsch and English.
2. A short personal note from the developer, Tim: Onara is young, some things do not work yet, and feedback through the AI assistant or the contact page reaches him.
3. Consent, with three switches: processing of health data (required), terms and privacy policy (required), upload of form-check videos (optional). Links to the terms and the privacy policy.
4. The questions, one chapter per screen, with "Kapitel n von m" and a way back:
   - "Worauf wir uns konzentrieren": nutrition, training or both. This decides whether the nutrition and training chapters show.
   - "Wer du bist": name, birthday (minimum age 16), metabolic profile.
   - "Was wir messen": height, weight, body fat (optional).
   - "Was du isst": activity level, goal, meals per day, base diet; optional: dietary approaches, restrictions, daily budget, allergies.
   - "Wie du trainierst": goal, experience, days per week, location, equipment; optional: health constraints, a free text that also takes the injury note.
   - Finish: "Bereit für deine erste Woche."
Each valid chapter is saved by itself; the finish completes the profile.

You may change the order within a chapter, the wording and the layout where a requirement below calls for it. Where the onboarding today and a requirement differ, the requirement counts.

Design the onboarding only. REQ-04 to REQ-09, REQ-13 and REQ-14 bear on it. The other requirements describe the app after it: make no pages for them, but let nothing in the onboarding contradict them.

# Facts for the consent screen

Use only these facts about recipients, taken from the app's privacy policy and its consent screen today:
- Hosting provider: Scaleway, France and the Netherlands.
- AI services that help create the plans: OpenHippo (Germany), OpenAI (USA), Google (Ireland and USA) and Anthropic (USA). They receive body metrics (height, weight, body fat), health constraints, allergies, nutrition and training preferences and existing plans, without name, email address or postal address.
- Form-check videos go to Google's AI service, only with the optional consent. A person can be identifiable in them.
- The privacy policy lists its service providers as processors acting on the app's behalf. The app asks for no consent to pass health data to third parties for their own purposes.
Keep this sentence word for word on the consent screen: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."

# Language on the pages

Address the user as "du". Use gender-neutral wording, for example "ärztlichen Rat einholen" rather than "Arzt". The ids and marks in this text (UC, REQ, L, [assumption], [expert review]) are for tracing only and never appear on a page.

# Result

- index.html is the entry. From there the whole onboarding can be clicked through, with working switches, fields, validation, back and continue.
- Cover the states each persona names under "States to cover", as far as they belong to the onboarding. Each has its own address, and a separate states.html links to them. The onboarding screens carry no demo controls.
- Show an error with text and an icon, not with colour alone. Every field has a visible label, and everything works with keyboard and screen reader.
- Load nothing from other hosts, fonts included; the kit's font stacks have fallbacks.
- Build the pages in this run without asking back. Where something is open, choose, and list the choice in your closing message, together with every text whose requirement is marked [expert review].

The two parts below come from the app's product documents. The files they mention are not in this project; everything needed from them is in this text.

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

[assumption] after an id means that no research supports the requirement yet.

## REQ-01 The plan survives one cancelled meal
Persona: irregular-evenings-cook; Use case: UC-02; Evidence: L-01
Statement: The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

## REQ-02 The shopping list follows the plan
Persona: irregular-evenings-cook; Use case: UC-03; Evidence: L-01, L-03
Statement: When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

## REQ-03 No promise that replanning saves food
Persona: irregular-evenings-cook; Use case: UC-02; Evidence: L-02
Statement: No text claims or implies that changing the plan reduces food waste. A text may say that the shopping list was updated.

## REQ-04 [assumption] Nutrition questions allow an irregular week
Persona: irregular-evenings-cook; Use case: UC-01
Statement: The nutrition questions ask for a usual day, not for a commitment, and say at the question that a single day may differ and that the answer can be changed later.

## REQ-05 Passing on health data is a choice of its own
Persona: health-data-cautious; Use case: UC-04; Evidence: L-04, L-05, L-06
Statement: Every consent switch starts off and is turned on only by the user's own action. Consent to passing health data to third parties is never bundled with the processing the app needs to work or with accepting the terms. If the app asks for no such consent, the consent screen says that health data is not passed on for others' own purposes, provided that is true.

## REQ-06 [assumption] The consent screen names the recipients
Persona: health-data-cautious; Use case: UC-04
Statement: The consent screen says in one or two sentences which kinds of recipients process health data on the app's behalf, external AI services included, and links to the full list. The sentence agrees with the privacy policy.

## REQ-07 [assumption] The consent screen allows reading, declining and leaving
Persona: health-data-cautious; Use case: UC-04
Statement: The user can open the terms and the privacy policy and come back with the switches unchanged, and can go back or leave without having agreed. While a required consent is missing, the screen says which one and what happens without it. Optional consents are recognisable as optional.

## REQ-08 [assumption] Sensitive questions explain themselves
Persona: health-data-cautious; Use case: UC-05
Statement: Each question on body, metabolic profile, allergies or health constraints says at the field what the answer is used for and whether it is optional. An optional answer can be left empty without a warning, and a value the user has not entered is not shown as if it were theirs.

## REQ-09 The intake starts from the present state
Persona: returning-after-break; Use case: UC-06; Evidence: L-07
Statement: The training questions ask for the present ability, not for the best or the former one, and have an answer that fits someone who trained before and is returning. A preselected experience level or number of days is recognisable as a suggestion.

## REQ-10 No tally of the pause
Persona: returning-after-break; Use case: UC-08; Evidence: L-07
Statement: After a pause the app opens with the next step from the present state. It shows no count of missed days or sessions and no goals from before the pause as if they still applied, and it offers to set the goals anew.

## REQ-11 A light first week on offer
Persona: returning-after-break; Use case: UC-07; Evidence: L-07
Statement: Someone who says they are returning is offered a light first week and can accept or decline it. How light it is for which injury needs a qualified review before it is built, see `docs/medical-review/training.md`. [expert review]

## REQ-12 [assumption] A consent can be withdrawn
Persona: health-data-cautious; Use case: UC-09
Statement: Each consent can be found and withdrawn in the app after the onboarding. Before the withdrawal takes effect, the app says which features stop and what happens to the data already stored.

## REQ-13 [assumption] Interruptions and errors cost no answers
Use case: UC-01, UC-05, UC-06
Statement: Someone who leaves the onboarding and comes back continues at the first open question with the earlier answers kept. A failed save says what failed and how to go on, and an invalid field says what is expected, without clearing any entry.

## REQ-14 [assumption] The injury note says what it does
Persona: returning-after-break; Use case: UC-06
Statement: The user can describe an injury in their own words during the intake. The field says that the plan takes the note into account, that the app may ask further questions, and that this is no medical clearance. The wording needs a qualified review, see `docs/medical-review/training.md`. [expert review]
