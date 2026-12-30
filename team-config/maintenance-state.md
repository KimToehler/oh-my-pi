# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4` and confirmed by the owner the same day. The run on `followup/tests` closed the 50 items meant for closing and fixed or closed the eight that a run could settle; their reasons stand in its commit messages. What follows is still open. The words in quotes are the start of the item; "tried" means that a run reproduced it.

### Fix

`app-qa.md`

- `app-qa-shared-driver`, implementation-audit-trailer.md, N1 ("qa.mjs scan prints the credentials file's path before the configured scan sentinels join …"): `cmdScan` still prints the credentials path before it adds the sentinels to the redaction. Goes to the owner (`qa.mjs`)

`omp.md`

- `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk ("No evidence shows what an ACP host does when it auto-resumes a paused goal before …"): Owner's decision of 2026-12-23: the owner runs goals in an ACP client, so the item stays. Needs a session that sends Stop to an ACP host with a paused goal; a code change follows only if the goal does not stay paused

`evidence.md`

- `app-qa-takeover-setting`, implementation-audit-trailer.md, N3 ("With Screen Recording denied, the ws-missing capture could not show that an unfiltered …"): Owner's decision of 2026-12-23: the owner grants Screen Recording for one session, which repeats the window-list check. Needs the owner at the machine; the old evidence file stays as it is

## Put off

- `install.md`: `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 1 ("The README promises an interrupted consultation is never paid for twice …"). `team-config/README.md` still says it at the paragraph on the consultation; text only, a run may merge it. The open worktree `consultation-review-hardening` changes the same file. Look again when that worktree is gone.
- `app-qa.md`: `app-qa-shared-driver`, implementation-audit-trailer.md, N1 (`cmdScan`, see "Fix" above). The fix changes a file of the app QA driver, whose tests run only on macOS. Look again in a run on macOS, which prepares it for the owner.

## Questions to the owner

None.

## Waiting for the owner

- `gate-convergence-help-values` (pushed), for `general.md`: `gate-convergence-help`, trailer-implementation-audit.txt, N1. The owner decided on 2026-12-30 that the spec `gate-convergence-usage` changes and the script stays as it is. The branch holds the reviewed OpenSpec change of the same name, no test yet. The item stays in the register until the change is archived. To decide: start the implementation with `/opsx-apply gate-convergence-help-values`.
