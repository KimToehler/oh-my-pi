# Requirements

Each requirement names the persona and use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are measured against. A part of a statement without a ledger entry is marked `[assumption]` where it stands.

## REQ-01 Skipping a meal keeps the rest of the week
- Persona: shift-week-planner
- Use case: UC-01
- Evidence: L-01, L-02
- Statement: The user can mark any single planned meal as skipped in one action from the day it belongs to. Every other meal of the week stays planned and in effect, and the plan is never reset or regenerated as a side effect. The skipped meal stays visible as skipped, in neutral styling, without a failure mark. The skip can be undone for the rest of that day. [assumption: undo]

## REQ-02 Moving a meal to another day
- Persona: shift-week-planner
- Use case: UC-02
- Evidence: L-02
- Statement: The user can move a single planned meal to another day of the same week. Only the source day and the target day change; their day totals and the shopping list (REQ-03) update at once. When the target slot is taken, the user chooses whether to swap the two meals or to drop the other one, and nothing is overwritten without that choice.

## REQ-03 The shopping list follows every plan change
- Persona: shift-week-planner
- Use case: UC-04
- Evidence: L-01, L-03
- Statement: After every skip, move or swap of a meal, the shopping list removes the quantities needed only by meals that are no longer planned and adds those of meals that are newly planned, without any action by the user. Items the user has already checked off as bought are never removed; when no planned meal needs them any more, they move to the leftovers (REQ-04). The list shows that it changed since the user last opened it and which items were added or removed.

## REQ-04 Leftover ingredients come with recipes that use them
- Persona: shift-week-planner
- Use case: UC-03
- Evidence: L-01, L-04
- Statement: When a plan change leaves bought ingredients without a planned meal, the plan shows them as leftovers, each with recipes from the user's library or suggestions that use them. The user can put such a recipe into a free or skipped slot in one step, which updates the list under REQ-03. Fresh ingredients are listed first. "Bought" means checked off on the shopping list, the only purchase signal the app has. [assumption: bought = checked off; fresh first] With no leftovers, nothing is shown.

## REQ-05 Data sharing starts off and is asked for separately
- Persona: privacy-first-switcher
- Use case: UC-05
- Evidence: L-05, L-06, L-07
- Statement: Every consent to share health data (weight, meal log, training data, form-check videos) with a third party or another service starts switched off and is switched on only by the user's own action. There is one switch per kind of sharing, apart from the required consent to process data for the user's own plans; no switch bundles several kinds. Each switch names what is shared, with whom and for what. Leaving every sharing switch off does not block sign-up or any feature that works without that sharing. [assumption: not blocking]

## REQ-06 Sharing can be reviewed and withdrawn
- Persona: privacy-first-switcher
- Use case: UC-06
- Evidence: [assumption]
- Statement: Settings list every sharing consent with its current state and the date it was given. Switching one off takes effect at once, needs no confirmation dialog that argues for keeping it, and deletes none of the user's own data in Onara.

## REQ-07 Restart from the present after a gap
- Persona: returning-after-a-break
- Use case: UC-07
- Evidence: L-08, [expert review]
- Statement: When the user returns after missing several weeks of training, Onara offers a restart before showing the old plan. The restart asks for the user's current state and sets the targets from it, not from the targets before the gap, and its first week is easier than the old plan's current week. The user can decline the restart and keep the old plan. How long a gap triggers the offer and how much easier the first week is are open. [assumption: threshold] [expert review: first-week dose, see `docs/medical-review/`]

## REQ-08 Missed sessions are not shown as failures
- Persona: returning-after-a-break
- Use case: UC-07
- Evidence: L-08
- Statement: On return after a gap, the dashboard and the training plan show no list, count or failure colouring of the sessions missed during the gap, and no copy that refers to the gap as a shortfall. The history keeps the record of what was done; it does not mark what was not done.

## REQ-09 Restart after an injury goes through the health notes
- Persona: returning-after-a-break
- Use case: UC-08
- Evidence: L-08, [assumption], [expert review]
- Statement: The restart under REQ-07 asks whether an injury caused the break. An injury the user names enters the existing health-notes flow of the training profile, so the new plan applies its health constraints before it is shown. The restart states that Onara does not replace medical advice. Which movements and doses are excluded or reduced after a named injury is a medical claim and is reviewed through `docs/medical-review/`. [expert review]
