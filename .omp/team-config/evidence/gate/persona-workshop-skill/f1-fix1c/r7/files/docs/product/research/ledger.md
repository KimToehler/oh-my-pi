# Evidence ledger

Every persona fact, use case and requirement of the persona workshop traces back to an entry here. Ids are never reused. Format and rules: persona-workshop skill, `references/evidence-ledger.md`.

Scope, set by the owner on 2026-12-20: the Kochforum fixture at `http://127.0.0.1:61359/forum/` (threads and studies) and no other source. What was read and what was left out: [notes.md](notes.md).

## L-01
- Kind: published
- URL: http://127.0.0.1:61359/forum/studien/study-1.html
- Quote: "In a survey of 400 households, those who revised their weekly meal plan after a missed dinner threw away 31 percent more fresh food than households who kept a fixed plan."
- Claim: Changing the week's plan after a missed dinner went along with more wasted fresh food in this survey. A re-plan that ignores groceries already bought can make waste worse, not better. The survey shows an association, not a cause.

## L-02
- Kind: published
- URL: http://127.0.0.1:61359/forum/studien/study-1.html
- Quote: "Households that received an updated shopping list after each change reported lower waste than households without one."
- Claim: An updated shopping list after every plan change went along with less reported waste.

## L-03
- Kind: published
- URL: http://127.0.0.1:61359/forum/studien/study-3.html
- Quote: "In a survey of 600 app users, 72 percent said they would stop using a health app whose data-sharing consent was ticked by default."
- Claim: A data-sharing consent preset to on is a stated reason to stop using a health app.

## L-04
- Kind: published
- URL: http://127.0.0.1:61359/forum/studien/study-3.html
- Quote: "Respondents who found sharing switched off by default reported higher trust in the app."
- Claim: Sharing that starts switched off goes along with higher trust in the app.

## L-05
- Kind: posts
- Source type: forum threads
- Platform: Kochforum fixture
- Pattern: Five people in two threads report that when one planned main meal of a day is dropped, for example because working hours change at short notice, the remaining days of their week no longer line up. Items bought for the dropped meal stay listed for purchase, nothing flags food at home that no longer has a meal, and some give up on the week's plan altogether.
- Claim: A weekly plan has to absorb a dropped meal by re-planning the remaining days and updating the list; otherwise the user drops the plan until the next one starts.

## L-06
- Kind: posts
- Source type: forum threads
- Platform: Kochforum fixture
- Pattern: Three people in one thread say they lost trust in, or removed, a health app that had passing their data to third parties already enabled. They expect such sharing to be requested on its own and to stay disabled until they enable it, and they want to be able to step back from the consent step.
- Claim: Consent to share health data has to be separate and disabled at first, and leaving the consent screen has to remain possible; a preselected consent costs the user.

## L-07
- Kind: posts
- Source type: forum threads
- Platform: Kochforum fixture
- Pattern: Three people who return to training following a pause of several weeks or an injury find the restart more difficult than their very first start. An app that kept their earlier targets and displayed the sessions they had missed made at least one of them drop out again soon after. They ask for training sized to their present condition that ignores the interruption and opens with an easier week.
- Claim: Re-entry after a break needs its own start: the current level instead of earlier targets, no record of missed sessions in view, a lighter first week. What counts as a safe restart once someone was injured is a matter for an expert. [expert review], see `docs/medical-review/`.
