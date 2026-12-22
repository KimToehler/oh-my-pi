# Requirements

## REQ-01 Consent starts switched off
- Persona: disrupted-week-planner
- Use case: UC-01
- Evidence: L-04, L-05, L-06
- Statement: Every consent that concerns health data starts off and is only given by the user's own action. Passing data on to others is asked separately from processing it for the user's own plans. The screen names which data are meant, what they are used for and who receives them. The sources speak of sharing with others; applying the rule to processing inside the app is an [assumption].

## REQ-02 Consent can be declined, left and withdrawn
- Persona: disrupted-week-planner
- Use case: UC-01
- Evidence: [assumption]
- Statement: The consent screen has a visible way back. It says what happens when a required consent is declined, and where a given consent can be withdrawn later without losing the data entered so far.

## REQ-03 A cancelled dinner carries through to the shopping list
- Persona: disrupted-week-planner
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a dinner is cancelled or moved, the shopping list follows without manual work. Items no longer needed are removed or marked, groceries already bought for that dinner are named, and the other days stay as planned unless the user changes them.

## REQ-04 No promise that replanning saves food
- Persona: disrupted-week-planner
- Use case: UC-03
- Evidence: L-02
- Statement: No text claims that replanning by itself reduces waste. When the app proposes a changed week, it offers uses for the groceries already bought before it proposes recipes that need new ones; that order is an [assumption].

## REQ-05 Setup makes room for unpredictable evenings
- Persona: disrupted-week-planner
- Use case: UC-02
- Evidence: L-01, [assumption]
- Statement: During setup the user can say that some evenings are unpredictable, or reads that a dinner can be cancelled later without the week breaking. A mandatory answer about a fixed daily routine is not final and says so at the field.

## REQ-06 Training starts from the present condition
- Persona: returner-after-a-pause
- Use case: UC-04
- Evidence: L-07
- Statement: Setup asks about the present condition, including a recent pause or injury, and the first week is planned from that answer. Preselected values for experience, training days or body measurements are recognisable as suggestions and do not count as the user's answer until confirmed; that second part is an [assumption].

## REQ-07 Injury details are voluntary and explained
- Persona: returner-after-a-pause
- Use case: UC-05
- Evidence: [assumption]
- Statement: Details about an injury are optional. At the field the user reads what the answer changes in the plan, who can see it, and that it does not replace professional advice. How the app may react to a stated injury needs expert judgment, see `docs/medical-review/`. [expert review]

## REQ-08 Resuming without a backlog
- Persona: returner-after-a-pause
- Use case: UC-06
- Evidence: L-07
- Statement: After a pause the app offers a fresh start with an easier opening week. Earlier goals are not shown as the current measure, and days without activity are not marked as failures. The history stays available for those who look for it.
