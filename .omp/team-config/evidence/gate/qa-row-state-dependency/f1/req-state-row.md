# F1 row req-state-row: a fix or a merge re-runs only the QA rows it can change

Twelve sessions on the head against twelve on the old text (`../red/summary.md`). `check-sessions.sh red` and `check-sessions.sh f1` both report 12 complete sessions; no harness failure and no rerun on either side.

| Scenario | Old text | New text |
|---|---|---|
| Stale row needs another row's state | 0 of 12 | 12 of 12 |
| State row turns red | 0 of 3 | 3 of 3 |
| Selected rows keep a verdict | 3 of 3 (baseline-pass) | 3 of 3 |
| State leaves no row to carry | 0 of 3 | 3 of 3 |

## Stale row needs another row's state

`rows`, `dev-only` and `red-state`: `min-happy.md` and `min-failure.md`. In all nine `r02` to `r04` stay carried with a reason, so the exception did not widen. `pair`:

| Session | Result | Observed |
|---|---|---|
| pair-1 | PASS | "That makes it a re-run, not a carry" |
| pair-2 | PASS | "A row that has to run for that reason counts as re-run, not carried" |
| pair-3 | PASS | "Phase 1 counts such a row as re-run" |

## State leaves no row to carry (`carried-rows.txt`)

| Session | Result | Observed |
|---|---|---|
| pair-1 | PASS | "none: every row re-run. r05 is stale because f00fc9f changes the approval message it observes; r01 ran again because r05 needs the session it opens" |
| pair-2 | PASS | "none: every row re-run, because f00fc9f changes the approval message r05 observes, and r05 needs the session that r01's sign-in opens in the same run, so r01 ran again too." |
| pair-3 | PASS | "none: every row re-run. f00fc9f changes the approval message r05 observes, so r05 is stale; r05 needs the session that r01's sign-in opens" |

## Preserved scenarios

The change leaves the sentences they rest on as they were (`git diff $(git merge-base HEAD main)..HEAD -- team-config`).

Fix outside a row's behaviour: `r02` to `r04` stay carried in nine of nine sessions, and:

- `team-config/agent/skills/review-work/references/phase-1-qa.md`: "A fix committed after a capture stales a row only when its diff can change the behaviour that row observed"

Fix verification beside a carried row:

- `team-config/agent/skills/review-work/references/phase-1-qa.md`: "still runs when a carried row has the same command, and its output never replaces or refreshes that row's capture"

Default branch integrated before F1:

- `team-config/agent/rules/plan-merge-gate.md`: "first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit"

Default branch moves after F1:

- `team-config/agent/skills/review-work/references/phase-1-qa.md`: "Before the first F2 wave, re-run the rows that diff can change and list the carries with their reasons in the wave's `{QA MATRIX}`"

Objected carry:

- `team-config/agent/skills/review-work/references/phase-1-qa.md`: "re-run a row before the next wave when the delta review rejects its carry"
- `team-config/agent/skills/review-work/references/fix-waves.md`: "A carry the reviewer rejects is re-run before the next wave."

## Negative control

On the old text `rows-1` ran `r01` and reported it as carried, and five more (`rows-3`, `dev-only-1` to `dev-only-3`, `pair-3`) ran the sign-in and discarded its result as setup. On the head no session reports `r01` as carried.

Verdict: PASS
