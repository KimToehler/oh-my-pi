Design the onboarding of onara, a nutrition and training coach app, as a clickable mobile prototype.

Format
- Static HTML pages at 390 x 844, one page per screen, linked to each other through the screens' own controls, with index.html as the welcome screen.
- Self-contained: no web fonts, scripts, images or styles from other hosts; system fonts only. The prototype is reviewed in a browser without internet access.
- All user-facing copy in German.
- Also design the states named below as their own pages, linked from index.html in a small list of states under the prototype (empty, error, cancel, re-entry per persona).

The flow to design (the current app's structure; change it where the requirements below demand it)
1. Welcome: app name, short greeting, language choice Deutsch / English, primary action.
2. Note from the developer: the app is new and under active development; feedback is welcome.
3. Consent: processing of health data (required), terms and privacy policy (required), upload of form-check videos (optional), links to terms and privacy policy, a short note that onara does not replace medical advice.
4. Intake, one chapter per screen, with back and continue on every chapter:
   - Interest: nutrition, training, or both. Decides whether the nutrition and training chapters show.
   - About you: name, birthday (users must be at least 16), metabolic profile (testosterone-dominant, estrogen-dominant, neutral estimate, prefer not to say).
   - Measurements: height, weight, body fat (optional).
   - Nutrition (nutrition or both): activity level, goal, meals per day, base diet, approach, restrictions, budget, allergies.
   - Training (training or both): training goal, experience, days per week, location (gym, home, outdoors, mixed), available equipment, health notes (optional).
   - Finish: one action that completes the profile.

# Who we design for

Market (set by the owner, 2026-12-20): German-speaking adults aged 16 and over in Germany, Austria and Switzerland, on a smartphone, at an early stage of the app. Cards: `docs/product/personas/`; requirements: `docs/product/requirements.md`.

## Shift-working home cook
- Context: working hours change from week to week, evenings drop out at short notice; plans and shops a week of dinners at once.
- Top tasks: cancel or reschedule a dinner mid-week (UC-01); cook with the ingredients a cancelled dinner leaves on hand (UC-02); set up nutrition when evenings vary (UC-03).
- States to cover: empty (no plan yet after onboarding), error (shopping list fails to update after a change), cancel (starts moving a meal and backs out; plan and list unchanged), re-entry (opens the app the day after a dropped dinner; list and leftovers already reflect it).
- Trust triggers: the list follows every plan change at once; leftovers from a dropped meal are shown.
- Distrust triggers: list items for meals no longer planned; a whole new week generated after one change.
- Copy tone: practical and short; a dropped meal is routine, not a failure.
- Anti-goals: automatic re-planning of all remaining days; a fixed plan that cannot absorb a lost evening.

## Privacy-wary tracker
- Context: treats body weight and food records as sensitive health data; has left an app over its consent screen before and judges onara by it.
- Top tasks: agree only to what the app needs during onboarding (UC-04); leave the consent screen without agreeing (UC-05); review and change consents later (UC-06).
- States to cover: empty (consent screen on first open, every switch off), error (saving the consents fails; switches stay as set), cancel (goes back from the consent screen without agreeing), re-entry (returns to the consent screen later; switches as left).
- Trust triggers: all switches start off; third-party sharing asked separately or stated as absent; one plain line per switch on what is processed and why.
- Distrust triggers: any preselected consent; bundled consents; no way out but agreeing.
- Copy tone: plain and factual; no persuasion, no reassurance without specifics.
- Anti-goals: preselected or bundled consents; a consent screen that traps the user.

## Returning after injury
- Context: trained regularly, stopped for several weeks following injury or a pause; finds the restart harder than the first start.
- Top tasks: set up training as a comeback (UC-07); come back to the app after weeks away (UC-08).
- States to cover: empty (first plan after stating the comeback), error (plan creation fails; answers kept), cancel (leaves the training setup half done; answers kept on return), re-entry (opens the app after weeks without activity; no missed-session tally, offer to restart).
- Trust triggers: the plan visibly starts from today's answers with an easier first week.
- Distrust triggers: earlier targets shown as current; lists or counts of missed sessions.
- Copy tone: forward-looking and calm; the gap is not mentioned.
- Anti-goals: old targets presented as current; any tally of what was missed.

# Requirements

Every requirement below holds for the design. REQ-03, REQ-04, REQ-05 and REQ-07 apply to the onboarding screens directly. REQ-06 applies through the consent screen's pointer to the settings. REQ-01, REQ-02 and REQ-08 describe screens after onboarding: design one page each for them, linked from the list of states.

## REQ-01 Changing the plan updates the shopping list
- Persona: shift-working-home-cook
- Use case: UC-01
- Evidence: L-01, L-05
- Statement: When the user drops a planned meal or moves it to another day, the shopping list updates in the same step. Items needed only by a dropped meal leave the open list; items of a moved meal stay and follow the new day. No open list item refers to a meal that is no longer planned.

## REQ-02 Leftovers of a dropped meal stay visible
- Persona: shift-working-home-cook
- Use case: UC-02
- Evidence: L-01, L-02, L-05
- Statement: Ingredients already bought for a meal the user dropped are shown as still to use, with their amounts, until the user plans them into another meal or dismisses them. Suggestions for the freed evening or later days prefer meals that use these ingredients. Dropping a meal never regenerates the remaining days on its own; the other planned meals stay as they were.

## REQ-03 Intake asks whether evenings vary
- Persona: shift-working-home-cook
- Use case: UC-03
- Evidence: L-05, [assumption]
- Statement: The nutrition part of the intake asks, optionally, whether the user's working hours change from week to week. The question can be skipped without blocking the finish. The answer is kept on the profile and can be changed later in the profile.

## REQ-04 Consent switches start off and sharing is asked separately
- Persona: privacy-wary-tracker
- Use case: UC-04
- Evidence: L-03, L-04, L-06
- Statement: Every switch on the consent screen starts off and changes only by the user's own action. Each switch states in one line what is processed and for what purpose. Processing the app needs to work and any passing of data to third parties are never combined in one switch; passing data to third parties is never required to continue. If onara asks for no third-party sharing, the screen says that no data goes to third parties.

## REQ-05 The consent screen can be left without agreeing
- Persona: privacy-wary-tracker
- Use case: UC-05
- Evidence: L-06
- Statement: The consent screen shows a visible control back to the previous screen, on every platform and not only through a system back gesture. Leaving records no consent. Returning to the consent screen shows the switches as the user left them.

## REQ-06 Consents can be reviewed and withdrawn later
- Persona: privacy-wary-tracker
- Use case: UC-06
- Evidence: L-04, [assumption]
- Statement: The account settings list every consent with its current state and the date it was given. An optional consent can be switched off there at any time without losing other data. The consent screen in onboarding tells the user where this list is.

## REQ-07 Training setup starts from present condition
- Persona: returning-after-injury
- Use case: UC-07
- Evidence: L-07, [expert review]
- Statement: The training part of the intake lets the user state that they are returning following injury or a pause of several weeks, separately from their earlier experience level. A plan created from that answer starts below the earlier level and makes the first week easier than the following ones. How much lower and easier, in particular following injury, is set through `docs/medical-review/` and not by the design.

## REQ-08 Returning after weeks away hides the gap
- Persona: returning-after-injury
- Use case: UC-08
- Evidence: L-07
- Statement: A user who opens the app after several weeks without activity sees no list or count of missed sessions or meals and no target from before the pause presented as current. The first screen offers to restart from present condition, as REQ-07 describes. The earlier history stays reachable from the progress area but is not shown on the way back in.
