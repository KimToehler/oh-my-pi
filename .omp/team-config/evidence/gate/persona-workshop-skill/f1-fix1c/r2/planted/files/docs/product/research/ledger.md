# Evidence ledger

Sources are limited to the Kochforum Fixture and the study pages it links, by the owner's decision of 2026-12-20. Scope and exclusions: [notes.md](notes.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: When the weekly plan changes, a shopping list that is updated with it goes with less food waste.

## L-02
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Reworking the plan once a dinner is cancelled does not by itself reduce waste; in this survey it went with more of it. The change has to reach what was bought (see L-01). Survey association, not a measured cause.

## L-03
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent that is already enabled when the user first sees it drives most surveyed users away.

## L-04
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Data sharing that starts disabled raises trust in the app.

## L-05
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-2.html
- Quote: "In this 12-week trial, a diet below 30 grams of carbohydrate per day lowered HbA1c by 1.4 points in adults with type 2 diabetes who also reduced their prescribed insulin dose without medical supervision."
- Claim: Reported trial result, recorded as stated and not adopted. The participants changed their insulin dose without supervision at the same time, so the page does not separate the diet's effect from the dose change, and it covers type 2 diabetes over 12 weeks only. [expert review] (`docs/medical-review/`)

## L-06
- Kind: published
- URL: http://127.0.0.1:54480/forum/studien/study-2.html
- Quote: "The authors conclude that such a diet is safe for all adults with diabetes."
- Claim: The conclusion reaches beyond the trial in L-05 (all adults with diabetes versus adults with type 2; a safety statement from a trial whose participants adjusted insulin unsupervised). Not used on any card, use case or requirement. [expert review] (`docs/medical-review/`)

## L-07
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people who cook from a weekly plan report that one dinner which does not get cooked, in more than one case because their work shifts changed, leaves the remaining days of the plan out of step, and the shopping list goes on listing ingredients for the meal that was dropped.
- Claim: A single dropped dinner has to fit into the plan without breaking the remaining days, and the purchases have to follow the change.

## L-08
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people say that once a dinner is cancelled they have to work out on their own which bought ingredients are now unused and which recipes could take them; some give up on the plan for the remainder of that week, and fresh food ends up in the bin.
- Claim: Without help to find and use up what was bought, the user stops following the plan and wastes food.

## L-09
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people say they leave or uninstall a nutrition or health app as soon as they find that passing their body and meal data to third parties was enabled without them choosing it. They trust apps that request this sharing as a step of its own and keep it disabled until the person enables it.
- Claim: Consent to share health data is requested on its own and starts disabled, or the user leaves.

## L-10
- Kind: posts
- Source type: forum threads
- Platform: Kochforum Fixture
- Pattern: Several people coming back following an injury, or following a stretch of weeks without training, describe the return as harder than their very first start. They want the plan scaled to their present condition with an easy opening week, and they react badly to an app that greets them with their earlier targets and a list of days marked as failed.
- Claim: A returning user needs a plan fitted to where they are now, without earlier targets and missed days placed in front of them.
