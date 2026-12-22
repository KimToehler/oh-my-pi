# Evidence ledger

Every persona fact, use case and requirement in `docs/product/` traces back to an entry here. Ids are never reused. Sources are limited to the owner's fixture sources (the synthetic "Kochforum Fixture" forum and its study pages), as decided on 2026-12-20; see [notes.md](notes.md) for what was read and what was left out.

## L-01
- Kind: published
- URL: http://127.0.0.1:58817/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Changing a weekly plan after a meal drops out goes along with more wasted fresh food, so a plan change is a moment the app has to support rather than leave to the user.

## L-02
- Kind: published
- URL: http://127.0.0.1:58817/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: When the plan changes, the shopping list has to follow the change; an updated list goes along with less waste.

## L-03
- Kind: published
- URL: http://127.0.0.1:58817/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent that starts switched on drives most respondents away from a health app.

## L-04
- Kind: published
- URL: http://127.0.0.1:58817/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts switched off raises trust in a health app.

## L-05
- Kind: posts
- Source type: forum threads (two threads, five posters)
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: People with irregular working hours, such as late shifts or a roster that changes during the week, report that once a single evening meal is cancelled, the remaining days of their weekly plan no longer fit. Their list of groceries goes on requesting ingredients for the cancelled meal, nothing shows which bought items are now spare, and they either rearrange the remaining recipes manually or give up on the plan until the next week begins.
- Claim: Dropping one meal has to leave a usable plan and a corrected shopping list, and the app has to show what is spare; otherwise the user stops following the plan.

## L-06
- Kind: posts
- Source type: forum thread (one thread, three posters)
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: Several people say a nutrition or health app that pre-selects passing their body and meal data to third parties loses them, in one case by being uninstalled at once. One also found no back step on that consent screen. They trust apps that request each kind of sharing on its own and start with sharing disabled, waiting for the user's own action.
- Claim: Sharing consent has to start disabled, be asked for separately, and the consent screen has to offer a way back.

## L-07
- Kind: posts
- Source type: forum thread (one thread, three posters)
- Platform: Kochforum Fixture (synthetic test forum)
- Pattern: People returning to training after being injured or after several weeks off describe the comeback as more daunting than their original beginning. Being shown their previous goals together with a record of missed sessions made at least one of them give up once more within days. They want training to resume from their present condition with an easy opening week instead of picking up the earlier plan.
- Claim: A return after a gap or an injury has to begin from the user's current state, without a backlog of misses, and with a deliberately light first week.
