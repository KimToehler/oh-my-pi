# Evidence ledger

Every persona fact, use case and requirement in `docs/product/` traces back to an entry here or carries `[assumption]`. Ids are never reused. Scope of this pass and the sources left out: [notes.md](notes.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:54403/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: When the meal plan changes, the shopping list has to change with it; a list that keeps the old plan leads to food bought for nothing.

## L-02
- Kind: published
- URL: http://127.0.0.1:54403/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Reworking the week after a missed dinner is where fresh food gets wasted, so the rework has to take the groceries already bought into account.

## L-03
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture forum
- Pattern: Across several posts in two threads, people who work shifts report that a single dropped dinner, caused by a shift ending late or a changed duty roster, unravels the remainder of their weekly plan. The list of things to buy is not adjusted and still contains items that only the dropped dinner needed, and they cannot see which groceries are now spare. They either spend time rearranging the remaining recipes manually or abandon the plan until the following week.
- Claim: A weekly plan has to absorb one dropped dinner: dropping or moving a meal must adjust the shopping list and show what is now spare, or the user stops following the plan for the week.

## L-04
- Kind: published
- URL: http://127.0.0.1:54403/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent that starts enabled drives users away from a health app.

## L-05
- Kind: published
- URL: http://127.0.0.1:54403/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts disabled raises trust in a health app.

## L-06
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture forum
- Pattern: Several people in one thread say they uninstall or stop trusting a nutrition app once they find a preselected checkbox that would pass their body weight and eating records to other companies. They expect the app to raise sharing as a question of its own and to keep it disabled unless they turn it on.
- Claim: Sharing health data has to start disabled and be asked for separately, enabled only by the user's own action.

## L-07
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture forum
- Pattern: Several people coming back following an injury, or once several weeks went by without logging, found the second start more difficult than the first. Being shown the targets from before the break next to a record of failed days made them give up again soon. What they asked for was a plan built from their current state, with an easy opening week, that does not dwell on the time away.
- Claim: A restart after a break has to set targets from the user's present state and must not present the missed days as failures. Training load after an injury: [expert review] (`docs/medical-review/`).
