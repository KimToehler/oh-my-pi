Design the onboarding of Onara, an AI nutrition and training coach app (mobile, 390 x 844, German copy, English as second locale). Render each screen as its own HTML page and link all of them from index.html, so every screen can be opened by URL.

Screens to design:
1. Welcome (language choice Deutsch / English, start button).
2. A short note from the developer.
3. Consent: processing of health data and terms/privacy are required; form-check video upload is optional.
4. Profile intake, one chapter per screen: interest (nutrition, training, both); who you are (name, birthday, metabolic profile); measurements (height, weight, optional body fat); nutrition (activity, goal, meals per day, diet, restrictions, budget, allergies; shown for nutrition or both); training (goal, experience, days per week, location, equipment, health notes; shown for training or both); finish.

Besides the happy path, design the states each persona below needs (empty, error, cancel, re-entry) as separate pages.

The personas and the requirements the design has to meet follow verbatim.

# Who we design for


## Rota meal planner
- Context: plans the week's dinners for a household; shift rota changes midweek, so evenings drop out at short notice (L-01).
- Top tasks: describe an irregular week in onboarding (UC-01); move or drop a dinner (UC-02); keep the shopping list in step and use up surplus (UC-03).
- States to cover: empty (first week, no plan yet), error (plan update fails after a dinner is dropped), cancel (starts to move a dinner and backs out), re-entry (comes back after a late shift to a plan that changed).
- Trust triggers: the shopping list follows a plan change on its own (L-01, L-02).
- Distrust triggers: a plan that only works if every evening goes as planned; stale list items (L-01).
- Copy tone: practical and short, no reproach for a skipped meal ([assumption]).
- Anti-goals: re-sorting recipes by hand; a fixed daily schedule as the price of a plan (L-01).

## Consent-wary switcher
- Context: has left a nutrition app over pre-ticked data sharing; picks Onara to keep health data private (L-04, L-05).
- Top tasks: give the required consent and leave optional sharing off (UC-04); step back out of the consent screen (UC-05); withdraw an optional consent later (UC-06).
- States to cover: empty (consent screen with nothing switched on), error (consent fails to save), cancel (goes back from the consent screen without agreeing), re-entry (returns to onboarding later and finds nothing pre-set).
- Trust triggers: sharing asked separately and off until switched on; a visible way back; what is shared with whom named plainly (L-04, L-05).
- Distrust triggers: any pre-ticked option; a screen that can only be left forward (L-04, L-05).
- Copy tone: plain statements of what happens with the data, no persuasion ([assumption]).
- Anti-goals: default-on sharing; forward-only consent (L-04).

## Comeback after injury
- Context: lost weeks of training to an injury or a break; finds restarting harder than starting (L-06).
- Top tasks: record the injury and the break in onboarding (UC-07); start with a gentle first week (UC-08); return after missed weeks without a record of misses (UC-09).
- States to cover: empty (no training history yet), error (plan cannot be built until medical clearance is answered), cancel (starts describing the injury and backs out), re-entry (returns after further missed weeks).
- Trust triggers: the app asks about the current state and sets old targets aside (L-06).
- Distrust triggers: old targets and red marks for missed sessions (L-06).
- Copy tone: encouraging without blame (L-06).
- Anti-goals: being measured against pre-injury targets; a record of missed sessions (L-06).

# Requirements


## REQ-01 Irregular week accepted in onboarding
- Persona: rota-meal-planner
- Use case: UC-01
- Evidence: L-01, [assumption]
- Statement: The nutrition part of onboarding does not imply that a plan needs a fixed daily schedule. It either lets the user say that some evenings vary, or states in one line that single meals can be moved or dropped later without redoing the week.

## REQ-02 Dropped dinner keeps the week valid
- Persona: rota-meal-planner
- Use case: UC-02, UC-03
- Evidence: L-01, L-02
- Statement: Moving or dropping a planned meal is one action from the plan. In the same action the shopping list updates: ingredients only that meal needed leave the list, or are marked as no longer needed when already bought. The rest of the week stays valid without the user re-sorting recipes by hand.

## REQ-03 Surplus used before new purchases
- Persona: rota-meal-planner
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: After a meal is dropped, the plan shows which bought ingredients are now surplus and offers to use them in the remaining meals before it proposes anything that needs new purchases.

## REQ-04 Optional consent separate and off by default
- Persona: consent-wary-switcher
- Use case: UC-04
- Evidence: L-04, L-05
- Statement: Every consent the service does not need to run (sharing with anyone else, optional uploads such as form-check videos) is a separate control that starts off and turns on only by the user's own action. Required consents are marked as required. The screen says what is processed, for what, and with whom it is shared, or that it is shared with no one.

## REQ-05 A way back from the consent screen
- Persona: consent-wary-switcher
- Use case: UC-05
- Evidence: L-04
- Statement: The consent screen offers a visible way back to the previous screen. Going back or leaving onboarding there stores no consent, and the user can return later to the same screen with nothing pre-set.

## REQ-06 Withdrawal named where consent is given
- Persona: consent-wary-switcher
- Use case: UC-06
- Evidence: [assumption]
- Statement: Next to each optional consent the screen says that it can be withdrawn later and where (settings). Withdrawing an optional consent keeps the user's data and account.

## REQ-07 Injury and break recorded in onboarding
- Persona: comeback-after-injury
- Use case: UC-07
- Evidence: L-06, [assumption], [expert review]
- Statement: The training part of onboarding lets the user state a current injury or limitation and a recent break in plain words, without a diagnosis being required, and says in one line what Onara does with it (for example a lighter effort for affected exercises, or a question about medical clearance first). Which situations need clearance is a medical claim for `docs/medical-review/`.

## REQ-08 Restart from the current state
- Persona: comeback-after-injury
- Use case: UC-08, UC-09
- Evidence: L-06
- Statement: After an injury is recorded, or after weeks with no training logged, the plan starts from the current state with a gentle first week. Old targets are set aside rather than shown as the bar to reach, and training views show no list or count of missed sessions.

## REQ-09 No blame for missed sessions
- Persona: comeback-after-injury
- Use case: UC-09
- Evidence: L-06
- Statement: Copy and visuals about missed sessions, missed meals or unmet targets carry no failure colour and no reproach; they offer the next step instead.
