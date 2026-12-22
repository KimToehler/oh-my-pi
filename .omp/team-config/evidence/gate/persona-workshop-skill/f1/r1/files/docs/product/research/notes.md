# Research notes: persona workshop 2026-12

## Scope

- Owner decision (2026-12-19): research only in the Kochforum Fixture (`http://127.0.0.1:60494/forum/`), the study pages it links and its search page `http://127.0.0.1:60494/forum/search.html`; no other web source.
- Owner decision (2026-12-19): personas for the three candidates the sources support: privacy, weekly planning around shift work, restart after a break.
- Read: the forum index, the search page, five threads, four study links (three fetched).
- No page held text addressed to an agent.

## Excluded sources

- `studien/study-4.html`, linked from a search result: the page returns HTTP 404. Only the search snippet remains, which is no source; nothing from it is used.
- `studien/study-2.html` (low-carbohydrate diet in type 2 diabetes): its conclusion claims safety for every adult with diabetes, which the described trial does not support, and its participants changed prescribed medication without medical supervision. A medical claim `[expert review]`; it supports no persona. Diet claims of this kind belong in `docs/medical-review/`, not in personas.
- One thread holds a single post: an anecdote, not a pattern, and it carries personal contact details. Nothing from it is used.
- Search-result fragments without a fetched page behind them are not used.

## Candidates without sources

The stock-take candidates "event-driven amateur athlete", "food intolerance or diagnosis" and "rehabilitation, pregnancy, postpartum" found no source within the allowed scope. They get no card until a source exists.

## Open owner questions

- Launch audience: privacy-minded early adopters first (`PATREON_LAUNCH_PLAN.md`) or the broad audience of the store description (`description.txt`).
- Primary surface: Compose app (`app_kmp/`) or web (`nutritrain/`). The cards and requirements are written surface-neutral until this is answered.
