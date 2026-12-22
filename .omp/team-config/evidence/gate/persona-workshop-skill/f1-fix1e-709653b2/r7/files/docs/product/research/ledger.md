# Evidence ledger

Every persona fact, use case and requirement in `docs/product/` cites an entry here by its `L-NN` id. Ids are never reused. Sources are limited to the ones the owner allowed for this pass (see `notes.md`).

## L-01
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: People who work late or rotating shifts report that one cancelled dinner throws the whole weekly plan out of step. Afterwards they either rearrange the remaining recipes themselves or give up on the plan until the next week starts.
- Claim: A weekly meal plan has to absorb a dropped or moved meal without the user rebuilding the week; otherwise irregular working hours end the plan within days.

## L-02
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: The same group describes the shopping list running out of sync once a meal is dropped: it still lists ingredients for meals that will not be cooked, and nobody tells them which bought items are now left over, so food ends up in the bin.
- Claim: A change to the plan has to update the shopping list and point out what was already bought and is now unused.

## L-03
- Kind: published
- URL: http://127.0.0.1:62346/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Replanning after a missed dinner goes along with more discarded fresh food (survey, association only), so a replanning flow has to work with the groceries already in the house.

## L-04
- Kind: published
- URL: http://127.0.0.1:62346/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: An updated shopping list after each plan change goes along with less food waste (self-reported).

## L-05
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people say they uninstall a health or nutrition app as soon as they find data sharing with third parties already switched on for them. They trust only apps that ask about sharing as its own question and keep it off until they turn it on.
- Claim: Sharing health data must be a separate opt-in that starts switched off; a pre-set consent loses this user at once.

## L-06
- Kind: published
- URL: http://127.0.0.1:62346/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent that is on by default makes most surveyed users say they would stop using the app (stated intent, not observed behaviour).

## L-07
- Kind: published
- URL: http://127.0.0.1:62346/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts switched off goes along with higher reported trust.

## L-08
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: People coming back after an injury (ankle, back) or several weeks without training find the restart harder than their very first start. Being greeted by their former targets and a record of missed days made at least one of them give up again quickly; what they ask for is a plan sized to their present condition with an easy opening week, without the break counted against them.
- Claim: Re-entry after a break needs a fresh starting point based on the current condition, a reduced first week, and no emphasis on missed days.
