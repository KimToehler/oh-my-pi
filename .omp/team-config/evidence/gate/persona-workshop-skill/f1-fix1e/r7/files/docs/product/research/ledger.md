# Evidence ledger

Every persona fact, use case, requirement and walkthrough finding in `docs/product/` traces back to an entry here or carries `[assumption]`. Ids are never reused. Method, scope and the sources left out: [notes.md](notes.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:58271/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A health app whose consent to share data arrives already switched on loses most of the users surveyed; every sharing consent has to start switched off.

## L-02
- Kind: published
- URL: http://127.0.0.1:58271/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts switched off is associated with higher stated trust in the app (survey, self-reported).

## L-03
- Kind: published
- URL: http://127.0.0.1:58271/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: When the grocery list follows each change to the meal plan, households report less wasted food.

## L-04
- Kind: published
- URL: http://127.0.0.1:58271/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Reworking the week after a dinner that did not happen goes together with more thrown-away fresh food; a plan change that leaves the bought ingredients unaccounted for has a cost (survey, association only, no cause shown).

## L-05
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: Across two threads, several people whose working hours shift from week to week report that one evening meal not cooked as planned puts the remaining days out of step. The grocery list still holds what the dropped meals needed, nothing points them to the spare ingredients, and they end up rearranging the week by hand or giving up on it until the next one.
- Claim: For people with irregular working hours a weekly plan has to absorb a dropped meal, including the ingredients already bought; plans which assume every evening goes as intended get abandoned.

## L-06
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: Several people in one thread distrust or uninstall a nutrition or health app as soon as they find its permission to pass body and meal data to third parties already enabled before they did anything. They expect every permission to share to be a question of its own that stays disabled unless they enable it, and one also objects to a consent page without a route back.
- Claim: Users who care about their health data judge an app by its consent page: anything enabled in advance, bundled consents or a page with no way back end their trust before the app is used.

## L-07
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: Several people in one thread who resume training after being hurt or after a long pause find getting going again more difficult than their very first start. An app that still holds their earlier goals and presents the missed days as failures drives them off once more after a few days; they want the plan to begin from their present condition with a lighter opening week.
- Claim: A returning user needs onara to start from their current state, not from targets set before the break, and not to show the break as a record of failure.
