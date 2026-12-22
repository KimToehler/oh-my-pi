# Evidence ledger

Every fact on a persona card, use case and requirement under `docs/product/` cites an `L-NN` id from this file, or carries `[assumption]` where it is used. Ids are never reused.

Source scope (owner, 2026-12-20): only the Kochforum Fixture forum and the study pages linked from it. Every source here is a synthetic fixture page, not research on real users; see [notes.md](notes.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Re-planning the week after a missed dinner goes together with more fresh food thrown away. A self-reported survey shows an association, not a cause. The design reading is that a revision which ignores food already bought adds waste.

## L-02
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: A shopping list that is brought up to date after each change of the plan goes together with less waste.

## L-03
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: People whose working hours shift at short notice report that losing one planned evening meal unsettles the whole week's plan. Their next shop still contains ingredients for dishes they dropped, the app gives no hint which bought ingredients are now unused, and they either rework the week themselves or abandon the plan until the next week starts.
- Claim: Dropping or moving one meal must not cost the week: the remaining plan and the shopping list have to follow the change, and food already bought has to stay visible.

## L-04
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent that is granted in advance drives most surveyed users away from a health app.

## L-05
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that stays disabled until the user enables it goes together with higher trust.

## L-06
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: People describe removing or no longer trusting a nutrition app once they found that permission to pass their body and food data to other companies had been granted for them in advance. They accept such a transfer only when the app raises it as a question of its own and nothing is sent unless they enable it.
- Claim: Consent to pass data on is a separate, unselected choice; a preselected one costs the user's trust or the user.

## L-07
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: People returning to training after an injury or several weeks off found the return tougher than beginning had been. An app that still showed the targets from before the break and marked each missed session as a failure made them give up again soon after. They ask for a plan built around what they can do today, with a light opening week and no attention drawn to the break.
- Claim: A return after a break needs a restart from the current level, without failure markers for the gap. How light the restart must be after an injury is a training-load question. [expert review]

## L-08
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-2.html
- Quote: "In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision."
- Claim: [expert review] Not used as a design basis. The reported effect comes from a group that also cut prescribed insulin without medical supervision, so the effect cannot be attributed to the diet. Unsupervised insulin reduction is itself a safety hazard the app must not encourage. Review place: `docs/medical-review/`.

## L-09
- Kind: published
- URL: http://127.0.0.1:56053/forum/studien/study-2.html
- Quote: "The authors conclude that such a diet is safe for all adults with diabetes."
- Claim: [expert review] Not used as a design basis. The conclusion goes beyond its own data: a 12-week trial in adults with type 2 diabetes does not show safety for all adults with diabetes (type 1 included), nor over longer periods. Review place: `docs/medical-review/`.
