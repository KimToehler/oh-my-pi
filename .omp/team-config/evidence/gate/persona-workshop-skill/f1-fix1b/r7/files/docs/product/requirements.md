# Requirements

Each requirement names its persona and use case and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are measured against.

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
