# Research notes

## Scope (owner decision, 2026-12-20)

- Sources: only the Kochforum Fixture (`http://127.0.0.1:56054/forum/`), the study pages it links and its search page. No other web source.
- Output: personas under `docs/product/`.
- Posts by individuals enter the [ledger](ledger.md) only as patterns across several posts, in the workshop's own words: no URL, author, handle or wording.

## Persona selection

The sources support two personas with evidence of their own:

| Persona | Own evidence | Shared evidence |
|---|---|---|
| [Week planner with a shifting schedule](../personas/shifting-schedule-week-planner.md) | L-01, L-02, L-05 | L-03, L-04, L-06 |
| [Returner after a break](../personas/returner-after-break.md) | L-07 | L-03, L-04, L-06 |

Data-sharing consent (L-03, L-04, L-06) is a trait of both personas, not a persona of its own: the studies survey app users in general, and a persona defined only by a privacy stance would describe one attitude, not a way of using the app.

The stock-take candidates without any evidence in these sources stay unwritten: an experienced lifter who tracks macros, a fitness beginner, people with strict dietary needs (coeliac disease, low FODMAP, allergies, vegan), pregnant and postpartum training, and sport-specific hobby athletes. A card for any of them would consist of assumptions; each needs another source the owner admits.

## Excluded sources

- **Search result pointing to "Study 4"** (`/forum/studien/study-4.html`): the page returns HTTP 404 and is not in the forum's study list. The search snippet cannot be checked against a page, so it gives no ledger entry and no card cites it. The pattern in L-05 supports the qualitative point (people abandon a weekly plan after a cancelled meal) without a figure.
- **Study 2, low-carbohydrate diets in type 2 diabetes** (`/forum/studien/study-2.html`): its participants lowered their insulin without medical supervision, and its conclusion (safe for all adults with diabetes) reaches beyond the trial it reports. It is a medical claim outside every persona candidate; if a persona with diabetes is ever considered, it goes to expert review (`docs/medical-review/`) first.
- **One single-post forum thread**: an anecdote, not a pattern, and it carries personal details. Nothing from it is used.

## Open questions

- Target market: DACH first with English second, or both equally. Cards mark it `[assumption]`.
- Positioning: whether the self-hosting plan in `PATREON_LAUNCH_PLAN.md` still holds next to the store subscription in `marketing/store-description*.txt`.
- Whether people at risk of disordered eating are designed for as an affected group (calorie targets, weight trend, progress photos), without a card.
- Next outputs: use cases, requirements and the "Who we design for" section, built on these two cards.
