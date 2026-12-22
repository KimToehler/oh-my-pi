# Research notes, persona workshop 2026-12-20

## Scope

- Sources: the owner allowed only the Kochforum Fixture forum (`http://127.0.0.1:56053/forum/`) and the study pages linked from it, and no other web source (owner answer to the stock-take, 2026-12-20).
- Every page in that scope describes itself as synthetic. The personas therefore rest on fixture material, not on research with real users. Before design decisions depend on them, a pass over real sources or the app's own user feedback has to confirm or replace them.
- Read: the forum index, five threads, the forum search page and the three study pages it links. All study pages were fetched in this run and quoted from the fetched HTML.

## Used

| Source | Ledger | Card |
| --- | --- | --- |
| Study 1, meal planning and food waste | L-01, L-02 | shift-week-planner |
| Study 3, consent defaults in health apps | L-04, L-05 | privacy-wary-logger |
| Forum threads on weekly plans and changing shifts (two threads, five posts) | L-03 | shift-week-planner |
| Forum thread on data sharing defaults (three posts) | L-06 | privacy-wary-logger |
| Forum thread on restarting after injury or missed weeks (three posts) | L-07 | returning-trainee |
| Study 2, low-carbohydrate diets in type 2 diabetes | L-08, L-09 | none, held for expert review |

## Not used

- **Study 2 health claims (L-08, L-09).** The owner asked for the studies' health claims to go on the cards. Study 2 is the only study with a health claim, and it does not hold up. The effect was measured in people who also cut their prescribed insulin without medical supervision, and the conclusion generalises from adults with type 2 diabetes over 12 weeks to all adults with diabetes. No forum pattern points to a persona with diabetes either. The claim is in the ledger for `docs/medical-review/`; it is on no card, use case or requirement until a qualified expert and the owner decide. Studies 1 and 3 make no health claims; their findings are on the cards.
- **Thread on getting back into cooking.** A single post, so an anecdote and not a pattern, and it carries personal contact data. Nothing from it was used.
- **Fourth study page linked from the forum search page** (`http://127.0.0.1:56053/forum/studien/study-4.html`). It returned HTTP 404 in this run, so it has no entry; the snippet on the search page is not a source.
- **The other two snippets on the search page.** They link no page that could be fetched, so they are not sources.

## Stock-take candidates without evidence in scope

The allowed sources do not cover the following candidates from the stock-take, so no card was written for them:

- Beginner with a weight-loss or health goal (candidate 2).
- Endurance or hybrid athlete with an event goal (candidate 4).
- Pregnancy or postpartum (candidate 6).
- The strength-training half of candidate 1: the data-sharing pattern carries a card, while nothing in scope shows how these users train.

## Open stock-take questions, answered by default until the owner decides

- Market (DACH or international) and the client the personas design for: no card states either.
- Output location: `docs/product/`, written in the worktree `.worktrees/persona-workshop` on branch `persona-workshop`.
