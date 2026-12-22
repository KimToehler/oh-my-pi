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
