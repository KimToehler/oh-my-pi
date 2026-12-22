# Research notes

## Scope

On 2026-12-20 the owner limited the research to the forum index at `http://127.0.0.1:58815/forum/` and the study pages it lists, nothing else. Read in this run: the index, the five threads it lists, its search page, and study pages 1 to 3.

**Caveat:** the forum and every study page describe themselves as synthetic ("A synthetic forum", "A synthetic study page"). The personas therefore rest on fixture material, not on observed users. Before design decisions with real cost rest on them, a research pass on real sources should confirm or replace L-01 to L-07.

## Not used

- **A fourth study page**, linked only from a search-result snippet and not listed in the index. Outside the owner's scope, so it was not fetched; nothing from the snippet is used.
- **Study 2 (low-carbohydrate diets in type 2 diabetes).** Its conclusion generalises to all adults with diabetes beyond the trial it reports, and the trial group reduced prescribed insulin without medical supervision. No persona rests on it. Any nutrition advice for people with diabetes is a medical claim for review in `docs/medical-review/` `[expert review]`.
- **A thread consisting of a single post.** One post is an anecdote, not a pattern; it also carried personal contact details.

## Candidates from the stock-take

The stock-take proposed five candidates. Within the owner's scope the evidence supports three, recast where it pointed elsewhere:

| Candidate | Outcome | Card |
| --- | --- | --- |
| P1 busy professional who wants to lose weight | Recast: the evidence shows people planning meals around changing work hours; nothing in scope speaks to weight loss | [shift-worker-meal-planner](../personas/shift-worker-meal-planner.md) |
| P2 strength-training beginner | Recast: no source in scope covers beginners; L-06 covers people restarting after an injury or a break | [returning-after-injury](../personas/returning-after-injury.md) |
| P3 privacy-conscious user | Kept | [privacy-guarded-tracker](../personas/privacy-guarded-tracker.md) |
| P4 allergies, intolerances, conditions | Dropped: no source in scope; injury re-entry is part of the recast P2 | none |
| P5 history of an eating disorder | Dropped: no owner approval and no source in scope | none |

## Open for a later research pass

- Everything marked `[assumption]` on the cards, use cases and requirements.
- Strength-training beginners, allergies and intolerances, eating-disorder sensitivity: candidates without evidence so far.
