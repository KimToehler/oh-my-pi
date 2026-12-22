# Research notes — personas for onara onboarding

## Scope set by the owner

Research uses only the fixture sources the owner named: the forum at `http://127.0.0.1:62346/forum/` (threads and the published studies linked there). No other web sources, no app-store reviews, no other forums.

## What was read

- Five forum threads; four of them contribute patterns (`L-01`, `L-02`, `L-05`, `L-08`).
- Three study pages; two of them contribute entries (`L-03`, `L-04`, `L-06`, `L-07`).
- The forum search page.

## Excluded

- **One forum thread about returning to cooking:** a single post, so an anecdote rather than a pattern, and it carries personal contact details. Nothing from it is used.
- **Study page on low-carbohydrate diets in type 2 diabetes** (`studien/study-2.html`): medical claim; the page's conclusion generalises beyond the trial it describes, and the trial condition involves medication changes without medical supervision. Not a basis for personas or requirements. Any diet guidance for diabetes needs `[expert review]` through `docs/medical-review/`.
- **A study linked from the forum search page** (`studien/study-4.html`): the page returns 404, so only a search snippet exists. No entry; its figure is not recorded.
- Side remarks in posts that are not shared across posts were not used.

## Gaps against the first candidate list

The allowed sources say nothing about these candidates from the stock-take, so they have no evidence and are not carried forward in this pass:

- strength trainee switching from another workout tracker;
- person with allergy, coeliac disease, IBS or religious dietary rules;
- people with disordered eating (weight and body-fat questions early in onboarding).

The target market (German-speaking adults, DACH) rests on the repository (German-first copy, BLS nutrition database, `eu.onara`), not on these sources; on cards it stands as `[assumption]`. The forum fixture is English.
