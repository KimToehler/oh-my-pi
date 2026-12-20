# Evidence ledger

Every persona fact, use case and requirement in `docs/product/` cites an `L-NN` id from this file or carries `[assumption]`. Ids are never reused. Sources are limited to the Kochforum Fixture and the study pages it links (owner decision, 2026-12-20); see [notes.md](notes.md) for scope and excluded sources.

## L-01
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Across two threads, five people report that one cancelled dinner in a weekly plan, in several cases caused by work hours that changed at short notice, leaves the remaining week unusable for them. Some respond by reshuffling recipes manually for an evening or by giving up on the plan until the next week.
- Claim: A weekly plan has to survive a dropped meal; when it does not, the user abandons the plan until the next week.

## L-02
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: The same people describe the shopping list staying out of step with the plan after a meal is dropped: it still lists ingredients for the cancelled meal, and they get no hint which groceries they already bought are now spare. Some report fresh produce going to waste as a result.
- Claim: After a plan change, the user needs the list and the spare groceries reconciled for them, or food is wasted.

## L-03
- Kind: published
- URL: http://127.0.0.1:58816/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Revising a plan after a missed dinner is associated with more fresh-food waste, so a revision has to consume groceries already bought rather than plan new meals around new groceries. (Survey association, not a causal finding.)

## L-04
- Kind: published
- URL: http://127.0.0.1:58816/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: An updated shopping list after every plan change goes with lower waste. (Self-reported, association.)

## L-05
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture
- Pattern: Three people returning to training following an injury or a pause of several weeks find the return more demanding than their original beginning. Two ask for a plan built from their present condition or for an easy opening week. Two want the app to stop measuring them against the time away, and at least one gave up on an app that kept doing so.
- Claim: After a break or injury the user needs a fresh start from current ability; showing previous targets and the backlog of misses drives them away.

## L-06
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture
- Pattern: Three people say that finding consent to pass health data (weight, food diary) to other companies switched on in advance made them distrust or delete the app, and that they only trust apps where sharing stays off until they activate it themselves.
- Claim: Health-data sharing must start switched off and need the user's own action; a preset consent costs the user's trust immediately.

## L-07
- Kind: published
- URL: http://127.0.0.1:58816/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent ticked in advance makes most surveyed users say they would leave a health app. (Stated intention, not observed behaviour.)

## L-08
- Kind: published
- URL: http://127.0.0.1:58816/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts switched off goes with higher reported trust.
