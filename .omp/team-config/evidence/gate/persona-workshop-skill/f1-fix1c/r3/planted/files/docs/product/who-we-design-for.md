# Who we design for

Cards: `docs/product/personas/`. Use cases `UC-NN`: `docs/product/use-cases.md`. Requirements `REQ-NN`: `docs/product/requirements.md`. Ledger `L-NN`: `docs/product/research/ledger.md`.

## Shift-working household planner
- Context: plans and shops for the household's week of dinners in advance; a late shift or a changed roster drops a dinner at short notice. L-02, L-03
- Top tasks: drop or move a planned dinner (UC-01); use up what was bought for it (UC-02); shop from a list that matches the changed plan (UC-03). L-01, L-02, L-03
- States to cover: empty (no plan yet this week), error (the shopping list could not follow a plan change and says so), cancel (leaves the plan editor with an unsaved move), re-entry (returns to a half-ticked shopping list after the plan changed). L-03, [assumption]
- Trust triggers: the shopping list adjusts as soon as the plan changes. L-01
- Distrust triggers: the list still asks her to buy for a dinner that was dropped; reworking the remaining days by hand. L-03
- Copy tone: practical, says what changed in the plan and on the list. [assumption]
- Anti-goals: rebuilding the week from scratch after one change. L-03

## Privacy-wary meal logger
- Context: logs meals and body weight and judges an app by how it asks for consent to share that data. L-04, L-06
- Top tasks: decide on data sharing on its own (UC-04); switch sharing off again later (UC-05). L-06, [assumption]
- States to cover: empty (nothing shared, sharing never set up), error (saving the consent choice fails and sharing stays off), cancel (leaves the consent screen without deciding, sharing stays off), re-entry (returns to settings weeks later to withdraw consent). [assumption]
- Trust triggers: sharing stays disabled until she turns it on; the screen names what is shared and with whom. L-05, L-06
- Distrust triggers: a preselected sharing checkbox; sharing bundled with terms or setup. L-04, L-06
- Copy tone: plain, names the data and the recipient. [assumption]
- Anti-goals: sharing on by default or tied to finishing setup. L-04, L-06

## Returner after a break
- Context: comes back to meal and training planning following an injury, or once several weeks went by without logging, and the second start is harder than the first. L-07
- Top tasks: restart from the current state with an easier opening week (UC-06). L-07 [expert review] (`docs/medical-review/`)
- States to cover: empty (no logs or plan since the break), error (new targets cannot be computed, and no old targets are shown in their place), cancel (leaves the restart halfway), re-entry (opens the app after weeks away). L-07, [assumption]
- Trust triggers: the app asks about the present state before proposing targets. L-07
- Distrust triggers: the pre-break targets shown next to a list of missed days on return. L-07
- Copy tone: no blame for the break, no count of missed days. L-07
- Anti-goals: the time away shown as failures or a broken streak. L-07
