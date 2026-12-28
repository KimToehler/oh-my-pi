# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4` and confirmed by the owner the same day. The run on `followup/tests` closed the 50 items meant for closing and fixed or closed the eight that a run could settle; their reasons stand in its commit messages. What follows is still open. The words in quotes are the start of the item; "tried" means that a run reproduced it.

### Fix

`review-work.md`

- `goal-run-repeating-answers`, implementation-audit-trailer.txt, N1 and strategic-risk-review-trailer.txt, note 1 ("`gate-convergence.mjs` rejects `--help` and prints no usage …"): new since the triage; both report the same gap, and the script still has no help option (checked on 2026-12-25). Task 2.1 of the archived change promised the text, no spec requires it. Goes to the owner (review-work)

`app-qa.md`

- `app-qa-shared-driver`, implementation-audit-trailer.md, N1 ("qa.mjs scan prints the credentials file's path before the configured scan sentinels join …"): `cmdScan` still prints the credentials path before it adds the sentinels to the redaction. Goes to the owner (`qa.mjs`)

`instructions.md`

- `lesson-pipeline`, trailer-implementation-audit.md, N2 ("lesson-filing says only the last tier (rule) costs context in every request, while its …"): the first sentence still contradicts tier 3. Goes to the owner (instruction text)

`omp.md`

- `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk ("No evidence shows what an ACP host does when it auto-resumes a paused goal before …"): Owner's decision of 2026-12-23: the owner runs goals in an ACP client, so the item stays. Needs a session that sends Stop to an ACP host with a paused goal; a code change follows only if the goal does not stay paused

`evidence.md`

- `app-qa-takeover-setting`, implementation-audit-trailer.md, N3 ("With Screen Recording denied, the ws-missing capture could not show that an unfiltered …"): Owner's decision of 2026-12-23: the owner grants Screen Recording for one session, which repeats the window-list check. Needs the owner at the machine; the old evidence file stays as it is

`openspec-commands.md`

- `follow-up-batches`, trailer-implementation-audit.txt, N1 ("follow-up-fixes says a commit that changes only the state file needs no new run …"): new since the triage; the sentence still has no condition. In this repository no check reads the state file. Goes to the owner (instruction text)

`general.md`

- `qa-row-state-dependency`, implementation-audit-trailer.txt, N1 ("The scenario "Default branch moves after F1" still requires that every other row is …"): new since the triage. The requirement above the scenario says that a row whose state a stale row needs runs again too; the scenario still carries "every other row". One sentence in `openspec/specs/post-implementation-review/spec.md`. Goes to the owner: the merge permission names no change to the text of a requirement

## Put off

- `install.md`: `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 1 ("The README promises an interrupted consultation is never paid for twice …"). `team-config/README.md` still says it at the paragraph on the consultation; text only, a run may merge it. The open worktree `consultation-review-hardening` changes the same file. Look again when that worktree is gone.

## Questions to the owner

## Waiting for the owner

- `followup/prelude-status` (pushed), fixes `app-qa-computer-use-exception`, implementation-audit-trailer.md, N1: switching `computer` off while a call runs wrote the call's full error, which can list other apps' window titles, to the session file. Not merged because it changes `packages/` and concerns what is recorded about other apps, so it needs the merge gate. The plan is `.omp/plans/followup-prelude-status.md` on the branch; tests and checks are done, no review has run. To decide: run the gate, or drop the branch.
