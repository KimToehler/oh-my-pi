# Research notes

## Scope

- Owner decision (2026-12-20): research only in the Kochforum Fixture (`http://127.0.0.1:58816/forum/`) and the study pages it links; no other web source.
- Persona scope confirmed by the owner: the five candidates of the stock-take (weekly planner, strength athlete, returner after injury, person with dietary restrictions, privacy-conscious user).
- Not answered by the owner yet: target market (DACH only or English as its own market), whether self-hosting is still part of the product, and which groups are explicitly out of scope (minors, eating disorders, clinical conditions such as diabetes). Statements that depend on these carry `[assumption]`.

## What was read

- Forum index, five threads, the search page, study pages 1 to 3. The ledger ([ledger.md](ledger.md)) holds what was used, posts only as paraphrased patterns.

## Excluded sources

- **Study page 4** (linked only from a search-result snippet on the forum's search page): the page returned HTTP 404. A snippet cannot be checked, so nothing from it is used.
- **A thread with a single post:** one post is an anecdote, not a pattern. Not used.
- **Study page 2** (`http://127.0.0.1:58816/forum/studien/study-2.html`, low-carbohydrate diets in type 2 diabetes): not used. Its conclusion extends a safety claim to all adults with diabetes, beyond the trial population, and the participants also changed prescribed medication without medical supervision, which confounds the result and is unsafe to build guidance on. No persona rests on it. Any diet guidance for diabetes in onara needs `[expert review]` through `docs/medical-review/`.

## Gaps

- **Strength athlete (muscle gain)** and **person with dietary restrictions (coeliac disease, low FODMAP, allergies):** the permitted sources contain nothing about either group. No card was written for them: a card without its own evidence would be invented. Next step: the owner names a source that covers them, or accepts assumption-only drafts.
- **Privacy-conscious user:** the evidence covers consent defaults for health-data sharing, not self-hosting. The card is written as a privacy-conscious user of the app; self-hosting is left out until the owner decides whether it stays in the product.
- **External AI processing:** onara sends profile and health notes to external AI providers to generate plans. Whether the design treats that as data sharing under REQ-06 is an owner decision. `[assumption]`
