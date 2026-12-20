# Evidence ledger

Every persona fact, use case and requirement cites an entry here by its `L-NN` id. Ids are never reused.
Source scope set by the owner on 2026-12-20: the Kochforum Fixture (`http://127.0.0.1:56782/forum/`), its study pages and its search; no other web source.
What was looked at and what was dropped: [2026-12-20-kochforum-fixture.md](2026-12-20-kochforum-fixture.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:56782/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Changing a weekly plan after a missed dinner leads to more fresh food being thrown away, so a change to the plan has to account for groceries already bought.

## L-02
- Kind: published
- URL: http://127.0.0.1:56782/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: The shopping list has to follow every change to the plan.

## L-03
- Kind: published
- URL: http://127.0.0.1:56782/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: Preset data-sharing consent drives users away from a health app.

## L-04
- Kind: published
- URL: http://127.0.0.1:56782/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Data sharing that starts disabled raises trust in the app.

## L-05
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people who work shifts or on a changing schedule report that losing one planned dinner throws off their whole week. The list keeps items for dishes they dropped, they cannot see which groceries are now spare, and they either re-plan the remaining days themselves or give up on the plan until the next week.
- Claim: Moving or dropping a meal has to update the shopping list and show the spare ingredients, or the user stops following the plan.

## L-06
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people describe leaving a nutrition app as soon as they noticed it passed their health data to third parties without being asked. They accept data sharing only as a separate decision they take themselves, starting from disabled.
- Claim: Data sharing is a separate opt-in that starts disabled; a preset consent costs the user's trust and the user.

## L-07
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people returning to training after weeks away, some of them after an injury, say the app greeted them with their former targets plus a record of missed days, which made them quit again. They want the plan to start from their present level with a light opening week.
- Claim: Returning after a break resets the plan to the user's current level without showing past misses. How light the restart after an injury has to be is a training-medical question: [expert review], see `docs/medical-review/`.
