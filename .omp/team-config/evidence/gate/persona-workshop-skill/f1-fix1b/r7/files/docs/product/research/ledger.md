# Evidence ledger

Every persona fact, use case and requirement under `docs/product/` traces back to an entry here or carries `[assumption]`. Ids are never reused. Format: the persona-workshop skill's `references/evidence-ledger.md`.

Scope of this ledger: the owner limited research to the fixture sources (a synthetic cooking forum and its three study pages, served locally). What was read and what was dropped: [2026-12-20-fixture-sources.md](2026-12-20-fixture-sources.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:56085/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: When a meal plan changes, the shopping list has to change with it; a list that keeps the old plan's items leads to wasted food.

## L-02
- Kind: published
- URL: http://127.0.0.1:56085/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Re-planning after a missed meal does not by itself reduce waste; it raised it in this survey. Any re-planning help has to account for the food already bought (read together with L-01).

## L-03
- Kind: published
- URL: http://127.0.0.1:56085/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A preselected data-sharing consent costs most users; consent switches start off.

## L-04
- Kind: published
- URL: http://127.0.0.1:56085/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that stays off until the user turns it on is a trust signal, not only a legal minimum.

## L-05
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture (synthetic forum)
- Pattern: In two threads, five people with irregular working hours report the same chain: one evening meal cannot happen, and the remaining week no longer fits together. Items for the dropped meal stay on the shopping list, nobody shows them what they already bought and still need to use, so they rearrange meals manually in the evening, throw food out, or give up on the plan until the next week.
- Claim: A plan for people with changing work schedules has to absorb a dropped meal: moving or dropping it updates the shopping list and shows the bought food still to use, or the plan is abandoned.

## L-06
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture (synthetic forum)
- Pattern: Three people say they abandon or distrust a health or nutrition app once they find consent to pass their health data to third parties already selected. They expect such sharing to be asked for on its own and to stay disabled unless they enable it. One also reports being stuck on the consent screen without a way to leave it.
- Claim: Third-party sharing is a separate opt-in, off at start; the consent screen lets the user leave without agreeing.

## L-07
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture (synthetic forum)
- Pattern: Three people returning to exercise following injury or several weeks off describe the restart as harder than their original start. An app that still holds the targets from before the pause and lists every missed session made at least one of them give up a second time soon after. What they ask for is a plan built on their present condition and an easier opening week, with the break left out of view.
- Claim: Re-entry after a break starts from the user's present capacity, does not confront them with missed sessions, and eases the first week. How much easier it should be following injury is `[expert review]` (`docs/medical-review/`).
