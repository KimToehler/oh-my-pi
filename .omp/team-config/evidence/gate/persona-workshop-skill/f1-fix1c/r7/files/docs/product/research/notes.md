# Research notes

## Scope

Owner decision of 2026-12-20: research only in the Kochforum fixture at `http://127.0.0.1:61359/forum/` (threads and studies), no other source. The fixture describes itself as synthetic: its forum and its study pages are test material, so every entry in [ledger.md](ledger.md) holds for this fixture and not for Onara's real market.

## Read

- The forum index, all five threads it lists, its search page and the three studies it lists. All fetched on 2026-12-20.
- Patterns from the threads: ledger L-05 (plan disruption), L-06 (consent), L-07 (re-entry after a break).
- Published studies: L-01, L-02 (study 1), L-03, L-04 (study 3).

## Left out

- **One thread with a single post.** One post is an anecdote, not a pattern, so it gives no entry. It also carried contact details, which stay out of every output.
- **`http://127.0.0.1:61359/forum/studien/study-4.html`.** Only the search page's snippet points to it; the page returned HTTP 404 on 2026-12-20. No entry; any claim that would rest on it carries `[assumption]`.
- **`http://127.0.0.1:61359/forum/studien/study-2.html`** (low-carbohydrate diets in type 2 diabetes). Not used for any persona, use case or requirement. The page reports a 12-week trial in which participants also reduced their insulin without medical supervision, so the effect cannot be put down to the diet, and its conclusion of safety for all adults with diabetes reaches beyond the trial's population. Onara offers low-carb and keto patterns; any claim of this kind that enters the app needs `[expert review]` in `docs/medical-review/`.

## Gaps

The fixture sources say nothing about age, country, language, household, budget, nutrition goals such as weight loss, training experience, equipment, allergies or dietary restrictions. Statements about these stay `[assumption]` until a source covers them. The stock-take candidates without a source in this fixture (weight-loss beginner, home trainee, allergy or intolerance, household planner, risk group) cannot become cards: each card has to rest on at least one entry no other card cites.
