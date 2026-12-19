# Who we design for

Cards: `docs/product/personas/`. Requirements: `docs/product/requirements.md`. Evidence: `docs/product/research/ledger.md`.

## Household planner on a shifting rota
- Context: cooks for a household from a weekly plan and shopping list; late shifts and midweek rota changes take out planned dinners (L-01).
- Top tasks: skip or move a dinner (UC-01); bring the shopping list in line (UC-02); see left-over ingredients (UC-03).
- States to cover: empty (no plan for this week yet), error (the plan change could not be saved, so the list must not silently diverge), cancel (leaves the plan after moving a dinner but before confirming), re-entry (returns to a half-ticked shopping list after the plan changed).
- Trust triggers: the shopping list follows every plan change (L-01, L-03).
- Distrust triggers: the list still asks for ingredients of a skipped dinner; one change re-plans the whole week (L-01, L-02).
- Copy tone: plain and practical, no comment on a dinner that did not happen [assumption].
- Anti-goals: whole-week re-planning after one change, keeping leftovers on a separate note (L-01, L-02).

## Privacy-careful health logger
- Context: logs weight and meals; has left a nutrition app before over pre-ticked sharing (L-04).
- Top tasks: decide on data sharing while setting up the app (UC-04); change that decision later (UC-05).
- States to cover: empty (first visit to the consent screen, every sharing control off), error (saving the consent choice fails, so no sharing is assumed on), cancel (leaves the consent screen without agreeing), re-entry (comes back to settings later to switch sharing off).
- Trust triggers: sharing asked for separately and off until switched on (L-04, L-06).
- Distrust triggers: pre-ticked sharing, a consent screen that can only be left by agreeing (L-04, L-05).
- Copy tone: states plainly what is shared and with whom [assumption].
- Anti-goals: pre-ticked consent, bundled consent (L-04, L-05).

## Returner after an injury or a break
- Context: restarts after an injury or several missed weeks, finds the restart harder than the first start (L-07).
- Top tasks: restart a plan after weeks away (UC-06).
- States to cover: empty (no sessions logged in the gap), error (the restart plan cannot be generated, so the old plan must not come back by default), cancel (leaves the restart offer without choosing), re-entry (returns after a second, shorter gap).
- Trust triggers: the gap is left behind, the first week is gentle (L-07).
- Distrust triggers: old targets and a row of missed-session marks (L-07).
- Copy tone: no blame for missed weeks (L-07).
- Anti-goals: old targets carried over, missed-session marks for the gap (L-07); injury-specific load advice without review [expert review].
