# Who we design for

Market set by the owner: Germany, German-speaking, smartphone. The research rests on one synthetic
source (`docs/product/research/notes.md`), so these personas stand in for real users until there are some.
Lines or parts marked `[assumption]` have no ledger entry behind them.

## Weekly planner with changing evenings
- Context: plans dinners and groceries for a week in which working hours can cancel an evening. L-01, L-02
- Top tasks: set up the app for changing evenings (UC-01); take one evening out of the plan (UC-02); check what to buy and what is spare (UC-03).
- States to cover: empty (no plan yet, says what the first plan needs), error (a plan change was not saved, the old plan and list stay visible), cancel (leaves a change half done, nothing is altered), re-entry (opens the app midweek after an evening did not happen). [assumption]
- Trust triggers: groceries change together with the plan. L-04
- Distrust triggers: one change disturbs the other days (L-01); bought food goes unmentioned after a change (L-02).
- Copy tone: practical and brief, a cancelled dinner is normal. [assumption]
- Anti-goals: rearranging the other days manually, a plan in which every day has to be kept. L-01

## Careful with health data
- Context: studies consent screens closely and stops using an app that has switched a consent on in advance. L-05, L-06
- Top tasks: understand and answer each consent (UC-04); leave the consent screen without agreeing (UC-05); look up and withdraw a consent (UC-06).
- States to cover: empty (no consent given, every switch off), error (consent was not saved, the switches keep their position and nothing counts as agreed), cancel (goes back without agreeing), re-entry (returns from the privacy policy, or later to withdraw). [assumption]
- Trust triggers: passing on data is a separate question and off at first (L-05, L-07); recipients are named, AI services included [assumption].
- Distrust triggers: consent switched on in advance (L-06); a consent screen without a way back (L-05).
- Copy tone: factual and complete, no reassurance in place of information. [assumption]
- Anti-goals: one switch for several consents [assumption]; being stuck on a consent screen (L-05).

## Restarting after a break or injury
- Context: was active, stopped because of an injury or for other reasons, and finds the second beginning discouraging. L-08
- Top tasks: set up a start that fits the present condition (UC-07); state an injury or limitation (UC-08); carry on after weeks without training (UC-09).
- States to cover: empty (first week without a history, not shown as a deficit), error (a stated limitation was not saved, the app says so before it builds a plan), cancel (leaves setup when unsure about an answer), re-entry (returns after weeks without training and continues from today). [assumption]
- Trust triggers: a visibly lighter first week (L-08) [expert review]; the app says how a limitation changes the plan [assumption].
- Distrust triggers: goals from before the break, missed days shown as failures. L-08
- Copy tone: calm and matter-of-fact, no reproach and no pep talk. [assumption]
- Anti-goals: being measured against the time before the break. L-08
