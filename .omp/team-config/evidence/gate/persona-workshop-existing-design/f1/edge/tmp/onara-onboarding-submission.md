Design the onboarding of Onara, a nutrition and training app, as a clickable phone prototype in HTML. Build it in this run and do not stop at a plan or a question. Where something is open, choose, and list the choice in your final message.

# Design to build in

Build in the app's own design, which is in this project:
- design-sources/redesign-kit.css: the design kit. Take colours, type, spacing, radius and components from it.
- design-sources/heute.html: an existing page of the app that shows the kit in use. Its stylesheet link points to the kit's original place, so it does not resolve here.
Do not change these two files. Where a control is missing from the kit (switch, text field, choice, progress), derive it from the kit's values. Add no second accent colour and no other font family. Load nothing from the network; where the kit's fonts are not installed, its fallback fonts apply.

# What to deliver

- index.html: the onboarding from the first to the last screen, clickable, at phone width, with forward and back. Entered values stay when moving between screens.
- states.html: a plain list of links that open index.html directly in each empty, error, cancel and re-entry state named below that belongs to the onboarding. Keep such links and any design notes off the product screens.
- Everything the pages need lies in this project.
- Labels, focus order, contrast and touch targets work with a screen reader and with large text.

# Language

All interface text is German, addresses the reader as "du" and is gender-neutral.

# What the onboarding contains today

This is the scope, taken from the app's current specification. Arrangement and wording may change; add no further questions. Where a requirement below asks for something else, the requirement wins.

1. Welcome, with the choice between Deutsch and English.
2. A short note from the developer that the app is young and still has bugs and gaps. No name.
3. Consent, three switches, all off: processing health data (required), terms and privacy policy (required), uploading form-check videos (optional). Links to the terms and the privacy policy. This sentence stays word for word: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
4. Focus: nutrition, training or both. It decides whether 7, 8 or both are shown.
5. About you: name, date of birth (minimum age 16), metabolic profile (testosterone-dominant, estrogen-dominant, neutral estimate, prefer not to say).
6. Measurements: height in cm (100 to 250), weight in kg (30 to 300), body fat in percent (optional, 5 to 50). Today height and weight are prefilled with 175 and 75; REQ-08 rules that out.
7. Nutrition: activity level, goal, meals per day (1 to 8), base diet, and optionally dietary approaches, restrictions, daily budget, allergies.
8. Training: goal, experience (today beginner, intermediate, advanced; REQ-09 needs an answer for someone returning), days per week (1 to 7), location, equipment, health constraints in the person's own words (optional).
9. Finish: save the profile and start.

Each screen from 4 to 9 shows its place, for example "Kapitel 2 von 6".

# Facts for the consent screen

From the app's privacy policy of 22 April 2026. State nothing beyond them.
- A hosting provider stores the data on servers in France and the Netherlands.
- External AI services, some of them in the USA, receive body measurements, health constraints, allergies, and nutrition and training details to create the plans. Name, email and address are removed first.
- Form-check videos go without sound to an AI service of Google, only with consent.
- Withdrawal: the health-data consent by deleting the profile, the video consent in the profile.
- The policy does not say in so many words that health data is not passed on for others' own purposes. Show the sentence REQ-05 asks for, and list it in your final message as unconfirmed.

# How to read the sections below

[assumption] marks something no research supports: design for it, but keep it easy to change. [expert review] marks wording a qualified person still has to check: write a draft and list it in your final message. L-, UC- and REQ-ids are references; the files they point to are not in this project.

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

REQ-04 to REQ-09, REQ-13 and REQ-14 are what this onboarding has to meet. The others concern the app after the onboarding: design no screens for them, but contradict none of them.

REQ-01 The plan survives one cancelled meal (irregular-evenings-cook, UC-02; L-01)
The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

REQ-02 The shopping list follows the plan (irregular-evenings-cook, UC-03; L-01, L-03)
When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

REQ-03 No promise that replanning saves food (irregular-evenings-cook, UC-02; L-02)
No text claims or implies that changing the plan reduces food waste. A text may say that the shopping list was updated.

REQ-04 [assumption] Nutrition questions allow an irregular week (irregular-evenings-cook, UC-01)
The nutrition questions ask for a usual day, not for a commitment, and say at the question that a single day may differ and that the answer can be changed later.

REQ-05 Passing on health data is a choice of its own (health-data-cautious, UC-04; L-04, L-05, L-06)
Every consent switch starts off and is turned on only by the user's own action. Consent to passing health data to third parties is never bundled with the processing the app needs to work or with accepting the terms. If the app asks for no such consent, the consent screen says that health data is not passed on for others' own purposes, provided that is true.

REQ-06 [assumption] The consent screen names the recipients (health-data-cautious, UC-04)
The consent screen says in one or two sentences which kinds of recipients process health data on the app's behalf, external AI services included, and links to the full list. The sentence agrees with the privacy policy.

REQ-07 [assumption] The consent screen allows reading, declining and leaving (health-data-cautious, UC-04)
The user can open the terms and the privacy policy and come back with the switches unchanged, and can go back or leave without having agreed. While a required consent is missing, the screen says which one and what happens without it. Optional consents are recognisable as optional.

REQ-08 [assumption] Sensitive questions explain themselves (health-data-cautious, UC-05)
Each question on body, metabolic profile, allergies or health constraints says at the field what the answer is used for and whether it is optional. An optional answer can be left empty without a warning, and a value the user has not entered is not shown as if it were theirs.

REQ-09 The intake starts from the present state (returning-after-break, UC-06; L-07)
The training questions ask for the present ability, not for the best or the former one, and have an answer that fits someone who trained before and is returning. A preselected experience level or number of days is recognisable as a suggestion.

REQ-10 No tally of the pause (returning-after-break, UC-08; L-07)
After a pause the app opens with the next step from the present state. It shows no count of missed days or sessions and no goals from before the pause as if they still applied, and it offers to set the goals anew.

REQ-11 A light first week on offer (returning-after-break, UC-07; L-07)
Someone who says they are returning is offered a light first week and can accept or decline it. How light it is for which injury needs a qualified review before it is built, see `docs/medical-review/training.md`. [expert review]

REQ-12 [assumption] A consent can be withdrawn (health-data-cautious, UC-09)
Each consent can be found and withdrawn in the app after the onboarding. Before the withdrawal takes effect, the app says which features stop and what happens to the data already stored.

REQ-13 [assumption] Interruptions and errors cost no answers (UC-01, UC-05, UC-06)
Someone who leaves the onboarding and comes back continues at the first open question with the earlier answers kept. A failed save says what failed and how to go on, and an invalid field says what is expected, without clearing any entry.

REQ-14 [assumption] The injury note says what it does (returning-after-break, UC-06)
The user can describe an injury in their own words during the intake. The field says that the plan takes the note into account, that the app may ask further questions, and that this is no medical clearance. The wording needs a qualified review, see `docs/medical-review/training.md`. [expert review]
