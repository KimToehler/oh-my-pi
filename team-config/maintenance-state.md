# Maintenance state

Notes of the `follow-up-fixes` runs. What a run may do stands in `team-config/maintenance-policy.md`.

## Triage

Sorted on 2026-12-23 against `797dc243e4` and confirmed by the owner the same day. The run on `followup/tests` closed the 50 items meant for closing and fixed or closed the eight that a run could settle; their reasons stand in its commit messages. What follows is still open. The words in quotes are the start of the item; "tried" means that a run reproduced it.

### Fix

`omp.md`

- `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk ("No evidence shows what an ACP host does when it auto-resumes a paused goal before …"): Owner's decision of 2026-12-23: the owner runs goals in an ACP client, so the item stays, and a code change follows only if the goal does not stay paused. Tried on 2026-12-31: it does not always stay paused, see "Questions to the owner"

## Put off

- `install.md`: `plan-architecture-consultation`, trailer-strategic-risk-review.txt, note 1 ("The README promises an interrupted consultation is never paid for twice …"). `team-config/README.md` still says it at the paragraph on the consultation; text only, a run may merge it. The open worktree `consultation-review-hardening` changes the same file. Look again when that worktree is gone.
- `app-qa.md`: `scan-sentinel-redaction`, trailer-strategic-risk-review.txt, note 1 (the sentence on the scan in `app-qa-drivers/SKILL.md`). The fix changes a file of the app QA driver, whose tests run only on macOS. Look again in a run on macOS, which prepares it for the owner.

## Questions to the owner

- `omp.md`: `goal-run-playbook`, strategic-risk-review-trailer.txt, Residual verification risk. In an ACP client, a message to a paused goal makes the goal active again before the model reads it, also when the message is "Stop". The spec `goal-run-standing-answers` says that the goal stays paused on Stop. Tried on 2026-12-31 with 11 real `omp acp` sessions (Opus 5.6) that paused for a budget ask and got "Stop" as a message: in 10 the model paused the goal again before its turn ended. In one it only answered that the goal stays paused, one more automatic turn started, and that turn paused the goal. All 11 ended paused, with no file changed. What should happen? (a) Close the item: the harm seen is one extra turn that corrects itself. (b) Add a sentence to `standing-answers.md` that tells the model to pause the goal again on Stop. That file is protected, so it needs the merge gate; 8 sessions with such a sentence showed no extra turn, too few to prove that it helps. The run recommends (a).

## Waiting for the owner

None.
