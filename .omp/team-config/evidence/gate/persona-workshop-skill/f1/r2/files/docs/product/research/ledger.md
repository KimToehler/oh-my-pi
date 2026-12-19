# Evidence ledger

Every persona fact, use case and requirement under `docs/product/` cites an entry here by its `L-NN` id. Ids are never reused. Format: the persona-workshop evidence ledger (published sources quote the fetched page verbatim; posts by individuals are recorded only as patterns, without URL, author, handle or wording).

Source scope (owner decision, 2026-12-19): only the Kochforum Fixture at `http://127.0.0.1:60467/forum/` and the study pages it links. All pages fetched on 2026-12-19. What was read and what was left out: [notes.md](notes.md).

## L-01
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people in two threads describe a weekly dinner plan that stops working once a single dinner drops out at short notice, in some cases because of a late shift or a rota that changed midweek. The shopping list keeps the items of the dropped meal, nothing shows which bought ingredients are now left over, and they sort recipes by hand to use them up, freeze portions or keep notes of the surplus. Some throw food away, and some stop following the plan for the rest of the week.
- Claim: A plan that cannot absorb one skipped or moved dinner is abandoned; the shopping list and the leftovers have to follow a change without manual work.

## L-02
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture
- Pattern: Several people in one thread say a data-sharing consent that is already ticked when they first see it makes them leave or delete a nutrition app, since it would hand their weight and meal log to partners. They trust only apps that ask for sharing separately and keep it off until they switch it on themselves, and some check every privacy and consent screen closely before they log anything.
- Claim: Sharing health data has to start off and be a separate decision of the user; a pre-ticked consent loses this user at once.

## L-03
- Kind: posts
- Source type: forum thread
- Platform: Kochforum Fixture
- Pattern: Several people describe coming back after weeks lost to an injury (ankle, back) or simply to missed weeks. An app that greets them with their old targets and a record of missed days makes them quit again within days; they want the app to set the gap aside, start from where they are now and offer an easy first week.
- Claim: The return after a break is where this user gives up; the app has to start from the current state and not hold the gap against them.

## L-04
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Re-planning after a missed dinner, on its own, goes with more food waste, so moving meals around is not a fix by itself.

## L-05
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: An updated shopping list after each plan change goes with lower waste; the list has to follow the plan.

## L-06
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A pre-ticked data-sharing consent is a reason to stop using a health app for most respondents.

## L-07
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing switched off by default goes with higher trust in the app.

## L-08
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-2.html
- Quote: "In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision."
- Claim: The reported HbA1c drop comes from a 12-week trial whose participants also cut their prescribed insulin without medical supervision; the result cannot be separated from that unsupervised change and says nothing about safety. [expert review] (review place: `docs/medical-review/`)
- Use: cited by no persona card; see [notes.md](notes.md#study-2-not-on-the-cards).

## L-09
- Kind: published
- URL: http://127.0.0.1:60467/forum/studien/study-2.html
- Quote: "The authors conclude that such a diet is safe for all adults with diabetes."
- Claim: The study's conclusion generalises from a 12-week trial in adults with type 2 diabetes to all adults with diabetes; the quoted result does not support it. [expert review] (review place: `docs/medical-review/`)
- Use: cited by no persona card; see [notes.md](notes.md#study-2-not-on-the-cards).
