# Product requirements

Each requirement traces to a use case (`use-cases.md`) and evidence (`research/evidence-ledger.md`). These are product requirements, not specs. A requirement that changes documented app behaviour goes through an OpenSpec change before it is built.

## Plan changes and the shopping list

### R-01 The shopping list follows the plan
After a meal in a plan is skipped, moved or removed, the user SHALL be able to bring the plan's shopping list in line with the plan as it now stands, without re-entering items by hand. Items already ticked off SHALL stay ticked.
- Traces: UC-01, UC-02, UC-04; E-01, E-04, E-06
- Changes documented behaviour: today a list is a snapshot, and generating again creates another list (`shopping-lists.md`).

### R-02 Surplus ingredients are named
After a meal is skipped or removed, the app SHALL show which of that meal's ingredients are no longer needed by any remaining meal in the plan.
- Traces: UC-01, UC-03; E-03

### R-03 Surplus ingredients lead to recipes
From the surplus shown under R-02, the user SHALL be able to find recipes that use those ingredients.
- Traces: UC-03; E-02

### R-04 A change needs no hand repair of the week
Skipping or moving one dinner SHALL leave the rest of the week's plan and its list usable as they are; the user SHALL not have to re-sort other meals to keep the plan consistent.
- Traces: UC-01, UC-02; E-02, E-05
- Note: study 1 links plan revisions without an updated list to more waste (E-06). R-01 to R-04 belong together; shipping plan edits without R-01 is not supported by the evidence.

## Consent

### R-05 Sharing consent is off by default
Any consent to share a user's health data (weight, measurements, meal log) with another party SHALL be asked for on its own and SHALL start switched off. No such consent is ever pre-ticked or bundled with another consent.
- Traces: UC-05; E-07, E-09

### R-06 Every consent screen has a way out
A consent screen SHALL let the user leave without granting anything.
- Traces: UC-05; E-08

## Not derived

- Jonas Brandt: no requirements. No allowed source supports any of his traits (`personas/jonas-brandt.md`).
- Return after missed weeks (UC-C1): candidate requirement, pending the owner's decision on that persona. The app SHALL offer someone returning after weeks away a fresh start from their current state instead of showing old targets and a run of misses. Traces: E-10, E-11.
- Nothing from `studien/study-2.html` (excluded, see the ledger).
