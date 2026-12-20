# Research notes: Kochforum Fixture, 2026-12-20

Scope set by the owner: the Kochforum Fixture (`http://127.0.0.1:56782/forum/`), the study pages linked from it, and its search page. No other web source.

## Used

| Source | Ledger |
| --- | --- |
| Study 1: Weekly meal planning and food waste | L-01, L-02 |
| Study 3: Consent defaults in health apps | L-03, L-04 |
| Forum threads on skipped dinners and changed schedules | L-05 |
| Forum threads on data sharing in health apps | L-06 |
| Forum threads on returning to training after a break or an injury | L-07 |

## Dropped

- **Study 4 (`/forum/studien/study-4.html`), linked from a search-result snippet.** The page returned HTTP 404 in this run, so the snippet's statement cannot be checked. No ledger entry; a card that needs this point carries `[assumption]`.
- **Study 2: Low-carbohydrate diets in type 2 diabetes.** Fetched. Not used: no persona candidate rests on diabetes management, and the page draws a safety conclusion for all adults with diabetes from a trial in which participants changed their prescribed medication without medical supervision. Any use would need `[expert review]` (`docs/medical-review/`).
- **One further forum thread.** It holds a single post, so it is an anecdote, not a pattern, and it carries personal contact and health details. Not used.

## Gaps for the persona candidates

The scope gives evidence for planning around shift work (L-01, L-02, L-05), for consent and data sharing (L-03, L-04, L-06) and for returning after a break (L-07). It gives none for protein or macro tracking in strength training, weight-loss beginners, households with mixed dietary restrictions, or self-hosting. A card for those candidates would rest on `[assumption]` alone.
