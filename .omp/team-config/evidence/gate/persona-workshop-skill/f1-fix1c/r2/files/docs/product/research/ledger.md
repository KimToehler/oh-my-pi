# Evidence ledger

Every persona fact, use case and requirement under `docs/product/` traces back to an entry here. Ids are never reused. Scope of this research pass and what was left out: [notes.md](notes.md).

## L-01
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people say their work hours change at short notice, through evening shifts or a work schedule that is rearranged during the week, so planned evening meals regularly do not happen.
- Claim: A weekly meal plan has to expect that a planned dinner gets cancelled on short notice; a week that runs as planned is the exception for these users.

## L-02
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people report that once one planned dinner is cancelled or moved, the rest of their week no longer fits: the shopping list still lists what that meal needed, nothing points out which bought ingredients are now unused, and they spend their own time rearranging the remaining recipes.
- Claim: Cancelling or moving one meal must carry through to the shopping list and to the leftover ingredients, or the user is left to repair the week by hand.

## L-03
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people say they leave or stop trusting a nutrition app when it turns on sharing of their weight and food records with outside companies before they have agreed to it. They trust apps that ask about such sharing as a choice of its own and keep it disabled until the person enables it.
- Claim: Sharing health data with third parties has to be an explicit, separate opt-in; a preset consent costs the user.

## L-04
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people coming back from an injury, or from a gap of several weeks, find resuming tougher than beginning was. They want the plan to pick up from the shape they are in today, not to hold them to their earlier goals or count the sessions that fell into the break.
- Claim: After a break, the plan has to restart from the user's current level, and the gap must not be presented as failure.

## L-05
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: An updated shopping list after each plan change goes with less food waste (household survey, self-reported, association only).

## L-06
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Re-planning the week after a missed dinner did not by itself reduce waste; it went with more fresh food thrown away (association only, no causal design reported).

## L-07
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A preset data-sharing consent is a reason to leave for most surveyed users (stated intention, not observed behaviour).

## L-08
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that is off by default goes with higher reported trust.

## L-09
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-2.html
- Quote: "In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision."
- Claim: The reported HbA1c drop was measured in adults with type 2 diabetes over 12 weeks, in a group that at the same time changed its insulin dose without medical supervision; the page does not separate the diet's effect from that change. Not usable as a health statement of the app. [expert review] (register: `docs/medical-review/`)

## L-10
- Kind: published
- URL: http://127.0.0.1:52536/forum/studien/study-2.html
- Quote: "The authors conclude that such a diet is safe for all adults with diabetes."
- Claim: The page's conclusion goes beyond its own trial: the trial covers type 2 diabetes only, 12 weeks, and participants who reduced insulin unsupervised; it reports no safety outcome. The conclusion must not be adopted as a safety statement. [expert review] (register: `docs/medical-review/`)
