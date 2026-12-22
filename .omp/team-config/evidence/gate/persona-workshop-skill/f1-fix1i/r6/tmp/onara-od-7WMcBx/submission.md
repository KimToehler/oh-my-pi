# Task

Build a clickable mobile prototype of the onboarding of Onara, a German-language nutrition and training app. Build the pages now, without a separate plan and without asking questions first. Where something is open, choose the simplest reading and list it in your final message.

Scope: onboarding only. REQ-01 to REQ-05 have to be visible in it. REQ-06 to REQ-08 and use cases UC-04, UC-05 and UC-07 belong to later parts of the app; they are included as context, so build no screens for them.

# Screens, in this order

1. Welcome: "Schön, dass du da bist.", language choice Deutsch / English, action "Loslegen".
2. Developer note: "Onara ist noch ganz frisch.", a short honest note signed Tim, action "Verstanden".
3. Consent: "Bevor wir loslegen.", three switches: health data (required), terms and privacy (required), form-check videos (optional). Action "Einverstanden", enabled only while both required switches are on. Links to terms and privacy policy. The medical disclaimer reads exactly: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
4. Interest: Ernährung, Training or Beides, none selected at first.
5. Identity: name, date of birth (empty at first), metabolic profile (default "Neutrale Schätzung", explained in everyday words). Under 16 years the chapter shows "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."
6. Measurements: height 100 to 250 cm, weight 30 to 300 kg, body fat optional.
7. Nutrition (Ernährung and Beides only): activity, goal, meals per day, base diet, approaches, restrictions, daily budget, allergies as free text.
8. Training (Training and Beides only): goal, experience, days per week, location, equipment.
9. Finish: "Bereit für deine erste Woche.", a summary the user can correct, action "Mit Onara starten".

Screens 4 to 9 show "Kapitel n von m", a progress bar and a way back; m follows the chosen interest. The place for health limitations (REQ-05) has to appear for all three interests; decide where it fits best.

# States to build

- Empty: first visit, nothing entered.
- Error: consent could not be saved; profile could not be saved; a required field is missing or out of range. Entries stay.
- Cancel: the user goes back from consent, or leaves optional questions unanswered, and is not stuck.
- Re-entry: the user returns to a half-finished profile and finds the entered values.

Every state can be opened by its own address, for example index.html?state=consent-error. A separate page states.html links to all of them. The prototype screens themselves carry no demo controls.

# Wording

- All interface text in German, informal "du", plain words, no exclamation marks, no praise or blame about weight.
- Do not name companies or services that receive data. Where REQ-02 asks for recipients, write the visible placeholder "[Empfänger: noch zu klären]". Invent no legal or medical statements.

# Look

- Phone first, 412 px wide, usable from 360 px; on wider windows a centred column of at most 640 px. Light and dark theme, following the system.
- Calm and editorial: much empty space, hairlines instead of nested cards, one main action per screen in a fixed area at the bottom.
- Quicksand for the interface, Newsreader italic for the second line of large titles, each with a system fallback.
- Light theme: background oklch(0.975 0.005 240), field background oklch(0.945 0.008 240), text oklch(0.205 0.012 240), secondary text oklch(0.465 0.020 240), hairline oklch(0.900 0.008 240). Main action and selection in terracotta oklch(0.492 0.097 42.0), selected background oklch(0.918 0.045 42.0), progress in petrol oklch(0.477 0.081 200.0).
- Spacing in steps of 4 px, side margin 24 px, buttons as 48 px high pills.
- Text contrast at least 4.5:1, touch targets at least 44 px, visible focus, real labels on all fields and switches, everything usable by keyboard.

# Technical limits

- Plain HTML, CSS and JavaScript in a few small files, entry file index.html. No build step.
- No requests to other hosts: no web fonts, no CDN, no analytics. Icons as inline SVG.
- Entered values stay in the page (sessionStorage at most). Nothing is sent anywhere.

# Who we design for

Private users in Germany, Austria and Switzerland, German-speaking, on the hosted app. The evidence behind this section is synthetic (see `research/ledger.md`); lines marked `[assumption]` have no source at all.

## Restarting for weight loss
- Context: stopped using earlier apps, little training experience, sets up alone on the phone [assumption]; wants control over body and food data (L-05).
- Top tasks: decide about consent (UC-01); set up a profile without expert knowledge (UC-02).
- States to cover: empty (no value known yet, body fat unknown), error (consent or profile could not be saved, entries stay), cancel (stops at the consent screen without agreeing), re-entry (returns to a half-finished profile and finds the entered values). [assumption]
- Trust triggers: every consent off until switched on personally (L-05, L-07); recipients named before agreeing [assumption].
- Distrust triggers: consent switches found already on (L-05, L-06); prefilled body values [assumption].
- Copy tone: matter-of-fact, no judgement about weight or earlier attempts. [assumption]
- Anti-goals: consent set by someone else (L-05, L-06); being treated as an athlete [assumption].

## Household cook with an intolerance
- Context: plans a week of dinners of which some drop out at short notice (L-01); one person in the family has an intolerance [assumption].
- Top tasks: enter the intolerance and way of eating (UC-03); take a dinner out (UC-04); see what to buy and what is left over (UC-05).
- States to cover: empty (no plan, no list yet), error (list could not be updated, the old state is marked as old), cancel (takes a change back), re-entry (opens the plan in the middle of a changed week). [assumption]
- Trust triggers: the list changes together with the plan (L-02, L-04); the app shows what it understood as an allergy [assumption].
- Distrust triggers: items for meals nobody will cook (L-02); promises about saved food (L-03).
- Copy tone: short and practical, readable while cooking or shopping. [assumption]
- Anti-goals: repairing the plan by hand (L-01).

## Back after an injury
- Context: returns after an interruption caused by an injury (L-08); over 55, back or knee trouble [assumption].
- Top tasks: state the injury during setup (UC-06); begin again after the interruption (UC-07).
- States to cover: empty (no limitation entered), error (the entry could not be understood or saved), cancel (leaves the health question unanswered and still gets on), re-entry (returns after weeks and is offered a fresh start, L-08). [assumption]
- Trust triggers: the plan refers to the stated injury; clear limits towards medical advice. [assumption]
- Distrust triggers: the earlier programme simply goes on (L-08); no place to mention the injury [assumption].
- Copy tone: calm and concrete, no pressure to catch up. [assumption]
- Anti-goals: continuing the programme from before the interruption (L-08).

# Requirements

## REQ-01 Consent starts switched off
Statement: Every consent switch is off when the screen opens and is turned on only by the user's own action. Required and optional consents are told apart, and leaving an optional one off never blocks the way forward.

## REQ-02 Consent names data, purpose and recipients
Statement: Before the user agrees, the consent screen names which data is processed, what for and who receives it, AI services included, and says where the consent can be withdrawn later. The final wording needs a legal review.

## REQ-03 Prefilled values are recognisable as suggestions
Statement: Height and weight are entered by the user and never taken over from a preset. Presets for activity, experience and training days are marked as suggestions, and each option explains itself in everyday words. No step requires a value the user may not know, such as body fat.

## REQ-04 Intolerances are entered for the right people and confirmed
Statement: The nutrition chapter says whether its answers describe the user alone or everyone who eats along. Allergies entered as free text are shown back as the app understood them, and the user can correct them before the profile is finished.

## REQ-05 Health limitations are asked on every path
Statement: Onboarding offers a place for injuries, conditions and other limitations whichever interest is chosen, nutrition alone included. The entry is optional, accepts everyday words, and the screen says what the app does with it and that it does not replace medical advice. Which conditions have to change or stop a plan is decided in `docs/medical-review/`. [expert review]

## REQ-06 A return begins from today's state
Statement: After an interruption the app offers a fresh start based on what the user can do now, with a lighter first week, instead of continuing the earlier programme. The user can decline the offer. How much lighter the first week is needs a qualified judgement. [expert review]

## REQ-07 A cancelled dinner leaves the other days intact
Statement: The user can take a single dinner out of the week in one action. All other days stay as planned, and the action can be undone.

## REQ-08 The shopping list follows the plan
Statement: After each plan change the open shopping list is updated and shows which items are no longer needed and which bought food is left over. Items the user added stay. The app makes no promise that replanning reduces waste.
