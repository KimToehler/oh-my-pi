# Who we design for

Onara is designed for consumers in German-speaking countries first and English-speaking ones second, using the hosted app with their data stored in the EU [assumption: owner's market decision, 2026-12-19]. The personas rest on a small first round of research (one cooking forum and two surveys, see `research/notes.md`); they are hypotheses until Onara has real users to check them against. Full cards: `personas/`; use cases: `use-cases.md`; requirements with their full statements: `requirements.md`.

## Weekly planner with changing shifts
- Context: plans the week's dinners ahead and shops from the plan's list; late shifts or a changing rota make planned dinners drop out at short notice, after the fresh food is bought (L-01, L-02, L-04).
- Top tasks: skip a dinner after a shift change (UC-01, REQ-01); move a dinner to another day (UC-02, REQ-02); use up the leftover ingredients (UC-03, REQ-04); shop from a list that follows the plan (UC-04, REQ-03).
- States to cover: empty (first week, no plan yet; no leftovers after a change), error (the shopping list cannot update, e.g. offline in the shop: show the last list and mark it out of date [assumption]), cancel (starts moving a dinner and backs out: nothing in the plan or list changes), re-entry (opens the app midweek after a shift change and sees what changed in plan and list).
- Trust triggers: the shopping list updates itself after every change; leftovers are shown with recipes that use them (L-01, L-03).
- Distrust triggers: the list still asks for ingredients of dropped dinners; one skipped meal resets or regenerates the week (L-01).
- Copy tone: matter-of-fact; a dropped dinner is routine, not a failure [assumption].
- Anti-goals: re-planning the week by hand after each change; buy prompts for meals that will not be cooked (L-01).

## Privacy-first switcher
- Context: has left an earlier nutrition app over how it shared health data; treats weight and meal logs as health data that stays private unless they decide otherwise (L-05).
- Top tasks: decide each kind of data sharing at sign-up (UC-05, REQ-05); review and withdraw sharing later (UC-06, REQ-06).
- States to cover: empty (nothing shared: settings say so plainly), error (saving a consent fails: the switch does not show as on, and the user is told), cancel (leaves the consent step or settings without confirming: no sharing is switched on), re-entry (returns weeks later to check what is shared and switch something off).
- Trust triggers: every sharing consent is separate and off until switched on; each names what goes to whom and why (L-05, L-07).
- Distrust triggers: a sharing consent on by default; sharing bundled with the required consent (L-05, L-06).
- Copy tone: plain and specific about data, no persuasion on consent screens [assumption].
- Anti-goals: consent defaults that decide for the user; bundled consent (L-05, L-06).

## Returner after an injury or a break
- Context: comes back to training after an injury or several missed weeks; the restart feels harder than the first start, and current capacity is lower than before (L-08).
- Top tasks: restart training after missed weeks (UC-07, REQ-07, REQ-08); restart after an injury (UC-08, REQ-09).
- States to cover: empty (no recent data after the gap: the restart asks for the current state instead of reusing old numbers), error (the new plan cannot be generated: the old targets are not silently put back [assumption]), cancel (leaves the restart halfway: the old plan stays as it was and the offer comes back on the next visit [assumption]), re-entry (the first visit after the gap, which is this persona's main flow).
- Trust triggers: targets and the first week visibly start from the present (L-08).
- Distrust triggers: the pre-gap targets shown as the goal; missed sessions listed or marked as failures (L-08).
- Copy tone: no blame and no mention of the gap as a shortfall (L-08).
- Anti-goals: a record of missed sessions on return; being measured against the old plan (L-08).
