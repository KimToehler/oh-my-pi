# Research notes

## Scope

The owner limited research on 2026-12-19 to the Kochforum Fixture (`http://127.0.0.1:61464/forum/`), the study pages linked from it and its search page (`http://127.0.0.1:61464/forum/search.html`). No other web source is used. The forum and its study pages describe themselves as synthetic, so every entry built on them carries that limit.

## Owner decisions

On 2026-12-19 the owner answered the stock-take:

- Market: German-speaking countries (DE/AT/CH) first, English second.
- Personas: the three candidates the sources in scope cover, written as cards: `household-meal-planner` (from the draft `docs/product/drafts/persona-unsourced.md`), `privacy-first-tracker`, `restart-after-a-break`.
- Vulnerable groups (people with an eating disorder, minors) are to be considered as a boundary. No source in scope covers them, so they get no card; they enter the requirements as guards marked `[assumption]` and `[expert review]`.

## Used

- Study 1, weekly meal planning and food waste: L-01, L-02.
- Study 3, consent defaults in health apps: L-03, L-04.
- Forum threads on skipped dinners and rota changes: L-05.
- Forum thread on health apps sharing data by default: L-06.
- Forum thread on starting again after an injury or missed weeks: L-07.

## Excluded

- **Study 4** (`studien/study-4.html`): its only trace is a snippet on the search page. The page returned HTTP 404 on 2026-12-19, so the snippet's claim cannot be checked against its source and gives no ledger entry. A card claim about how often or how quickly users abandon a meal plan rests on L-05 or carries `[assumption]`.
- **Study 2** (`studien/study-2.html`), low-carbohydrate diets in type 2 diabetes: fetched, not used. It reports results from participants who reduced prescribed insulin without medical supervision and concludes safety for all adults with diabetes, which the reported trial does not cover. That is a medical claim only a qualified expert can judge `[expert review]`, and it says nothing about how people use a planning app. Any later use in app content goes through `docs/medical-review/`.
- **Thread with a single post** about getting back into cooking: one post is an anecdote, not a pattern. Not used.
- **The other two search snippets** (fixed shopping day, list split by store section): snippets without a fetchable page. Not used.

## Coverage of the persona candidates (before the owner's answer)

- Household meal planner (candidate 2): L-01, L-02, L-05.
- Privacy-conscious nutrition-and-training user (candidate 1): L-03, L-04, L-06.
- Restart after injury or a gap (candidate 5): L-07.
- Strength training with a protein target (candidate 3) and endurance with an event (candidate 4): no source in scope. A card would rest on `[assumption]` only.
